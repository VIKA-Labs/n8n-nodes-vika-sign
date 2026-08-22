'use strict';
class VikaSignApi {
  constructor(){
    this.name='vikaSignApi';this.displayName='VIKA Sign API';this.documentationUrl='https://sign.vikalabs.com/docs/api';
    this.properties=[{displayName:'API Key',name:'apiKey',type:'string',typeOptions:{password:true},default:'',required:true},{displayName:'Base URL',name:'baseUrl',type:'string',default:'https://sign.vikalabs.com',required:true}];
    this.authenticate={type:'generic',properties:{headers:{Authorization:'=Bearer {{$credentials.apiKey}}'}}};
    this.test={request:{baseURL:'={{$credentials.baseUrl}}',url:'/api/v1/agreements?limit=1',method:'GET'}};
  }
}
module.exports={VikaSignApi};
