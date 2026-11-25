import type { ICredentialType, INodeProperties, IAuthenticateGeneric, ICredentialTestRequest } from "n8n-workflow";
declare class VikaSignApi implements ICredentialType {
    icon: "file:../nodes/VikaSign/vikaSign.svg";
    name: string;
    displayName: string;
    documentationUrl: string;
    properties: INodeProperties[];
    authenticate: IAuthenticateGeneric;
    test: ICredentialTestRequest;
}
export { VikaSignApi };
