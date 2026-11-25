const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('crypto');const {VikaSign}=require('../dist/nodes/VikaSign/VikaSign.node');
function ctx(params,request){return {getNode:()=>({name:'Artifact QA'}),getInputData:()=>[{json:{}}],getNodeParameter:(key,_i,fallback)=>params[key]??fallback,getCredentials:async()=>({baseUrl:'https://sign.vikasign.com'}),helpers:{httpRequestWithAuthentication:async(_credential,options)=>request(options),getBinaryDataBuffer:async()=>Buffer.from('%PDF-1.4 QA'),prepareBinaryData:async(bytes,fileName,mimeType)=>({data:bytes.toString('base64'),fileName,mimeType})},continueOnFail:()=>false};}
test('artifact management uses tenant-bound public routes and request keys',async()=>{
 const params={authentication:'apiKey',resource:'agreement',agreementId:'a',participantId:'p',attachmentRequestId:'r',attachmentFileId:'f',embeddedSessionId:'s',attachmentRequestJson:'{"name":"QA"}',embeddedSessionJson:'{"origin":"https://approved.example"}',idempotencyKey:'artifact-node-test'},calls=[];
 const c=ctx(params,o=>{calls.push(o);return {data:{id:'result'}};});
 for(const operation of ['createAttachmentRequest','updateAttachmentRequest','deleteAttachmentRequest','listAttachmentRequests','deleteAttachment','createEmbeddedSession','getEmbeddedSession','revokeEmbeddedSession']){params.operation=operation;await new VikaSign().execute.call(c);}
 assert.deepEqual(calls.map(o=>[o.method,new URL(o.url).pathname]),[['POST','/api/v1/agreements/a/signers/p/attachment-requests'],['PATCH','/api/v1/agreements/a/signers/p/attachment-requests/r'],['DELETE','/api/v1/agreements/a/signers/p/attachment-requests/r'],['GET','/api/v1/agreements/a/signers/p/attachment-requests'],['DELETE','/api/v1/agreements/a/signers/p/attachment-requests/r/files/f'],['POST','/api/v1/agreements/a/signers/p/embedded-sessions'],['GET','/api/v1/agreements/a/signers/p/embedded-sessions/s'],['DELETE','/api/v1/agreements/a/signers/p/embedded-sessions/s']]);
 assert.equal(calls[0].headers['Idempotency-Key'],'artifact-node-test');assert.equal(calls[5].body.origin,'https://approved.example');
});
test('upload encodes binary, rejects invalid base64 and does not silently send empty files',async()=>{
 const params={resource:'agreement',operation:'uploadAttachment',agreementId:'a',participantId:'p',attachmentRequestId:'r',idempotencyKey:'artifact-upload-node',attachmentSource:'binary',attachmentFileName:'qa.pdf',attachmentContentType:'application/pdf'},calls=[];
 const c=ctx(params,o=>{calls.push(o);return {data:{id:'f'}};});await new VikaSign().execute.call(c);assert.equal(Buffer.from(calls[0].body.fileBase64,'base64').toString(),'%PDF-1.4 QA');
 params.attachmentSource='base64';for(const raw of ['','bad!','Zg=','Zh==']){params.attachmentBase64=raw;await assert.rejects(new VikaSign().execute.call(c),/canonical/);}assert.equal(calls.length,1);
});
test('attachment and signature report downloads become binary only after hash verification',async()=>{
 const bytes=Buffer.from('%PDF-1.4 QA report'),hash=crypto.createHash('sha256').update(bytes).digest('hex');let sha256=hash;
 const params={resource:'agreement',agreementId:'a',participantId:'p',attachmentRequestId:'r',attachmentFileId:'f'};
 const c=ctx(params,()=>({data:{fileBase64:bytes.toString('base64'),sha256,fileName:'qa.pdf',contentType:'application/pdf',certificateKind:'signature_report'}}));
 for(const operation of ['downloadAttachment','signatureCertificate']){params.operation=operation;const result=await new VikaSign().execute.call(c);assert.equal(result[0][0].json.calculatedSha256,hash);assert.equal(result[0][0].json.fileBase64,undefined);assert.equal(result[0][0].binary.data.fileName,'qa.pdf');}
 sha256='0'.repeat(64);await assert.rejects(new VikaSign().execute.call(c),/SHA-256 does not match/);
});
