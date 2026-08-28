'use strict';
const {vikaApiRequest,responseData,idempotency}=require('./GenericFunctions');

class VikaSign {
  constructor(){this.description={
    displayName:'VIKA Sign',name:'vikaSign',icon:'file:vikaSign.svg',group:['transform'],version:1,subtitle:'={{$parameter["resource"] + ": " + $parameter["operation"]}}',description:'Create, send and inspect VIKA Sign agreements',defaults:{name:'VIKA Sign'},inputs:['main'],outputs:['main'],usableAsTool:true,
    credentials:[{name:'vikaSignApi',required:true,displayOptions:{show:{authentication:['apiKey']}}},{name:'vikaSignOAuth2Api',required:true,displayOptions:{show:{authentication:['oAuth2']}}}],
    properties:[
      {displayName:'Authentication',name:'authentication',type:'options',options:[{name:'API Key',value:'apiKey'},{name:'OAuth2',value:'oAuth2'}],default:'apiKey'},
      {displayName:'Resource',name:'resource',type:'options',options:[{name:'Agreement',value:'agreement'},{name:'Acceptance',value:'acceptance'},{name:'Batch',value:'batch'},{name:'Template',value:'template'},{name:'Contract',value:'contract'},{name:'Evidence',value:'evidence'},{name:'Webhook Delivery',value:'webhookDelivery'},{name:'Report',value:'report'}],default:'agreement'},
      {displayName:'Operation',name:'operation',type:'options',displayOptions:{show:{resource:['agreement']}},options:[{name:'List',value:'list',action:'List agreements'},{name:'Get',value:'get',action:'Get an agreement'},{name:'Create Draft',value:'create',action:'Create an agreement draft'},{name:'Add Participant',value:'addParticipant',action:'Add a participant'},{name:'Send',value:'send',action:'Send an agreement'}],default:'list'},
      {displayName:'Operation',name:'operation',type:'options',displayOptions:{show:{resource:['template']}},options:[{name:'List',value:'list',action:'List templates'},{name:'Get',value:'get',action:'Get a template'},{name:'Preview',value:'preview',action:'Preview a template'},{name:'Apply',value:'apply',action:'Create an agreement from a template'}],default:'list'},
      {displayName:'Operation',name:'operation',type:'options',displayOptions:{show:{resource:['contract']}},options:[{name:'List',value:'list',action:'List contracts'},{name:'Get',value:'get',action:'Get a contract'},{name:'Create',value:'create',action:'Create a contract'}],default:'list'},
      {displayName:'Operation',name:'operation',type:'options',displayOptions:{show:{resource:['acceptance']}},options:[{name:'List',value:'list',action:'List acceptance requests'},{name:'Get',value:'get',action:'Get an acceptance request'},{name:'Delivery Status',value:'deliveryStatus',action:'Get acceptance delivery status'},{name:'Create Draft',value:'create',action:'Create an acceptance request'},{name:'Add Recipient',value:'addRecipient',action:'Add an acceptance recipient'},{name:'Send',value:'send',action:'Send an acceptance request'}],default:'list'},
      {displayName:'Operation',name:'operation',type:'options',displayOptions:{show:{resource:['batch']}},options:[{name:'List',value:'list',action:'List batches'},{name:'Get',value:'get',action:'Get a batch'},{name:'Create',value:'create',action:'Create a batch'},{name:'Cancel',value:'cancel',action:'Cancel a batch'},{name:'Retry Failed Items',value:'retry',action:'Retry failed batch items'}],default:'list'},
      {displayName:'Operation',name:'operation',type:'options',displayOptions:{show:{resource:['evidence']}},options:[{name:'Get Evidence Package',value:'get',action:'Get evidence package'},{name:'Get Final PDF',value:'finalPdf',action:'Get final signed PDF'}],default:'get'},
      {displayName:'Operation',name:'operation',type:'options',displayOptions:{show:{resource:['webhookDelivery']}},options:[{name:'List',value:'list',action:'List webhook deliveries'},{name:'Get',value:'get',action:'Get a webhook delivery'},{name:'Replay',value:'replay',action:'Replay a webhook delivery'}],default:'list'},
      {displayName:'Operation',name:'operation',type:'options',displayOptions:{show:{resource:['report']}},options:[{name:'Executive Summary',value:'summary',action:'Get executive summary'}],default:'summary'},
      {displayName:'Agreement ID',name:'agreementId',type:'string',default:'',required:true,displayOptions:{show:{resource:['agreement'],operation:['get','addParticipant','send']}}},
      {displayName:'Template ID',name:'templateId',type:'string',default:'',required:true,displayOptions:{show:{resource:['template'],operation:['get','preview','apply']}}},
      {displayName:'Template Input JSON',name:'templateInputJson',type:'string',typeOptions:{rows:6},default:'{}',required:true,displayOptions:{show:{resource:['template'],operation:['preview','apply']}}},
      {displayName:'Contract ID',name:'contractId',type:'string',default:'',required:true,displayOptions:{show:{resource:['contract'],operation:['get']}}},
      {displayName:'Contract JSON',name:'contractJson',type:'string',typeOptions:{rows:6},default:'{}',required:true,displayOptions:{show:{resource:['contract'],operation:['create']}}},
      {displayName:'Acceptance ID',name:'acceptanceId',type:'string',default:'',required:true,displayOptions:{show:{resource:['acceptance'],operation:['get','deliveryStatus','addRecipient','send']}}},
      {displayName:'Acceptance Recipient ID',name:'acceptanceRecipientId',type:'string',default:'',required:false,displayOptions:{show:{resource:['acceptance'],operation:['deliveryStatus']}}},
      {displayName:'Batch ID',name:'batchId',type:'string',default:'',required:true,displayOptions:{show:{resource:['batch'],operation:['get','cancel','retry']}}},
      {displayName:'Failed Item IDs JSON',name:'batchItemIdsJson',type:'string',default:'[]',displayOptions:{show:{resource:['batch'],operation:['retry']}}},
      {displayName:'Maximum Attempts',name:'maxAttempts',type:'number',default:5,displayOptions:{show:{resource:['batch'],operation:['retry']}}},
      {displayName:'Evidence Agreement ID',name:'evidenceAgreementId',type:'string',default:'',required:true,displayOptions:{show:{resource:['evidence']}}},
      {displayName:'Webhook Delivery ID',name:'deliveryId',type:'string',default:'',required:true,displayOptions:{show:{resource:['webhookDelivery'],operation:['get','replay']}}},
      {displayName:'Webhook ID',name:'webhookId',type:'string',default:'',displayOptions:{show:{resource:['webhookDelivery'],operation:['list']}}},
      {displayName:'Event Type',name:'eventType',type:'string',default:'',displayOptions:{show:{resource:['webhookDelivery'],operation:['list']}}},
      {displayName:'Delivery Status',name:'deliveryStatusFilter',type:'string',default:'',displayOptions:{show:{resource:['webhookDelivery'],operation:['list']}}},
      {displayName:'Name',name:'name',type:'string',default:'',required:true,displayOptions:{show:{resource:['agreement'],operation:['create']}}},
      {displayName:'Name',name:'acceptanceName',type:'string',default:'',required:true,displayOptions:{show:{resource:['acceptance'],operation:['create']}}},
      {displayName:'Acceptance Content',name:'acceptanceContent',type:'string',typeOptions:{rows:4},default:'',required:true,displayOptions:{show:{resource:['acceptance'],operation:['create']}}},
      {displayName:'Recipient Name',name:'recipientName',type:'string',default:'',required:true,displayOptions:{show:{resource:['acceptance'],operation:['addRecipient']}}},
      {displayName:'Recipient Email',name:'recipientEmail',type:'string',default:'',required:true,displayOptions:{show:{resource:['acceptance'],operation:['addRecipient']}}},
      {displayName:'Batch Name',name:'batchName',type:'string',default:'',required:true,displayOptions:{show:{resource:['batch'],operation:['create']}}},
      {displayName:'Batch Template ID',name:'batchTemplateId',type:'string',default:'',required:true,displayOptions:{show:{resource:['batch'],operation:['create']}}},
      {displayName:'Batch Items JSON',name:'batchItemsJson',type:'string',typeOptions:{rows:6},default:'[]',required:true,displayOptions:{show:{resource:['batch'],operation:['create']}}},
      {displayName:'Send Batch',name:'batchSend',type:'boolean',default:false,displayOptions:{show:{resource:['batch'],operation:['create']}}},
      {displayName:'Input Binary Field',name:'binaryPropertyName',type:'string',default:'data',required:true,displayOptions:{show:{resource:['agreement'],operation:['create']}}},
      {displayName:'Signing Order',name:'signingMode',type:'options',options:[{name:'Parallel',value:'parallel'},{name:'Sequential',value:'sequential'}],default:'parallel',displayOptions:{show:{resource:['agreement'],operation:['create']}}},
      {displayName:'Participant Name',name:'participantName',type:'string',default:'',required:true,displayOptions:{show:{resource:['agreement'],operation:['addParticipant']}}},
      {displayName:'Participant Email',name:'participantEmail',type:'string',default:'',required:true,displayOptions:{show:{resource:['agreement'],operation:['addParticipant']}}},
      {displayName:'Role',name:'participantRole',type:'options',options:[{name:'Signer',value:'signer'},{name:'Approver',value:'approver'},{name:'Witness',value:'witness'},{name:'Observer',value:'observer'}],default:'signer',displayOptions:{show:{resource:['agreement'],operation:['addParticipant']}}},
      {displayName:'Channels',name:'channels',type:'multiOptions',options:[{name:'Email',value:'email'},{name:'SMS',value:'sms'},{name:'WhatsApp',value:'whatsapp'}],default:['email'],displayOptions:{show:{resource:['agreement'],operation:['send']}}},
      {displayName:'Idempotency Key',name:'idempotencyKey',type:'string',default:'',required:true,description:'Reuse the same key when retrying the same write.',displayOptions:{show:{operation:['create','apply','addParticipant','addRecipient','send','cancel','retry','replay']}}},
      {displayName:'Query',name:'query',type:'string',default:'',displayOptions:{show:{operation:['list']}}}
    ]
  };}
  async execute(){
    const items=this.getInputData(),output=[];
    for(let i=0;i<items.length;i++){
      try{
        const resource=this.getNodeParameter('resource',i),operation=this.getNodeParameter('operation',i);let result;
        if(resource==='agreement'&&operation==='list')result=await vikaApiRequest.call(this,'GET','/api/v1/agreements',undefined,{q:this.getNodeParameter('query',i,'')});
        if(resource==='agreement'&&operation==='get')result=await vikaApiRequest.call(this,'GET',`/api/v1/agreements/${encodeURIComponent(this.getNodeParameter('agreementId',i))}`);
        if(resource==='agreement'&&operation==='create'){
          const binaryName=this.getNodeParameter('binaryPropertyName',i),buffer=await this.helpers.getBinaryDataBuffer(i,binaryName),key=idempotency(this.getNodeParameter('idempotencyKey',i));
          result=await vikaApiRequest.call(this,'POST','/api/v1/agreements',{name:this.getNodeParameter('name',i),fileBase64:buffer.toString('base64'),signingMode:this.getNodeParameter('signingMode',i)},undefined,{'Idempotency-Key':key});
        }
        if(resource==='agreement'&&operation==='addParticipant'){
          const id=this.getNodeParameter('agreementId',i),key=idempotency(this.getNodeParameter('idempotencyKey',i));result=await vikaApiRequest.call(this,'POST',`/api/v1/agreements/${encodeURIComponent(id)}/signers`,{name:this.getNodeParameter('participantName',i),email:this.getNodeParameter('participantEmail',i),role:this.getNodeParameter('participantRole',i)},undefined,{'Idempotency-Key':key});
        }
        if(resource==='agreement'&&operation==='send'){
          const id=this.getNodeParameter('agreementId',i),key=idempotency(this.getNodeParameter('idempotencyKey',i));result=await vikaApiRequest.call(this,'POST',`/api/v1/agreements/${encodeURIComponent(id)}/send`,{channels:this.getNodeParameter('channels',i)},undefined,{'Idempotency-Key':key});
        }
        if(resource==='template'&&['list','get'].includes(operation))result=await vikaApiRequest.call(this,'GET',operation==='get'?`/api/v1/templates/${encodeURIComponent(this.getNodeParameter('templateId',i))}`:'/api/v1/templates',undefined,{q:this.getNodeParameter('query',i,'')});
        if(resource==='template'&&['preview','apply'].includes(operation)){let input;try{input=JSON.parse(this.getNodeParameter('templateInputJson',i));}catch{throw new Error('Template Input JSON must be valid JSON.');}result=await vikaApiRequest.call(this,'POST',`/api/v1/templates/${encodeURIComponent(this.getNodeParameter('templateId',i))}/${operation}`,input,undefined,operation==='apply'?{'Idempotency-Key':idempotency(this.getNodeParameter('idempotencyKey',i))}:undefined);}
        if(resource==='contract'&&['list','get'].includes(operation))result=await vikaApiRequest.call(this,'GET',operation==='get'?`/api/v1/contracts/${encodeURIComponent(this.getNodeParameter('contractId',i))}`:'/api/v1/contracts',undefined,{q:this.getNodeParameter('query',i,'')});
        if(resource==='contract'&&operation==='create'){let input;try{input=JSON.parse(this.getNodeParameter('contractJson',i));}catch{throw new Error('Contract JSON must be valid JSON.');}result=await vikaApiRequest.call(this,'POST','/api/v1/contracts',input,undefined,{'Idempotency-Key':idempotency(this.getNodeParameter('idempotencyKey',i))});}
        if(resource==='acceptance'&&operation==='list')result=await vikaApiRequest.call(this,'GET','/api/v1/acceptances',undefined,{q:this.getNodeParameter('query',i,'')});
        if(resource==='acceptance'&&operation==='get')result=await vikaApiRequest.call(this,'GET',`/api/v1/acceptances/${encodeURIComponent(this.getNodeParameter('acceptanceId',i))}`);
        if(resource==='acceptance'&&operation==='deliveryStatus')result=await vikaApiRequest.call(this,'GET',`/api/v1/acceptances/${encodeURIComponent(this.getNodeParameter('acceptanceId',i))}/delivery-status`,undefined,{recipientId:this.getNodeParameter('acceptanceRecipientId',i,'')});
        if(resource==='acceptance'&&operation==='create'){const title=this.getNodeParameter('acceptanceName',i);result=await vikaApiRequest.call(this,'POST','/api/v1/acceptances',{name:title,title,content:this.getNodeParameter('acceptanceContent',i),contentType:'plain',deliveryChannels:['email']},undefined,{'Idempotency-Key':idempotency(this.getNodeParameter('idempotencyKey',i))});}
        if(resource==='acceptance'&&operation==='addRecipient')result=await vikaApiRequest.call(this,'POST',`/api/v1/acceptances/${encodeURIComponent(this.getNodeParameter('acceptanceId',i))}/recipients`,{name:this.getNodeParameter('recipientName',i),email:this.getNodeParameter('recipientEmail',i)},undefined,{'Idempotency-Key':idempotency(this.getNodeParameter('idempotencyKey',i))});
        if(resource==='acceptance'&&operation==='send')result=await vikaApiRequest.call(this,'POST',`/api/v1/acceptances/${encodeURIComponent(this.getNodeParameter('acceptanceId',i))}/send`,{},undefined,{'Idempotency-Key':idempotency(this.getNodeParameter('idempotencyKey',i))});
        if(resource==='batch'&&operation==='list')result=await vikaApiRequest.call(this,'GET','/api/v1/batches');
        if(resource==='batch'&&operation==='get')result=await vikaApiRequest.call(this,'GET',`/api/v1/batches/${encodeURIComponent(this.getNodeParameter('batchId',i))}`);
        if(resource==='batch'&&operation==='create'){
          let items;try{items=JSON.parse(this.getNodeParameter('batchItemsJson',i));}catch{throw new Error('Batch Items JSON must be valid JSON.');}if(!Array.isArray(items)||!items.length)throw new Error('Batch Items JSON must contain at least one item.');
          result=await vikaApiRequest.call(this,'POST','/api/v1/batches',{name:this.getNodeParameter('batchName',i),templateId:this.getNodeParameter('batchTemplateId',i),send:this.getNodeParameter('batchSend',i),items},undefined,{'Idempotency-Key':idempotency(this.getNodeParameter('idempotencyKey',i))});
        }
        if(resource==='batch'&&operation==='cancel')result=await vikaApiRequest.call(this,'POST',`/api/v1/batches/${encodeURIComponent(this.getNodeParameter('batchId',i))}/cancel`,{},undefined,{'Idempotency-Key':idempotency(this.getNodeParameter('idempotencyKey',i))});
        if(resource==='batch'&&operation==='retry'){let itemIds;try{itemIds=JSON.parse(this.getNodeParameter('batchItemIdsJson',i,'[]'));}catch{throw new Error('Failed Item IDs JSON must be valid JSON.');}result=await vikaApiRequest.call(this,'POST',`/api/v1/batches/${encodeURIComponent(this.getNodeParameter('batchId',i))}/retry`,{itemIds,maxAttempts:this.getNodeParameter('maxAttempts',i,5)},undefined,{'Idempotency-Key':idempotency(this.getNodeParameter('idempotencyKey',i))});}
        if(resource==='evidence')result=await vikaApiRequest.call(this,'GET',`/api/v1/agreements/${encodeURIComponent(this.getNodeParameter('evidenceAgreementId',i))}/${operation==='finalPdf'?'final-pdf':'evidence'}`);
        if(resource==='webhookDelivery'&&operation==='list')result=await vikaApiRequest.call(this,'GET','/api/v1/webhook-deliveries',undefined,{webhookId:this.getNodeParameter('webhookId',i,''),eventType:this.getNodeParameter('eventType',i,''),status:this.getNodeParameter('deliveryStatusFilter',i,'')});
        if(resource==='webhookDelivery'&&operation==='get')result=await vikaApiRequest.call(this,'GET',`/api/v1/webhook-deliveries/${encodeURIComponent(this.getNodeParameter('deliveryId',i))}`);
        if(resource==='webhookDelivery'&&operation==='replay')result=await vikaApiRequest.call(this,'POST',`/api/v1/webhook-deliveries/${encodeURIComponent(this.getNodeParameter('deliveryId',i))}/replay`,{},undefined,{'Idempotency-Key':idempotency(this.getNodeParameter('idempotencyKey',i))});
        if(resource==='report')result=await vikaApiRequest.call(this,'GET','/api/v1/reports/summary');
        const data=responseData(result);
        if(resource==='evidence'&&operation==='finalPdf'&&data?.fileBase64){const {fileBase64,...metadata}=data,binary=await this.helpers.prepareBinaryData(Buffer.from(fileBase64,'base64'),data.fileName||'vika-sign-final.pdf',data.contentType||'application/pdf');output.push({json:metadata,binary:{data:binary},pairedItem:{item:i}});continue;}
        for(const row of Array.isArray(data)?data:[data])output.push({json:row||{},pairedItem:{item:i}});
      }catch(error){if(this.continueOnFail())output.push({json:{error:error.message},pairedItem:{item:i}});else throw error;}
    }
    return [output];
  }
}
module.exports={VikaSign};
