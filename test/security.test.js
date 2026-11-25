'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {vikaApiRequest,vikaApiList,idempotency,templateInput}=require('../dist/nodes/VikaSign/GenericFunctions');
const {VikaSignTrigger}=require('../dist/nodes/VikaSign/VikaSignTrigger.node');
const {VikaSign}=require('../dist/nodes/VikaSign/VikaSign.node');
const {VikaSignLookup}=require('../dist/nodes/VikaSign/VikaSignLookup.node');
const {VikaSignApi}=require('../dist/credentials/VikaSignApi.credentials');
const {VikaSignOAuth2Api}=require('../dist/credentials/VikaSignOAuth2Api.credentials');

test('credentials target the VIKA Sign production origin by default',()=>{
  const api=new VikaSignApi();
  const oauth=new VikaSignOAuth2Api();
  assert.equal(api.properties.find(property=>property.name==='baseUrl').default,'https://sign.vikasign.com');
  assert.equal(oauth.properties.find(property=>property.name==='authUrl').default,'https://sign.vikasign.com/api/oauth/authorize');
  assert.equal(oauth.properties.find(property=>property.name==='accessTokenUrl').default,'https://sign.vikasign.com/api/oauth/token');
});

test('API key requests use the configured HTTPS origin',async()=>{
  let request;
  const context={getNode:()=>({name:"VIKA test",type:"CUSTOM.vikaSign",typeVersion:1,position:[0,0],parameters:{}}),getNodeParameter:()=> 'apiKey',getCredentials:async()=>({baseUrl:'https://sandbox.example.com/'}),helpers:{httpRequestWithAuthentication:async(_credential,options)=>{request=options;return {data:[]};}}};
  await vikaApiRequest.call(context,'GET','/api/v1/agreements');
  assert.equal(request.url,'https://sandbox.example.com/api/v1/agreements');
  context.getCredentials=async()=>({baseUrl:'http://unsafe.example.com'});
  await assert.rejects(vikaApiRequest.call(context,'GET','/api/v1/agreements'),/HTTPS origin/);
});

test('agreement lifecycle actions call the matching public API routes',async()=>{
  const calls=[];
  const values={authentication:'apiKey',agreementId:'agreement-1',participantId:'participant-1',reason:'Customer requested cancellation',idempotencyKey:'operation-1234',fieldsJson:'[{"type":"signature"}]',authMethodsJson:'["EMAIL_OTP"]'};
  const context={getNode:()=>({name:"VIKA test",type:"CUSTOM.vikaSign",typeVersion:1,position:[0,0],parameters:{}}),getInputData:()=>[{json:{}}],getNodeParameter:(name,_index,fallback)=>values[name]??fallback,getCredentials:async()=>({baseUrl:'https://sign.vikasign.com'}),helpers:{httpRequestWithAuthentication:async(_credential,options)=>{calls.push(options);return {data:{ok:true}};}},continueOnFail:()=>false};
  const node=new VikaSign();
  for(const operation of ['listParticipants','setFields','setAuthentication','resend','cancel']){values.resource='agreement';values.operation=operation;await node.execute.call(context);}
  assert.deepEqual(calls.map(call=>`${call.method} ${new URL(call.url).pathname}`),[
    'GET /api/v1/agreements/agreement-1/signers',
    'PUT /api/v1/agreements/agreement-1/fields',
    'PUT /api/v1/agreements/agreement-1/signers/participant-1/authentication',
    'POST /api/v1/agreements/agreement-1/signers/participant-1/send',
    'POST /api/v1/agreements/agreement-1/cancel'
  ]);
  assert.equal(calls[1].body.fields[0].type,'signature');
  assert.equal(calls[4].headers['Idempotency-Key'],'operation-1234');
});

test('idempotency keys are never silently truncated',()=>{
  assert.equal(idempotency('abcdefgh'),'abcdefgh');
  assert.throws(()=>idempotency('x'.repeat(201)),/8 to 200/);
});

test('retry applies to reads and idempotent writes only',async()=>{
  const attempts=[];
  const context={getNode:()=>({name:"VIKA test",type:"CUSTOM.vikaSign",typeVersion:1,position:[0,0],parameters:{}}),getNodeParameter:()=> 'apiKey',getCredentials:async()=>({baseUrl:'https://sign.vikasign.com'}),helpers:{httpRequestWithAuthentication:async(_credential,options)=>{attempts.push(options);if(attempts.length<3)throw {statusCode:503};return {data:{ok:true}};}}};
  assert.deepEqual(await vikaApiRequest.call(context,'GET','/api/v1/agreements'),{data:{ok:true}});
  assert.equal(attempts.length,3);
  attempts.length=0;
  await assert.rejects(vikaApiRequest.call(context,'POST','/api/v1/agreements',{}),error=>error.httpCode==='503');
  assert.equal(attempts.length,1);
  attempts.length=0;
  assert.deepEqual(await vikaApiRequest.call(context,'POST','/api/v1/agreements',{},undefined,{'Idempotency-Key':'operation-1234'}),{data:{ok:true}});
  assert.equal(attempts.length,3);
});

