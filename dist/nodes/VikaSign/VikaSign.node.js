'use strict';
const {vikaApiRequest,responseData,idempotency}=require('./GenericFunctions');

class VikaSign {
  constructor(){this.description={
    displayName:'VIKA Sign',name:'vikaSign',icon:'file:vikaSign.svg',group:['transform'],version:1,subtitle:'={{$parameter["resource"] + ": " + $parameter["operation"]}}',description:'Create, send and inspect VIKA Sign agreements',defaults:{name:'VIKA Sign'},inputs:['main'],outputs:['main'],usableAsTool:true,
    credentials:[{name:'vikaSignApi',required:true,displayOptions:{show:{authentication:['apiKey']}}},{name:'vikaSignOAuth2Api',required:true,displayOptions:{show:{authentication:['oAuth2']}}}],
    properties:[
      {displayName:'Authentication',name:'authentication',type:'options',options:[{name:'API Key',value:'apiKey'},{name:'OAuth2',value:'oAuth2'}],default:'apiKey'},
      {displayName:'Resource',name:'resource',type:'options',options:[{name:'Agreement',value:'agreement'},{name:'Template',value:'template'},{name:'Contract',value:'contract'}],default:'agreement'},
      {displayName:'Operation',name:'operation',type:'options',displayOptions:{show:{resource:['agreement']}},options:[{name:'List',value:'list',action:'List agreements'},{name:'Get',value:'get',action:'Get an agreement'},{name:'Create Draft',value:'create',action:'Create an agreement draft'},{name:'Add Participant',value:'addParticipant',action:'Add a participant'},{name:'Send',value:'send',action:'Send an agreement'}],default:'list'},
      {displayName:'Operation',name:'operation',type:'options',displayOptions:{show:{resource:['template']}},options:[{name:'List',value:'list',action:'List templates'},{name:'Get',value:'get',action:'Get a template'}],default:'list'},
      {displayName:'Operation',name:'operation',type:'options',displayOptions:{show:{resource:['contract']}},options:[{name:'List',value:'list',action:'List contracts'},{name:'Get',value:'get',action:'Get a contract'}],default:'list'},
      {displayName:'Agreement ID',name:'agreementId',type:'string',default:'',required:true,displayOptions:{show:{resource:['agreement'],operation:['get','addParticipant','send']}}},
      {displayName:'Template ID',name:'templateId',type:'string',default:'',required:true,displayOptions:{show:{resource:['template'],operation:['get']}}},
      {displayName:'Contract ID',name:'contractId',type:'string',default:'',required:true,displayOptions:{show:{resource:['contract'],operation:['get']}}},
      {displayName:'Name',name:'name',type:'string',default:'',required:true,displayOptions:{show:{resource:['agreement'],operation:['create']}}},
      {displayName:'Input Binary Field',name:'binaryPropertyName',type:'string',default:'data',required:true,displayOptions:{show:{resource:['agreement'],operation:['create']}}},
      {displayName:'Signing Order',name:'signingMode',type:'options',options:[{name:'Parallel',value:'parallel'},{name:'Sequential',value:'sequential'}],default:'parallel',displayOptions:{show:{resource:['agreement'],operation:['create']}}},
      {displayName:'Participant Name',name:'participantName',type:'string',default:'',required:true,displayOptions:{show:{resource:['agreement'],operation:['addParticipant']}}},
      {displayName:'Participant Email',name:'participantEmail',type:'string',default:'',required:true,displayOptions:{show:{resource:['agreement'],operation:['addParticipant']}}},
      {displayName:'Role',name:'participantRole',type:'options',options:[{name:'Signer',value:'signer'},{name:'Approver',value:'approver'},{name:'Witness',value:'witness'},{name:'Observer',value:'observer'}],default:'signer',displayOptions:{show:{resource:['agreement'],operation:['addParticipant']}}},
      {displayName:'Channels',name:'channels',type:'multiOptions',options:[{name:'Email',value:'email'},{name:'SMS',value:'sms'},{name:'WhatsApp',value:'whatsapp'}],default:['email'],displayOptions:{show:{resource:['agreement'],operation:['send']}}},
      {displayName:'Idempotency Key',name:'idempotencyKey',type:'string',default:'',required:true,description:'Reuse the same key when retrying the same write.',displayOptions:{show:{resource:['agreement'],operation:['create','addParticipant','send']}}},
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
        if(resource==='template')result=await vikaApiRequest.call(this,'GET',operation==='get'?`/api/v1/templates/${encodeURIComponent(this.getNodeParameter('templateId',i))}`:'/api/v1/templates',undefined,{q:this.getNodeParameter('query',i,'')});
        if(resource==='contract')result=await vikaApiRequest.call(this,'GET',operation==='get'?`/api/v1/contracts/${encodeURIComponent(this.getNodeParameter('contractId',i))}`:'/api/v1/contracts',undefined,{q:this.getNodeParameter('query',i,'')});
        const data=responseData(result);for(const row of Array.isArray(data)?data:[data])output.push({json:row||{},pairedItem:{item:i}});
      }catch(error){if(this.continueOnFail())output.push({json:{error:error.message},pairedItem:{item:i}});else throw error;}
    }
    return [output];
  }
}
module.exports={VikaSign};
