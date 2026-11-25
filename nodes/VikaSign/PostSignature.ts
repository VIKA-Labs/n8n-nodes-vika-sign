import {NodeOperationError} from 'n8n-workflow';
import type {IExecuteFunctions,INodeTypeDescription,INodePropertyOptions} from 'n8n-workflow';
import {parameter,vikaApiRequest,idempotency} from './GenericFunctions';
export function addPostSignature(d:INodeTypeDescription){
 const p=d.properties;
 (p.find(p=>p.name==='resource')!.options as INodePropertyOptions[]).push({name:'Post-Signature Lifecycle',value:'postSignature'},{name:'AI Approved Write',value:'aiWrite'});
 (p.find(p=>p.name==='operation'&&p.displayOptions?.show?.resource?.includes('contract'))!.options as INodePropertyOptions[]).push({name:'Risk With Evidence',value:'riskEvidence',action:'Read risk with source evidence'});
 (p.find(p=>p.name==='operation'&&p.displayOptions?.show?.resource?.includes('renewal'))!.options as INodePropertyOptions[]).push({name:'Prepare Review Task',value:'prepare',action:'Prepare a renewal review task'});
 p.find(p=>p.name==='contractId')!.displayOptions!.show!.operation!.push('riskEvidence');
 p.find(p=>p.name==='linkedContractId')!.displayOptions!.show!.operation!.push('prepare');
 p.push(
 {displayName:'Operation',name:'operation',type:'options',noDataExpression:true,default:'reconcile',displayOptions:{show:{resource:['postSignature']}},options:[{name:'Reconcile Contract',value:'reconcile',action:'Reconcile contract obligations and dates'}]},
 {displayName:'Operation',name:'operation',type:'options',noDataExpression:true,default:'request',displayOptions:{show:{resource:['aiWrite']}},options:[{name:'Request Approval',value:'request',action:'Request human approval of an exact write'},{name:'Get Approval Status',value:'status',action:'Get the approval status'},{name:'Execute Approved Write',value:'execute',action:'Execute the human approved write'}]},
 {displayName:'Lifecycle Contract ID',name:'lifecycleContractId',type:'string',default:'',required:true,displayOptions:{show:{resource:['postSignature']}}},
 {displayName:'Approval ID',name:'aiApprovalId',type:'string',default:'',required:true,displayOptions:{show:{resource:['aiWrite'],operation:['status','execute']}}},
 {displayName:'Reviewed Operation (JSON)',name:'aiWriteJson',type:'json',default:'{"operation":"obligation.create","approverUserId":"","idempotencyKey":"","payload":{"contractId":"","title":""}}',description:'Identical operation, payload, approver and key must be reused after browser approval. Requires an ai:write-only credential for AI use.',displayOptions:{show:{resource:['aiWrite'],operation:['request','execute']}}},
 {displayName:'Idempotency Key',name:'postSignatureKey',type:'string',default:'',required:true,displayOptions:{show:{resource:['postSignature','renewal'],operation:['reconcile','prepare']}}},
 );
}
export async function executePostSignature(this:IExecuteFunctions,resource:string,operation:string,index:number):Promise<unknown>{
 const p=<T=string>(name:string,fallback?:unknown)=>parameter<T>(this,name,index,fallback),enc=(value:string)=>encodeURIComponent(value);
 if(resource==='contract'&&operation==='riskEvidence')return vikaApiRequest.call(this,'GET','/api/v1/contracts/'+enc(p('contractId'))+'/risk-evidence');
 if(resource==='postSignature'||resource==='renewal'&&operation==='prepare')return vikaApiRequest.call(this,'POST','/api/v1/contracts/'+enc(p(resource==='postSignature'?'lifecycleContractId':'linkedContractId'))+'/'+(resource==='postSignature'?'lifecycle-reconcile':'renewal-review'),{},undefined,{'Idempotency-Key':idempotency(p('postSignatureKey'))});
 if(resource!=='aiWrite')return undefined;
 const root='/api/v1/ai-write-approvals';if(operation==='status')return vikaApiRequest.call(this,'GET',root+'/'+enc(p('aiApprovalId')));
 const body=JSON.parse(p('aiWriteJson','{}'));if(!body||Array.isArray(body)||typeof body!=='object')throw new NodeOperationError(this.getNode(),'Reviewed Operation must be a JSON object.');
 if(operation==='request')return vikaApiRequest.call(this,'POST',root,body);
 return vikaApiRequest.call(this,'POST',root+'/'+enc(p('aiApprovalId'))+'/execute',body,undefined,{'Idempotency-Key':idempotency(body.idempotencyKey)});
}
