"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.VikaSignTrigger = void 0;
const n8n_workflow_1 = require("n8n-workflow");
const crypto = __importStar(require("node:crypto"));
const GenericFunctions_1 = require("./GenericFunctions");
const events = [
    "envelope.created",
    "envelope.sent",
    "envelope.opened",
    "envelope.declined",
    "envelope.expired",
    "envelope.completed",
    "participant.signed",
    "participant.declined",
    "document.finalized",
    "acceptance.sent",
    "acceptance.accepted",
    "acceptance.declined",
    "batch.completed",
    "batch.failed",
];
class VikaSignTrigger {
    methods = { loadOptions: { async getEvents() {
                const rows = (0, GenericFunctions_1.responseData)(await GenericFunctions_1.vikaApiRequest.call(this, 'GET', '/api/v1/webhook-events/catalog'));
                return rows.map(row => ({ name: row.type, value: row.type }));
            } } };
    description = {
        displayName: "VIKA Sign Trigger",
        name: "vikaSignTrigger",
        icon: { light: "file:vikaSign.svg", dark: "file:vikaSign.svg" },
        group: ["trigger"],
        version: 1,
        subtitle: '={{$parameter["resource"] || "Events"}}',
        description: "Starts a workflow from an authenticated VIKA Sign webhook",
        defaults: { name: "VIKA Sign Trigger" },
        inputs: [],
        outputs: [n8n_workflow_1.NodeConnectionTypes.Main],
        credentials: [
            {
                name: "vikaSignApi",
                required: true,
                displayOptions: { show: { authentication: ["apiKey"] } },
            },
            {
                name: "vikaSignOAuth2Api",
                required: true,
                displayOptions: { show: { authentication: ["oAuth2"] } },
            },
        ],
        webhooks: [
            {
                name: "default",
                httpMethod: "POST",
                responseMode: "onReceived",
                path: "webhook",
            },
        ],
        properties: [
            { displayName: 'Resource IDs', name: 'resourceIds', type: 'string', default: '', description: 'Comma-separated agreement IDs. Leave empty to receive all selected events in this tenant.' },
            { displayName: 'Workspace IDs', name: 'workspaceIds', type: 'string', default: '', description: 'Comma-separated workspace IDs' },
            {
                displayName: "Authentication",
                name: "authentication",
                type: "options",
                options: [
                    { name: "API Key", value: "apiKey" },
                    { name: "OAuth2", value: "oAuth2" },
                ],
                default: "apiKey",
            },
            {
                displayName: "Event Names or IDs",
                description: 'Choose from the list, or specify IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
                name: "events",
                type: "multiOptions",
                options: events.map((value) => ({ name: value, value })),
                typeOptions: { loadOptionsMethod: "getEvents" },
                default: ["envelope.completed"],
                required: true,
            },
        ],
    };
    webhookMethods = {
        default: {
            checkExists: async function () {
                const staticData = this.getWorkflowStaticData("node");
                if (!staticData.webhookId)
                    return false;
                try {
                    const hook = (0, GenericFunctions_1.responseData)(await GenericFunctions_1.vikaApiRequest.call(this, 'GET', `/api/v1/webhooks/${encodeURIComponent(String(staticData.webhookId))}`));
                    return hook.status === 'active' && hook.url === this.getNodeWebhookUrl('default');
                }
                catch (error) {
                    if (String(error.httpCode || error.statusCode) === '404')
                        return false;
                    throw new n8n_workflow_1.NodeOperationError(this.getNode(), error);
                }
            },
            create: async function () {
                const staticData = this.getWorkflowStaticData("node"), url = this.getNodeWebhookUrl("default"), result = (0, GenericFunctions_1.responseData)(await GenericFunctions_1.vikaApiRequest.call(this, "POST", "/api/v1/webhooks", {
                    name: `n8n · ${this.getWorkflow().name}`,
                    url,
                    events: this.getNodeParameter("events"),
                    filters: {
                        resourceIds: String(this.getNodeParameter('resourceIds', '')).split(',').map(v => v.trim()).filter(Boolean),
                        workspaceIds: String(this.getNodeParameter('workspaceIds', '')).split(',').map(v => v.trim()).filter(Boolean),
                    },
                    payloadMode: "full",
                    status: "active",
                    retentionDays: 30,
                    maxAttempts: 8,
                }));
                if (!result || result.status !== "active")
                    throw new n8n_workflow_1.NodeOperationError(this.getNode(), String((result && result.verificationError) ||
                        "VIKA Sign could not verify the n8n webhook URL."));
                staticData.webhookId = result.id;
                staticData.webhookSecret = result.secret;
                return true;
            },
            delete: async function () {
                const staticData = this.getWorkflowStaticData("node");
                if (!staticData.webhookId)
                    return true;
                try {
                    await GenericFunctions_1.vikaApiRequest.call(this, "DELETE", `/api/v1/webhooks/${encodeURIComponent(String(staticData.webhookId))}`);
                }
                catch (error) {
                    if (String(error.httpCode) !== '404')
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), error);
                }
                delete staticData.webhookId;
                delete staticData.webhookSecret;
                return true;
            },
        },
    };
    async webhook() {
        const req = this.getRequestObject(), body = this.getBodyData();
        if (String(req.headers["x-vikasign-intent"] || "") === "endpoint_verification")
            return { webhookResponse: { challenge: body.challenge } };
        const authentication = this.getNodeParameter('authentication', 'apiKey');
        const credentials = await this.getCredentials(authentication === 'oAuth2' ? 'vikaSignOAuth2Api' : 'vikaSignApi');
        const staticData = this.getWorkflowStaticData("node"), secret = String(credentials.webhookSigningSecret || staticData.webhookSecret || ""), timestamp = String(req.headers["x-vikasign-timestamp"] || ""), signatures = String(req.headers["x-vikasign-signatures"] ||
            req.headers["x-vikasign-signature"] ||
            "");
        if (!secret || !timestamp || !signatures)
            throw new n8n_workflow_1.NodeOperationError(this.getNode(), "Missing VIKA Sign webhook signature.");
        const issued = Number(timestamp);
        if (!/^\d{10}$/.test(timestamp) ||
            Math.abs(Date.now() / 1000 - issued) > 300)
            throw new n8n_workflow_1.NodeOperationError(this.getNode(), "VIKA Sign webhook timestamp is outside the allowed five-minute window.");
        if (!Buffer.isBuffer(req.rawBody))
            throw new n8n_workflow_1.NodeOperationError(this.getNode(), "VIKA Sign webhook raw body is required for signature verification.");
        const expected = crypto
            .createHmac("sha256", secret)
            .update(`${timestamp}.${req.rawBody.toString("utf8")}`)
            .digest("hex"), valid = signatures
            .split(",")
            .map((x) => x.trim().split("=")[1])
            .filter((value) => /^[a-f0-9]{64}$/i.test(value))
            .some((value) => crypto.timingSafeEqual(Buffer.from(value.toLowerCase(), "hex"), Buffer.from(expected, "hex")));
        if (!valid)
            throw new n8n_workflow_1.NodeOperationError(this.getNode(), "Invalid VIKA Sign webhook signature.");
        const eventId = String(req.headers["x-vikasign-event-id"] || body?.id || "");
        if (!eventId)
            throw new n8n_workflow_1.NodeOperationError(this.getNode(), "Missing VIKA Sign webhook event ID.");
        const seen = (staticData.seenEvents || {});
        const cutoff = Date.now() - 86400000;
        for (const [id, time] of Object.entries(seen))
            if (time < cutoff)
                delete seen[id];
        if (seen[eventId])
            return { workflowData: [] };
        seen[eventId] = Date.now();
        if (Object.keys(seen).length > 1000) {
            const oldest = Object.entries(seen)
                .sort((a, b) => a[1] - b[1])
                .slice(0, Object.keys(seen).length - 1000);
            for (const [id] of oldest)
                delete seen[id];
        }
        staticData.seenEvents = seen;
        return { workflowData: [this.helpers.returnJsonArray([body])] };
    }
}
exports.VikaSignTrigger = VikaSignTrigger;
//# sourceMappingURL=VikaSignTrigger.node.js.map