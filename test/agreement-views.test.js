const test=require('node:test'),assert=require('node:assert/strict');
const {agreementView,filterAgreements,validateAgreementFilters}=require('../dist/nodes/VikaSign/AgreementViews');
const {VikaSign}=require('../dist/nodes/VikaSign/VikaSign.node');
test('filled data keeps configured values separate from participant answers, including false and zero',()=>{
 const a={id:'a',status:'signed',agreement:{mergeValues:{customer:'QA'},fields:[{id:'f',type:'checkbox',participantId:'p',page:1,value:false}]},signers:[{id:'p',name:'QA',status:'signed',fieldValues:{f:false,n:0}},{id:'other',fieldValues:{private:'omit'}}]};
 const data=agreementView(a,'filledData','p');assert.equal(data.fields[0].configuredValue,false);assert.deepEqual(data.participants[0].fieldValues,{f:false,n:0});assert.equal(data.participants.length,1);assert.equal(data.mergeValues.customer,'QA');assert.throws(()=>agreementView(a,'filledData','foreign'),/does not belong/);
});
test('attachment metadata retains empty requests and excludes stored content and download internals',()=>{
 const a={id:'a',signers:[{id:'p',attachmentRequests:[{id:'r',name:'QA',required:true,files:[{id:'f',fileName:'qa.pdf',sha256:'abc',dataBase64:'private',storage:{path:'private'},encrypted:'private'}]},{id:'empty',files:[]}]}]};
 const d=agreementView(a,'attachmentMetadata','p','r');assert.equal(d.requests.length,1);assert.equal(d.requests[0].files[0].sha256,'abc');assert.ok(!JSON.stringify(d).includes('private'));assert.equal(d.binaryIncluded,false);assert.equal(agreementView(a,'attachmentMetadata').requests.length,2);assert.throws(()=>agreementView(a,'attachmentMetadata','','foreign'),/does not belong/);
});
test('certificate metadata does not invent a certificate and omits storage and timestamp tokens',()=>{
 assert.equal(agreementView({id:'draft'},'certificateMetadata').finalPdfAvailable,false);
 const d=agreementView({id:'a',evidence:{finalPdf:{sha256:'hash',profile:'PAdES',certificate:{subject:'QA'},storage:{path:'private'},timestamp:{sha256:'ts',tokenBase64:'private'}}}},'certificateMetadata');
 assert.equal(d.certificateAvailable,true);assert.equal(d.certificate.subject,'QA');assert.ok(!JSON.stringify(d).includes('private'));
 const no=agreementView({id:'a',evidence:{finalPdf:{profile:'VIKA_ADVANCED_EVIDENCE'}}},'certificateMetadata');assert.equal(no.certificate,null);assert.equal(no.certificateAvailable,false);
});
test('additional filters require valid inclusive date ranges and combine exact matches',()=>{
 assert.throws(()=>validateAgreementFilters({createdAfter:'invalid'}),/valid dates/);assert.throws(()=>validateAgreementFilters({createdAfter:'2026-12-01',createdBefore:'2026-11-01'}),/must not exceed/);
 const rows=[{id:'yes',createdAt:'2026-11-25T12:00:00Z',agreement:{batchId:'b',tags:['qa']},signers:[{email:'QA@example.com'}]},{id:'no',agreement:{batchId:'other'},signers:[]}];
 assert.deepEqual(filterAgreements(rows,{batchId:'b',tag:'qa',participantEmail:'qa@example.com',createdAfter:'2026-11-25T12:00:00Z',createdBefore:'2026-11-25T12:00:00Z'}).map(r=>r.id),['yes']);
});
test('additional filters fetch every API page before filtering',async()=>{
 const calls=[],params={resource:'agreement',operation:'list',authentication:'apiKey',agreementFilters:{batchId:'target'},fetchAll:false};
 const context={getNode:()=>({name:'QA'}),getInputData:()=>[{json:{}}],getNodeParameter:(key,_i,fallback)=>params[key]??fallback,getCredentials:async()=>({baseUrl:'https://sign.vikasign.com'}),helpers:{httpRequestWithAuthentication:async(_c,o)=>{calls.push(o);return o.qs.offset===0?{data:[{id:'skip',agreement:{batchId:'other'}}],meta:{hasMore:true}}:{data:[{id:'match',agreement:{batchId:'target'}}],meta:{hasMore:false}};}},continueOnFail:()=>false};
 const result=await new VikaSign().execute.call(context);assert.equal(calls.length,2);assert.equal(result[0][0].json.id,'match');
});
