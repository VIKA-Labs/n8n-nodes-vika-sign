"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VikaSignApi = void 0;
class VikaSignApi {
    icon = 'file:../nodes/VikaSign/vikaSign.svg';
    name = "vikaSignApi";
    displayName = "VIKA Sign API";
    documentationUrl = "https://sign.vikasign.com/docs/api";
    properties = [
        { displayName: "Webhook Signing Secret", name: "webhookSigningSecret", type: "string", typeOptions: { password: true }, default: "", description: "Optional current signing secret for a coordinated rotation. Use a dedicated credential per trigger" },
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
    authenticate = {
        type: "generic",
        properties: {
            headers: { Authorization: "=Bearer {{$credentials.apiKey}}" },
        },
    };
    test = {
        request: {
            baseURL: "={{$credentials.baseUrl}}",
            url: "/api/v1/agreements?limit=1",
            method: "GET",
        },
    };
}
exports.VikaSignApi = VikaSignApi;
//# sourceMappingURL=VikaSignApi.credentials.js.map