test('template visual fields map to the public API input',()=>{
  assert.deepEqual(templateInput({mode:'fields',name:'Contrato teste',values:[{key:'cliente',value:'VIKA'}],roles:[{key:'signer',name:'Pessoa Teste',email:'teste@example.com'}]}),{name:'Contrato teste',values:{cliente:'VIKA'},roleBindings:{signer:{name:'Pessoa Teste',email:'teste@example.com'}}});
  assert.throws(()=>templateInput({mode:'fields',values:[],roles:[{key:'signer',email:'invalid'}]}),/email/);
});

test('batch input items become one validated API request',async()=>{
  const calls=[];
  const context={getNode:()=>({name:"VIKA test",type:"CUSTOM.vikaSign",typeVersion:1,position:[0,0],parameters:{}}),getInputData:()=>[{json:{itemKey:'row-1',values:{x:'A'}}},{json:{itemKey:'row-2',values:{x:'B'}}}],getNodeParameter:(name,_index,fallback)=>({authentication:'apiKey',resource:'batch',operation:'create',batchItemsSource:'input',batchName:'Lote teste',batchTemplateId:'template-1',batchSend:false,batchRejectInvalid:true,idempotencyKey:'batch-test-1234'}[name]??fallback),getCredentials:async()=>({baseUrl:'https://sign.vikasign.com'}),helpers:{httpRequestWithAuthentication:async(_credential,options)=>{calls.push(options);return {data:{id:'batch-1'}};}},continueOnFail:()=>false};
  const result=await new VikaSign().execute.call(context);
  assert.equal(calls.length,1);
  assert.equal(calls[0].body.items.length,2);
  assert.equal(calls[0].body.validationMode,'reject_all');
  assert.equal(result[0].length,1);
});

test('batch failure with Continue On Fail emits only one error',async()=>{
  const context={getNode:()=>({name:"VIKA test",type:"CUSTOM.vikaSign",typeVersion:1,position:[0,0],parameters:{}}),getInputData:()=>[{json:{itemKey:'row-1'}},{json:{itemKey:'row-1'}}],getNodeParameter:(name,_index,fallback)=>({authentication:'apiKey',resource:'batch',operation:'create',batchItemsSource:'input'}[name]??fallback),continueOnFail:()=>true};
  const result=await new VikaSign().execute.call(context);
  assert.equal(result[0].length,1);
  assert.match(result[0][0].json.error,/unique/);
});

test('AI tool is read-only and action node is not exposed as a tool',async()=>{
  assert.notEqual(new VikaSign().description.usableAsTool,true);
  const lookup=new VikaSignLookup(),calls=[];
  assert.equal(lookup.description.usableAsTool,true);
  const context={getNode:()=>({name:"VIKA test",type:"CUSTOM.vikaSign",typeVersion:1,position:[0,0],parameters:{}}),getInputData:()=>[{json:{}}],getNodeParameter:(name,_index,fallback)=>({resource:'contract',operation:'get',recordId:'contract-1',authentication:'apiKey'}[name]??fallback),getCredentials:async()=>({baseUrl:'https://sign.vikasign.com'}),helpers:{httpRequestWithAuthentication:async(_credential,options)=>{calls.push(options);return {data:{id:'contract-1',risk:{score:42}}};}},continueOnFail:()=>false};
  const result=await lookup.execute.call(context);
  assert.equal(calls[0].method,'GET');
  assert.equal(new URL(calls[0].url).pathname,'/api/v1/contracts/contract-1');
  assert.equal(result[0][0].json.risk.score,42);
  const riskContext={...context,getNodeParameter:(name,_index,fallback)=>({resource:'contract',operation:'riskSummary',recordId:'contract-1',authentication:'apiKey'}[name]??fallback),helpers:{httpRequestWithAuthentication:async()=>({data:{id:'contract-1',data:{name:'Example',risk:{score:42},endDate:'2027-01-01',privateNotes:'omit'}}})}};
  const summary=await lookup.execute.call(riskContext);
  assert.deepEqual(summary[0][0].json,{id:'contract-1',name:'Example',risk:{score:42},endDate:'2027-01-01',renewal:null});
});

