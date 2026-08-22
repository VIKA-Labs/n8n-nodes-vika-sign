'use strict';

async function vikaApiRequest(method,path,body,qs,headers){
  const authentication=this.getNodeParameter('authentication',0,'apiKey');
  const options={method,url:`https://sign.vikalabs.com${path}`,json:true,qs:qs||{},headers:{Accept:'application/json',...(headers||{})}};
  if(body!==undefined)options.body=body;
  if(authentication==='oAuth2')return this.helpers.requestOAuth2.call(this,'vikaSignOAuth2Api',options);
  return this.helpers.httpRequestWithAuthentication.call(this,'vikaSignApi',options);
}

function responseData(value){return value&&Object.prototype.hasOwnProperty.call(value,'data')?value.data:value;}
function idempotency(value){const key=String(value||'').trim();if(key.length<8)throw new Error('Idempotency Key must have at least 8 characters and be reused on retries.');return key.slice(0,200);}

module.exports={vikaApiRequest,responseData,idempotency};
