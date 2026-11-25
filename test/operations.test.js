'use strict';
const test=require('node:test');const assert=require('node:assert/strict');const {VikaSign}=require('../dist/nodes/VikaSign/VikaSign.node');
function context(parameters,request){return {getNode:()=>({name:"VIKA test",type:"CUSTOM.vikaSign",typeVersion:1,position:[0,0],parameters:{}}),getInputData:()=>[{json:{}}],getNodeParameter:(name,_i,fallback)=>parameters[name]??fallback,getCredentials:async()=>({baseUrl:'https://sign.vikasign.com'}),helpers:{httpRequestWithAuthentication:async(_c,o)=>request(o)},continueOnFail:()=>false};}
test('Create and Send requires approval before any write',async()=>{let calls=0;await assert.rejects(new VikaSign().execute.call(context({resource:'agreement',operation:'createSend'},()=>{calls++;})),/Approval/);assert.equal(calls,0);});
test('Create and Send preserves per-stage idempotency when resumed after partial failure',async()=>{
  const writes=new Map(),params={resource:'agreement',operation:'createSend',sendApproved:true,participants:{participants:[{name:'Test',email:'test@example.com',role:'signer'}]},idempotencyKey:'test-composite-key',pdfSource:'base64',pdfBase64:Buffer.from('%PDF-1.4\nfixture').toString('base64'),name:'Test',signingMode:'parallel'};let fail=true;const calls=[];
  const ctx=context(params,o=>{calls.push(o);if(o.method==='GET')return {data:{id:'agreement-1',status:'draft'}};const key=o.headers['Idempotency-Key'];if(o.url.endsWith('/send')&&fail){fail=false;throw Error('Transient test failure');}if(!writes.has(key))writes.set(key,{data:{id:o.url.endsWith('/agreements')?'agreement-1':'participant-1',status:o.url.endsWith('/send')?'sent':'draft'}});return writes.get(key);});
  await assert.rejects(new VikaSign().execute.call(ctx),/failed at send for agreement agreement-1/);
  const result=await new VikaSign().execute.call(ctx);assert.equal(result[0][0].json.status,'sent');assert.equal(writes.size,3);assert.deepEqual(calls.slice(0,4).filter(o=>o.method!=='GET').map(o=>o.headers['Idempotency-Key']),calls.slice(4).filter(o=>o.method!=='GET').map(o=>o.headers['Idempotency-Key']));
});
test('PDF source validates base64 before uploading',async()=>{let calls=0;await assert.rejects(new VikaSign().execute.call(context({resource:'agreement',operation:'create',pdfSource:'base64',pdfBase64:Buffer.from('not PDF').toString('base64'),idempotencyKey:'test-create-key'},()=>{calls++;})),/PDF document/);assert.equal(calls,0);});

test('template composition maps fields and authentication and resumes an ambiguous send',async()=>{
 const params={resource:'agreement',operation:'createSend',sendApproved:true,compositionSource:'template',compositionTemplateId:'tpl-1',compositionValuesJson:'{"reference":"QA"}',compositionFieldsJson:'[{"type":"signature","participantIndex":0,"x":0.1,"y":0.2,"width":0.3,"height":0.1}]',participants:{participants:[{name:'QA',email:'qa@example.com',templateRoleKey:'signer',requiredAuthMethods:['EMAIL_OTP']}]},idempotencyKey:'template-composition',name:'QA'};
 const calls=[];let sent=false;
 const ctx=context(params,o=>{calls.push(o);if(o.url.endsWith('/apply'))return {data:{id:'a',status:'draft'}};if(o.method==='GET')return {data:{id:'a',status:sent?'sent':'draft',signers:[{id:'p',templateRoleKey:'signer'}],documents:[{id:'d'}]}};if(o.url.endsWith('/send')){sent=true;throw Error('Response lost after send committed');}return {data:{}};});
 await assert.rejects(new VikaSign().execute.call(ctx),/failed at send for agreement a/);
 assert.deepEqual(calls.find(o=>o.url.endsWith('/fields')).body.fields[0],{type:'signature',x:0.1,y:0.2,width:0.3,height:0.1,participantId:'p',documentId:'d'});
 assert.deepEqual(calls.find(o=>o.url.endsWith('/authentication')).body.requiredAuthMethods,['EMAIL_OTP']);
 assert.equal(calls.filter(o=>o.url.endsWith('/signers')).length,0);
 const result=await new VikaSign().execute.call(ctx);
 assert.equal(result[0][0].json.status,'sent');
 assert.equal(calls.filter(o=>o.url.endsWith('/send')).length,1);
});

