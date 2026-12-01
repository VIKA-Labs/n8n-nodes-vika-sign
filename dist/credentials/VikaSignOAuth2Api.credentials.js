"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VikaSignOAuth2Api = void 0;
class VikaSignOAuth2Api {
    icon = 'file:../nodes/VikaSign/vikaSign.svg';
    name = "vikaSignOAuth2Api";
    displayName = "VIKA Sign OAuth2 API";
    extends = ["oAuth2Api"];
    documentationUrl = "https://sign.vikasign.com/docs/oauth";
    properties = [
        { displayName: "Webhook Signing Secret", name: "webhookSigningSecret", type: "string", typeOptions: { password: true }, default: "", description: "Optional current signing secret for a coordinated rotation. Use one credential per trigger and per VIKA user; do not share personal API keys across operators." },
        {
            displayName: "Grant Type",
            name: "grantType",
            type: "hidden",
            default: "pkce",
        },
        {
            displayName: "Authorization URL",
            name: "authUrl",
            type: "hidden",
            default: "https://sign.vikasign.com/api/oauth/authorize",
        },
        {
            displayName: "Access Token URL",
            name: "accessTokenUrl",
            type: "hidden",
            default: "https://sign.vikasign.com/api/oauth/token",
        },
        {
            displayName: "Scope",
            name: "scope",
            type: "string",
            description: "Space-separated permissions registered for this OAuth client. Use one OAuth credential per VIKA user for personal audit attribution. Include offline_access to allow token renewal.",
            default: "agreements:read agreements:write agreements:send acceptances:read acceptances:write templates:read batches:read batches:write contracts:read contracts:write reports:read webhooks:read webhooks:write offline_access",
        },
        {
            displayName: "Auth URI Query Parameters",
            name: "authQueryParameters",
            type: "hidden",
            default: "",
        },
        {
            displayName: "Authentication",
            name: "authentication",
            type: "hidden",
            default: "body",
        },
    ];
}
exports.VikaSignOAuth2Api = VikaSignOAuth2Api;
//# sourceMappingURL=VikaSignOAuth2Api.credentials.js.map