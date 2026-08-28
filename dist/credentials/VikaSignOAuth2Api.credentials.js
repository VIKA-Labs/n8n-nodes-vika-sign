'use strict';
class VikaSignOAuth2Api {
  constructor(){
    this.name='vikaSignOAuth2Api';this.displayName='VIKA Sign OAuth2 API';this.extends=['oAuth2Api'];this.documentationUrl='https://sign.vikalabs.com/docs/oauth';
    this.properties=[
      {displayName:'Grant Type',name:'grantType',type:'hidden',default:'pkce'},
      {displayName:'Authorization URL',name:'authUrl',type:'hidden',default:'https://sign.vikalabs.com/api/oauth/authorize'},
      {displayName:'Access Token URL',name:'accessTokenUrl',type:'hidden',default:'https://sign.vikalabs.com/api/oauth/token'},
      {displayName:'Scope',name:'scope',type:'hidden',default:'agreements:read agreements:write agreements:send acceptances:read acceptances:write templates:read contracts:read contracts:write reports:read webhooks:read webhooks:write offline_access'},
      {displayName:'Auth URI Query Parameters',name:'authQueryParameters',type:'hidden',default:''},
      {displayName:'Authentication',name:'authentication',type:'hidden',default:'body'}
    ];
  }
}
module.exports={VikaSignOAuth2Api};