test('composition rejects invalid field bindings before creating an agreement',async()=>{
 let writes=0;
 const params={resource:'agreement',operation:'createSend',sendApproved:true,participants:{participants:[{name:'QA',email:'qa@example.com'}]},idempotencyKey:'invalid-field-qa',compositionFieldsJson:'[{"participantIndex":1,"x":0.1,"y":0.1,"width":0.2,"height":0.1}]'};
 await assert.rejects(new VikaSign().execute.call(context(params,()=>{writes++;})),/participantIndex/);
 assert.equal(writes,0);
});

test('participant reminders use the public resend route with reminder purpose',async()=>{
 const calls=[];
 await new VikaSign().execute.call(context({resource:'agreement',operation:'resend',agreementId:'a',participantId:'p',invitationChannel:'email',invitationPurpose:'reminder',idempotencyKey:'participant-reminder-qa'},o=>{calls.push(o);return {data:{}};}));
 assert.ok(calls[0].url.endsWith('/agreements/a/signers/p/send'));
 assert.deepEqual(calls[0].body,{channel:'email',purpose:'reminder'});
});
test('visual fields and external reference filters reach public API',async()=>{
 const calls=[];const request=o=>{calls.push(o);return {data:[]};};
 await new VikaSign().execute.call(context({resource:'agreement',operation:'setFields',agreementId:'a',fieldsInput:'visual',visualFields:{fields:[{type:'signature',page:1,x:0.1,y:0.1,width:0.25,height:0.08,required:true}]}},request));
 await new VikaSign().execute.call(context({resource:'agreement',operation:'list',externalId:'crm-123',statusFilter:'signed'},request));
 assert.equal(calls[0].body.fields[0].type,'signature');assert.equal(calls[0].body.fields[0].x,0.1);assert.equal(calls[1].qs.externalId,'crm-123');assert.equal(calls[1].qs.status,'signed');
});
test('batch items retain row errors and correlation',async()=>{const result=await new VikaSign().execute.call(context({resource:'batch',operation:'items',batchId:'b'},()=>({data:{id:'b',items:[{itemKey:'row-1',status:'failed',errorCode:'INVALID_INPUT'}]}})));assert.equal(result[0][0].json.batchId,'b');assert.equal(result[0][0].json.failed,true);assert.equal(result[0][0].json.errorCode,'INVALID_INPUT');});

test('batch outcomes distinguish sent documents, drafts and invalid rows',async()=>{
 const result=await new VikaSign().execute.call(context({resource:'batch',operation:'items',batchId:'b'},()=>({data:{id:'b',items:['sent','draft','invalid','pending'].map(status=>({status}))}})));
 assert.deepEqual(result[0].map(x=>[x.json.successful,x.json.sent,x.json.draft,x.json.invalid]),[[true,true,false,false],[true,false,true,false],[false,false,false,true],[false,false,false,false]]);
});

test('selective batch retry sends only selected IDs and rejects ambiguous input',async()=>{
 const calls=[],params={resource:'batch',operation:'retry',batchId:'b',batchItemIdsJson:'["failed-2"]',maxAttempts:1,idempotencyKey:'selective-retry-test'};
 const ctx=context(params,o=>{calls.push(o);return {data:{queued:1}};});
 await new VikaSign().execute.call(ctx);
 assert.deepEqual(calls[0].body,{itemIds:['failed-2'],maxAttempts:1});
 for(const invalid of ['{}','null','"failed-2"','[""]','["x","x"]']){params.batchItemIdsJson=invalid;await assert.rejects(new VikaSign().execute.call(ctx),/unique non-empty/);}
 assert.equal(calls.length,1);
});
test('webhook management calls actual public routes',async()=>{const calls=[];const ctx=context({resource:'webhook',operation:'rotate',managedWebhookId:'w',overlapHours:2},o=>{calls.push(o);return {data:{id:'w'}};});await new VikaSign().execute.call(ctx);assert.ok(calls[0].url.endsWith('/api/v1/webhooks/w/rotate-secret'));assert.equal(calls[0].body.overlapHours,2);});

test('visual fields reject coordinates that the API would silently clamp',()=>{const {visualFields}=require('../dist/nodes/VikaSign/GenericFunctions');assert.throws(()=>visualFields({fields:[{x:10,y:20,width:30,height:10}]}),/normalized/);assert.throws(()=>visualFields({fields:[{x:0.9,y:0.1,width:0.3,height:0.1}]}),/fit inside/);});
