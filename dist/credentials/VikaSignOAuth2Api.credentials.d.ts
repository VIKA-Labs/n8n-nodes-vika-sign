import type { ICredentialType, INodeProperties } from "n8n-workflow";
declare class VikaSignOAuth2Api implements ICredentialType {
    icon: "file:../nodes/VikaSign/vikaSign.svg";
    name: string;
    displayName: string;
    extends: string[];
    documentationUrl: string;
    properties: INodeProperties[];
}
export { VikaSignOAuth2Api };
