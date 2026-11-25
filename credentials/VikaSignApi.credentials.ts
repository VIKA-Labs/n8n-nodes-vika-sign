import type { ICredentialType, INodeProperties, IAuthenticateGeneric, ICredentialTestRequest } from "n8n-workflow";
class VikaSignApi implements ICredentialType {
icon = 'file:../nodes/VikaSign/vikaSign.svg' as const;
  
  
  
  
  
  

  name = "vikaSignApi";
displayName = "VIKA Sign API";
documentationUrl = "https://sign.vikasign.com/docs/api";
properties: INodeProperties[] = [
{displayName:"Webhook Signing Secret",name:"webhookSigningSecret",type:"string",typeOptions:{password:true},default:"",description:"Optional current signing secret for a coordinated rotation. Use a dedicated credential per trigger"},
      {
        displayName: "API Key",
        name: "apiKey",
        type: "string",
        typeOptions: { password: true },
        default: "",
        required: true,
      },
      {
        displayName: "Base URL",
        name: "baseUrl",
        type: "string",
        default: "https://sign.vikasign.com",
        required: true,
      },
    ];
authenticate: IAuthenticateGeneric = {
      type: "generic",
      properties: {
        headers: { Authorization: "=Bearer {{$credentials.apiKey}}" },
      },
    };
test: ICredentialTestRequest = {
      request: {
        baseURL: "={{$credentials.baseUrl}}",
        url: "/api/v1/agreements?limit=1",
        method: "GET",
      },
    };
}
export { VikaSignApi };
