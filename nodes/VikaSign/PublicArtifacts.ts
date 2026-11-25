import { NodeOperationError } from 'n8n-workflow';
import type { IExecuteFunctions, INodeTypeDescription, INodePropertyOptions } from 'n8n-workflow';
import { parameter, vikaApiRequest, idempotency } from './GenericFunctions';
const operations=[['Create Attachment Request','createAttachmentRequest'],['List Attachment Requests','listAttachmentRequests'],['Update Attachment Request','updateAttachmentRequest'],['Delete Attachment Request','deleteAttachmentRequest'],['Upload Attachment','uploadAttachment'],['Download Attachment','downloadAttachment'],['Delete Attachment','deleteAttachment'],['Create Embedded Session','createEmbeddedSession'],['Get Embedded Session','getEmbeddedSession'],['Revoke Embedded Session','revokeEmbeddedSession'],['Download Signature Certificate','signatureCertificate']];
export function addPublicArtifacts(description:INodeTypeDescription){
 const props=description.properties;
 (props.find(p=>p.name==='operation'&&p.displayOptions?.show?.resource?.includes('agreement'))!.options as INodePropertyOptions[]).push(...operations.map(([name,value])=>({name,value,action:name.toLowerCase()})));
 props.find(p=>p.name==='agreementId')!.displayOptions!.show!.operation!.push(...operations.map(o=>o[1]));
 props.find(p=>p.name==='participantId')!.displayOptions!.show!.operation!.push(...operations.filter(o=>o[1]!=='signatureCertificate').map(o=>o[1]));
 props.find(p=>p.name==='idempotencyKey')!.displayOptions!.show!.operation!.push('createAttachmentRequest','uploadAttachment');
 const show=(names:string[])=>({show:{resource:['agreement'],operation:names}});
 props.push(
 {displayName:'Attachment Request ID',name:'attachmentRequestId',type:'string',default:'',required:true,displayOptions:show(['updateAttachmentRequest','deleteAttachmentRequest','uploadAttachment','downloadAttachment','deleteAttachment'])},
 {displayName:'Attachment File ID',name:'attachmentFileId',type:'string',default:'',required:true,displayOptions:show(['downloadAttachment','deleteAttachment'])},
 {displayName:'Attachment Request (JSON)',name:'attachmentRequestJson',type:'json',default:'{"name":"Supporting document","required":true,"allowedTypes":["application/pdf"],"maxFiles":1}',displayOptions:show(['createAttachmentRequest','updateAttachmentRequest'])},
 {displayName:'Embedded Session ID',name:'embeddedSessionId',type:'string',default:'',required:true,displayOptions:show(['getEmbeddedSession','revokeEmbeddedSession'])},
 {displayName:'Embedded Session (JSON)',name:'embeddedSessionJson',type:'json',default:'{"origin":"https://your-approved-domain.example","allowedActions":["view","authenticate","sign"],"locale":"pt-BR"}',description:'Use a previously authorized HTTPS origin. Output contains a temporary bearer token; restrict execution-data access.',displayOptions:show(['createEmbeddedSession'])},
 {displayName:'Attachment Source',name:'attachmentSource',type:'options',default:'binary',options:[{name:'Binary Field',value:'binary'},{name:'Base64',value:'base64'}],displayOptions:show(['uploadAttachment'])},
 {displayName:'Attachment Binary Field',name:'attachmentBinaryProperty',type:'string',default:'data',displayOptions:{show:{resource:['agreement'],operation:['uploadAttachment'],attachmentSource:['binary']}}},
 {displayName:'Attachment Base64',name:'attachmentBase64',type:'string',typeOptions:{rows:3},default:'',displayOptions:{show:{resource:['agreement'],operation:['uploadAttachment'],attachmentSource:['base64']}}},
 {displayName:'Attachment File Name',name:'attachmentFileName',type:'string',default:'attachment.pdf',displayOptions:show(['uploadAttachment'])},
 );
}
export async function executePublicArtifact(this:IExecuteFunctions,resource:string,operation:string,index:number):Promise<unknown>{
 if(resource!=='agreement'||!operations.some(o=>o[1]===operation))return undefined;
 const p=<T=string>(name:string,fallback?:unknown)=>parameter<T>(this,name,index,fallback),enc=(s:unknown)=>encodeURIComponent(String(s));
 const root='/api/v1/agreements/'+enc(p('agreementId'));
 if(operation==='signatureCertificate')return vikaApiRequest.call(this,'GET',root+'/signature-certificate');
 const participant=root+'/signers/'+enc(p('participantId'));
 if(operation.endsWith('EmbeddedSession')){
  const path=participant+'/embedded-sessions'+(operation==='createEmbeddedSession'?'':'/'+enc(p('embeddedSessionId')));
  const method=operation==='createEmbeddedSession'?'POST':operation==='revokeEmbeddedSession'?'DELETE':'GET';
  return vikaApiRequest.call(this,method,path,method==='POST'?JSON.parse(p('embeddedSessionJson','{}')):undefined);
 }
 const requests=participant+'/attachment-requests',request=requests+'/'+enc(p('attachmentRequestId',''));
 if(operation==='listAttachmentRequests')return vikaApiRequest.call(this,'GET',requests);
 if(['createAttachmentRequest','updateAttachmentRequest','deleteAttachmentRequest'].includes(operation))return vikaApiRequest.call(this,operation==='createAttachmentRequest'?'POST':operation==='updateAttachmentRequest'?'PATCH':'DELETE',operation==='createAttachmentRequest'?requests:request,operation==='deleteAttachmentRequest'?undefined:JSON.parse(p('attachmentRequestJson','{}')),undefined,operation==='createAttachmentRequest'?{'Idempotency-Key':idempotency(p('idempotencyKey'))}:{});
 const files=request+'/files';
 if(operation==='uploadAttachment'){
  let bytes:Buffer;
  if(p('attachmentSource','binary')==='binary')bytes=await this.helpers.getBinaryDataBuffer(index,p('attachmentBinaryProperty','data'));
  else{const raw=p('attachmentBase64','');if(!raw||raw.length%4||!/^[A-Za-z0-9+/]*={0,2}$/.test(raw))throw new NodeOperationError(this.getNode(),'Attachment Base64 must be canonical base64.');bytes=Buffer.from(raw,'base64');if(bytes.toString('base64')!==raw)throw new NodeOperationError(this.getNode(),'Attachment Base64 must be canonical base64.');}
  if(!bytes.length||bytes.length>25*1024*1024)throw new NodeOperationError(this.getNode(),'Attachment must contain 1 byte to 25 MB; the request may impose a smaller limit.');
  return vikaApiRequest.call(this,'POST',files,{fileBase64:bytes.toString('base64'),fileName:p('attachmentFileName')},undefined,{'Idempotency-Key':idempotency(p('idempotencyKey'))});
 }
 return vikaApiRequest.call(this,operation==='deleteAttachment'?'DELETE':'GET',files+'/'+enc(p('attachmentFileId')));
}