test('final PDF is emitted only when its SHA-256 matches',async()=>{
  const bytes=Buffer.from('%PDF-1.4\nexample'),expected=crypto.createHash('sha256').update(bytes).digest('hex');
  let hash=expected;
  const context={getNode:()=>({name:"VIKA test",type:"CUSTOM.vikaSign",typeVersion:1,position:[0,0],parameters:{}}),getInputData:()=>[{json:{}}],getNodeParameter:(name,_index,fallback)=>({authentication:'apiKey',resource:'evidence',operation:'finalPdf',evidenceAgreementId:'agreement-1'}[name]??fallback),getCredentials:async()=>({baseUrl:'https://sign.vikasign.com'}),helpers:{httpRequestWithAuthentication:async()=>({data:{fileBase64:bytes.toString('base64'),sha256:hash}}),prepareBinaryData:async value=>({size:value.length})},continueOnFail:()=>false};
  const result=await new VikaSign().execute.call(context);
  assert.equal(result[0][0].json.calculatedSha256,expected);
  hash='0'.repeat(64);
  await assert.rejects(new VikaSign().execute.call(context),/SHA-256 does not match/);
});

test('list operations follow API pagination when Fetch All is enabled',async()=>{
  const offsets=[];
  const context={getNode:()=>({name:"VIKA test",type:"CUSTOM.vikaSign",typeVersion:1,position:[0,0],parameters:{}}),getNodeParameter:()=> 'apiKey',getCredentials:async()=>({baseUrl:'https://sign.vikasign.com'}),helpers:{httpRequestWithAuthentication:async(_credential,options)=>{offsets.push(options.qs.offset);return {data:[{id:String(options.qs.offset)}],meta:{hasMore:options.qs.offset===0}};}}};
  const rows=await vikaApiList.call(context,'/api/v1/agreements',{limit:50,offset:0},true);
  assert.deepEqual(offsets,[0,100]);
  assert.deepEqual(rows.map(row=>row.id),['0','100']);
});

test('trigger verifies raw bytes, age and duplicate event IDs',async()=>{
  const secret='test-secret',timestamp=String(Math.floor(Date.now()/1000)),body={id:'event-1',type:'envelope.completed'},rawBody=Buffer.from(JSON.stringify(body));
  const signature=crypto.createHmac('sha256',secret).update(`${timestamp}.${rawBody.toString('utf8')}`).digest('hex');
  const request={rawBody,headers:{'x-vikasign-timestamp':timestamp,'x-vikasign-signatures':`v1=${signature}`,'x-vikasign-event-id':'event-1'}};
  const staticData={webhookSecret:secret};
  const context={getNode:()=>({name:"VIKA test",type:"CUSTOM.vikaSign",typeVersion:1,position:[0,0],parameters:{}}),getNodeParameter:()=>"apiKey",getCredentials:async()=>({}),getRequestObject:()=>request,getBodyData:()=>body,getWorkflowStaticData:()=>staticData,helpers:{returnJsonArray:rows=>rows}};
  const trigger=new VikaSignTrigger();
  assert.equal((await trigger.webhook.call(context)).workflowData[0][0].id,'event-1');
  assert.deepEqual((await trigger.webhook.call(context)).workflowData,[]);
  request.headers['x-vikasign-timestamp']=String(Math.floor(Date.now()/1000)-600);
  await assert.rejects(trigger.webhook.call(context),/five-minute window/);
  request.headers['x-vikasign-timestamp']=timestamp;
  delete request.rawBody;
  await assert.rejects(trigger.webhook.call(context),/raw body/);
  request.rawBody=Buffer.from(JSON.stringify({...body,changed:true}));
  await assert.rejects(trigger.webhook.call(context),/Invalid VIKA Sign webhook signature/);
});

test('rotated credential secret replaces the registration secret without overlap',async()=>{
  const body={id:'rotated-event',type:'webhook.test'},rawBody=Buffer.from(JSON.stringify(body));
  const timestamp=String(Math.floor(Date.now()/1000));
  const request={rawBody,headers:{'x-vikasign-timestamp':timestamp}};
  const context={getNode:()=>({name:'QA'}),getNodeParameter:()=> 'apiKey',getCredentials:async()=>({webhookSigningSecret:'new-secret'}),getRequestObject:()=>request,getBodyData:()=>body,getWorkflowStaticData:()=>({webhookSecret:'old-secret'}),helpers:{returnJsonArray:rows=>rows}};
  const trigger=new VikaSignTrigger();
  for(const secret of ['old-secret','new-secret']){
    request.headers['x-vikasign-signatures']='v1='+crypto.createHmac('sha256',secret).update(timestamp+'.'+rawBody).digest('hex');
    if(secret==='old-secret')await assert.rejects(trigger.webhook.call(context),/Invalid VIKA Sign webhook signature/);
    else assert.equal((await trigger.webhook.call(context)).workflowData[0][0].id,body.id);
  }
});

