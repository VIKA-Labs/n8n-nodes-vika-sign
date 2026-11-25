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
exports.VikaSign = void 0;
const AgreementViews_1 = require("./AgreementViews");
const n8n_workflow_1 = require("n8n-workflow");
const crypto = __importStar(require("node:crypto"));
const GenericFunctions_1 = require("./GenericFunctions");
const Operations_1 = require("./Operations");
class VikaSign {
    description = {
        displayName: "VIKA Sign",
        name: "vikaSign",
        icon: { light: "file:vikaSign.svg", dark: "file:vikaSign.svg" },
        group: ["transform"],
        version: 1,
        usableAsTool: undefined,
        subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
        description: "Create, send and inspect VIKA Sign agreements",
        defaults: { name: "VIKA Sign" },
        inputs: [n8n_workflow_1.NodeConnectionTypes.Main],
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
        properties: [
            {
                displayName: "Authentication",
                name: "authentication",
                type: "options",
                options: [{ name: "API Key", value: "apiKey" },
                    { name: "OAuth2", value: "oAuth2" }],
                default: "apiKey",
            },
            {
                displayName: "Resource",
                name: "resource",
                type: "options",
                noDataExpression: true,
                options: [{ name: "Acceptance", value: "acceptance" },
                    { name: "Agreement", value: "agreement" },
                    { name: "Batch", value: "batch" },
                    { name: "Contract", value: "contract" },
                    { name: "Evidence", value: "evidence" },
                    { name: "Report", value: "report" },
                    { name: "Template", value: "template" },
                    { name: "Webhook Delivery", value: "webhookDelivery" }],
                default: "agreement",
            },
            {
                displayName: "Operation",
                name: "operation",
                type: "options",
                noDataExpression: true,
                displayOptions: { show: { resource: ["agreement"] } },
                options: [{
                        name: "Add Participant",
                        value: "addParticipant",
                        action: "Add a participant",
                    },
                    { name: "Cancel", value: "cancel", action: "Cancel an agreement" },
                    {
                        name: "Create Draft",
                        value: "create",
                        action: "Create an agreement draft",
                    },
                    {
                        name: "Extend Deadline",
                        value: "extendDeadline",
                        action: "Extend an agreement deadline",
                    },
                    { name: "Get", value: "get", action: "Get an agreement" },
                    { name: "List", value: "list", action: "List agreements" },
                    {
                        name: "List Participants",
                        value: "listParticipants",
                        action: "List agreement participants",
                    },
                    {
                        name: "Remove Participant",
                        value: "removeParticipant",
                        action: "Remove a participant",
                    },
                    {
                        name: "Resend Invitation",
                        value: "resend",
                        action: "Resend a signing invitation",
                    },
                    { name: "Send", value: "send", action: "Send an agreement" },
                    {
                        name: "Set Fields",
                        value: "setFields",
                        action: "Set document fields",
                    },
                    {
                        name: "Set Participant Authentication",
                        value: "setAuthentication",
                        action: "Set participant authentication",
                    },
                    {
                        name: "Update Draft",
                        value: "update",
                        action: "Update an agreement draft",
                    },
                    {
                        name: "Update Participant",
                        value: "updateParticipant",
                        action: "Update a participant",
                    },
                    { name: "Void", value: "void", action: "Void an agreement" }],
                default: "list",
            },
            {
                displayName: "Operation",
                name: "operation",
                type: "options",
                noDataExpression: true,
                displayOptions: { show: { resource: ["template"] } },
                options: [{
                        name: "Apply",
                        value: "apply",
                        action: "Create an agreement from a template",
                    },
                    { name: "Get", value: "get", action: "Get a template" },
                    { name: "List", value: "list", action: "List templates" },
                    { name: "Preview", value: "preview", action: "Preview a template" }],
                default: "list",
            },
            {
                displayName: "Operation",
                name: "operation",
                type: "options",
                noDataExpression: true,
                displayOptions: { show: { resource: ["contract"] } },
                options: [{ name: "Create", value: "create", action: "Create a contract" },
                    { name: "Get", value: "get", action: "Get a contract" },
                    { name: "List", value: "list", action: "List contracts" }],
                default: "list",
            },
            {
                displayName: "Operation",
                name: "operation",
                type: "options",
                noDataExpression: true,
                displayOptions: { show: { resource: ["acceptance"] } },
                options: [{
                        name: "Add Recipient",
                        value: "addRecipient",
                        action: "Add an acceptance recipient",
                    },
                    {
                        name: "Create Draft",
                        value: "create",
                        action: "Create an acceptance request",
                    },
                    {
                        name: "Delivery Status",
                        value: "deliveryStatus",
                        action: "Get acceptance delivery status",
                    },
                    { name: "Get", value: "get", action: "Get an acceptance request" },
                    { name: "List", value: "list", action: "List acceptance requests" },
                    {
                        name: "Send",
                        value: "send",
                        action: "Send an acceptance request",
                    }],
                default: "list",
            },
            {
                displayName: "Operation",
                name: "operation",
                type: "options",
                noDataExpression: true,
                displayOptions: { show: { resource: ["batch"] } },
                options: [{ name: "Cancel", value: "cancel", action: "Cancel a batch" },
                    { name: "Create", value: "create", action: "Create a batch" },
                    { name: "Get", value: "get", action: "Get a batch" },
                    { name: "List", value: "list", action: "List batches" },
                    {
                        name: "Retry Failed Items",
                        value: "retry",
                        action: "Retry failed batch items",
                    }],
                default: "list",
            },
            {
                displayName: "Operation",
                name: "operation",
                type: "options",
                noDataExpression: true,
                displayOptions: { show: { resource: ["evidence"] } },
                options: [{
                        name: "Get Evidence Package",
                        value: "get",
                        action: "Get evidence package",
                    },
                    {
                        name: "Get Final PDF",
                        value: "finalPdf",
                        action: "Get final signed PDF",
                    }],
                default: "get",
            },
            {
                displayName: "Operation",
                name: "operation",
                type: "options",
                noDataExpression: true,
                displayOptions: { show: { resource: ["webhookDelivery"] } },
                options: [{ name: "Get", value: "get", action: "Get a webhook delivery" },
                    { name: "List", value: "list", action: "List webhook deliveries" },
                    {
                        name: "Replay",
                        value: "replay",
                        action: "Replay a webhook delivery",
                    }],
                default: "list",
            },
            {
                displayName: "Operation",
                name: "operation",
                type: "options",
                noDataExpression: true,
                displayOptions: { show: { resource: ["report"] } },
                options: [{
                        name: "Executive Summary",
                        value: "summary",
                        action: "Get executive summary",
                    }],
                default: "summary",
            },
            {
                displayName: "Agreement ID",
                name: "agreementId",
                type: "string",
                default: "",
                required: true,
                displayOptions: {
                    show: {
                        resource: ["agreement"],
                        operation: [
                            "get",
                            "update",
                            "listParticipants",
                            "addParticipant",
                            "updateParticipant",
                            "removeParticipant",
                            "setAuthentication",
                            "setFields",
                            "send",
                            "resend",
                            "extendDeadline",
                            "cancel",
                            "void",
                        ],
                    },
                },
            },
            {
                displayName: "Participant ID",
                name: "participantId",
                type: "string",
                default: "",
                required: true,
                displayOptions: {
                    show: {
                        resource: ["agreement"],
                        operation: [
                            "updateParticipant",
                            "removeParticipant",
                            "setAuthentication",
                            "resend",
                        ],
                    },
                },
            },
            {
                displayName: "Update JSON",
                name: "updateJson",
                type: "json",
                default: "{}",
                required: true,
                description: "Fields to update. A reason is required when correcting a sent agreement.",
                displayOptions: {
                    show: {
                        resource: ["agreement"],
                        operation: ["update", "updateParticipant"],
                    },
                },
            },
            {
                displayName: "Fields JSON",
                name: "fieldsJson",
                type: "json",
                default: "[]",
                required: true,
                description: "Array of document field definitions",
                displayOptions: {
                    show: { resource: ["agreement"], operation: ["setFields"] },
                },
            },
            {
                displayName: "Required Authentication Methods JSON",
                name: "authMethodsJson",
                type: "json",
                default: "[]",
                required: true,
                displayOptions: {
                    show: { resource: ["agreement"], operation: ["setAuthentication"] },
                },
            },
            {
                displayName: "Reason",
                name: "reason",
                type: "string",
                default: "",
                required: true,
                displayOptions: {
                    show: {
                        resource: ["agreement"],
                        operation: ["cancel", "void", "extendDeadline"],
                    },
                },
            },
            {
                displayName: "New Deadline",
                name: "expiresAt",
                type: "dateTime",
                default: "",
                required: true,
                displayOptions: {
                    show: { resource: ["agreement"], operation: ["extendDeadline"] },
                },
            },
            {
                displayName: "Invitation Channel",
                name: "invitationChannel",
                type: "options",
                options: [{ name: "Email", value: "email" },
                    { name: "SMS", value: "sms" },
                    { name: "WhatsApp", value: "whatsapp" }],
                default: "email",
                displayOptions: {
                    show: { resource: ["agreement"], operation: ["resend"] },
                },
            },
            {
                displayName: "Template ID",
                name: "templateId",
                type: "string",
                default: "",
                required: true,
                displayOptions: {
                    show: {
                        resource: ["template"],
                        operation: ["get", "preview", "apply"],
                    },
                },
            },
            {
                displayName: "Template Input Mode",
                name: "templateInputMode",
                type: "options",
                options: [{ name: "Fields", value: "fields" },
                    { name: "JSON", value: "json" }],
                default: "fields",
                displayOptions: {
                    show: { resource: ["template"], operation: ["preview", "apply"] },
                },
            },
            {
                displayName: "Agreement Name",
                name: "templateAgreementName",
                type: "string",
                default: "",
                displayOptions: {
                    show: {
                        resource: ["template"],
                        operation: ["preview", "apply"],
                        templateInputMode: ["fields"],
                    },
                },
            },
            {
                displayName: "Merge Values",
                name: "templateValues",
                type: "fixedCollection",
                default: { values: [] },
                typeOptions: { multipleValues: true },
                options: [{
                        name: "values",
                        displayName: "Value",
                        values: [
                            {
                                displayName: "Key",
                                name: "key",
                                type: "string",
                                default: "",
                                required: true,
                            },
                            {
                                displayName: "Value",
                                name: "value",
                                type: "string",
                                default: "",
                            },
                        ],
                    }],
                displayOptions: {
                    show: {
                        resource: ["template"],
                        operation: ["preview", "apply"],
                        templateInputMode: ["fields"],
                    },
                },
            },
            {
                displayName: "Role Bindings",
                name: "templateRoles",
                type: "fixedCollection",
                default: { roles: [] },
                typeOptions: { multipleValues: true },
                options: [{
                        name: "roles",
                        displayName: "Role",
                        values: [
                            {
                                displayName: "Role Key",
                                name: "key",
                                type: "string",
                                default: "",
                                required: true,
                            },
                            {
                                displayName: "Name",
                                name: "name",
                                type: "string",
                                default: "",
                                required: true,
                            },
                            {
                                displayName: "Email",
                                name: "email",
                                type: "string",
                                placeholder: "name@email.com",
                                default: "",
                                required: true,
                            },
                        ],
                    }],
                displayOptions: {
                    show: {
                        resource: ["template"],
                        operation: ["preview", "apply"],
                        templateInputMode: ["fields"],
                    },
                },
            },
            {
                displayName: "Template Input JSON",
                name: "templateInputJson",
                type: "json",
                default: "{}",
                required: true,
                displayOptions: {
                    show: {
                        resource: ["template"],
                        operation: ["preview", "apply"],
                        templateInputMode: ["json"],
                    },
                },
            },
            {
                displayName: "Contract ID",
                name: "contractId",
                type: "string",
                default: "",
                required: true,
                displayOptions: {
                    show: { resource: ["contract"], operation: ["get"] },
                },
            },
            {
                displayName: "Contract JSON",
                name: "contractJson",
                type: "string",
                typeOptions: { rows: 6 },
                default: "{}",
                required: true,
                displayOptions: {
                    show: { resource: ["contract"], operation: ["create"] },
                },
            },
            {
                displayName: "Acceptance ID",
                name: "acceptanceId",
                type: "string",
                default: "",
                required: true,
                displayOptions: {
                    show: {
                        resource: ["acceptance"],
                        operation: ["get", "deliveryStatus", "addRecipient", "send"],
                    },
                },
            },
            {
                displayName: "Acceptance Recipient ID",
                name: "acceptanceRecipientId",
                type: "string",
                default: "",
                displayOptions: {
                    show: { resource: ["acceptance"], operation: ["deliveryStatus"] },
                },
            },
            {
                displayName: "Batch ID",
                name: "batchId",
                type: "string",
                default: "",
                required: true,
                displayOptions: {
                    show: {
                        resource: ["batch"],
                        operation: ["get", "cancel", "retry"],
                    },
                },
            },
            {
                displayName: "Failed Item IDs JSON",
                name: "batchItemIdsJson",
                type: "string",
                default: "[]",
                displayOptions: {
                    show: { resource: ["batch"], operation: ["retry"] },
                },
            },
            {
                displayName: "Maximum Attempts",
                name: "maxAttempts",
                type: "number",
                default: 5,
                displayOptions: {
                    show: { resource: ["batch"], operation: ["retry"] },
                },
            },
            {
                displayName: "Evidence Agreement ID",
                name: "evidenceAgreementId",
                type: "string",
                default: "",
                required: true,
                displayOptions: { show: { resource: ["evidence"] } },
            },
            {
                displayName: "Webhook Delivery ID",
                name: "deliveryId",
                type: "string",
                default: "",
                required: true,
                displayOptions: {
                    show: {
                        resource: ["webhookDelivery"],
                        operation: ["get", "replay"],
                    },
                },
            },
            {
                displayName: "Webhook ID",
                name: "webhookId",
                type: "string",
                default: "",
                displayOptions: {
                    show: { resource: ["webhookDelivery"], operation: ["list"] },
                },
            },
            {
                displayName: "Event Type",
                name: "eventType",
                type: "string",
                default: "",
                displayOptions: {
                    show: { resource: ["webhookDelivery"], operation: ["list"] },
                },
            },
            {
                displayName: "Delivery Status",
                name: "deliveryStatusFilter",
                type: "string",
                default: "",
                displayOptions: {
                    show: { resource: ["webhookDelivery"], operation: ["list"] },
                },
            },
            {
                displayName: "Name",
                name: "name",
                type: "string",
                default: "",
                required: true,
                displayOptions: {
                    show: { resource: ["agreement"], operation: ["create"] },
                },
            },
            {
                displayName: "Name",
                name: "acceptanceName",
                type: "string",
                default: "",
                required: true,
                displayOptions: {
                    show: { resource: ["acceptance"], operation: ["create"] },
                },
            },
            {
                displayName: "Acceptance Content",
                name: "acceptanceContent",
                type: "string",
                typeOptions: { rows: 4 },
                default: "",
                required: true,
                displayOptions: {
                    show: { resource: ["acceptance"], operation: ["create"] },
                },
            },
            {
                displayName: "Recipient Name",
                name: "recipientName",
                type: "string",
                default: "",
                required: true,
                displayOptions: {
                    show: { resource: ["acceptance"], operation: ["addRecipient"] },
                },
            },
            {
                displayName: "Recipient Email",
                name: "recipientEmail",
                type: "string",
                default: "",
                required: true,
                displayOptions: {
                    show: { resource: ["acceptance"], operation: ["addRecipient"] },
                },
            },
            {
                displayName: "Batch Name",
                name: "batchName",
                type: "string",
                default: "",
                required: true,
                displayOptions: {
                    show: { resource: ["batch"], operation: ["create"] },
                },
            },
            {
                displayName: "Batch Template ID",
                name: "batchTemplateId",
                type: "string",
                default: "",
                required: true,
                displayOptions: {
                    show: { resource: ["batch"], operation: ["create"] },
                },
            },
            {
                displayName: "Batch Items JSON",
                name: "batchItemsJson",
                type: "json",
                default: "[]",
                required: true,
                displayOptions: {
                    show: {
                        resource: ["batch"],
                        operation: ["create"],
                        batchItemsSource: ["json"],
                    },
                },
            },
            {
                displayName: "Batch Items Source",
                name: "batchItemsSource",
                type: "options",
                options: [{ name: "Input Items", value: "input" },
                    { name: "JSON", value: "json" }],
                default: "input",
                displayOptions: {
                    show: { resource: ["batch"], operation: ["create"] },
                },
            },
            {
                displayName: "Reject Entire Batch on Invalid Row",
                name: "batchRejectInvalid",
                type: "boolean",
                default: true,
                displayOptions: {
                    show: { resource: ["batch"], operation: ["create"] },
                },
            },
            {
                displayName: "Send Batch",
                name: "batchSend",
                type: "boolean",
                default: false,
                displayOptions: {
                    show: { resource: ["batch"], operation: ["create"] },
                },
            },
            {
                displayName: "Input Binary Field",
                name: "binaryPropertyName",
                type: "string",
                default: "data",
                required: true,
                displayOptions: {
                    show: { resource: ["agreement"], operation: ["create"] },
                },
            },
            {
                displayName: "Signing Order",
                name: "signingMode",
                type: "options",
                options: [{ name: "Parallel", value: "parallel" },
                    { name: "Sequential", value: "sequential" }],
                default: "parallel",
                displayOptions: {
                    show: { resource: ["agreement"], operation: ["create"] },
                },
            },
            {
                displayName: "Participant Name",
                name: "participantName",
                type: "string",
                default: "",
                required: true,
                displayOptions: {
                    show: { resource: ["agreement"], operation: ["addParticipant"] },
                },
            },
            {
                displayName: "Participant Email",
                name: "participantEmail",
                type: "string",
                default: "",
                required: true,
                displayOptions: {
                    show: { resource: ["agreement"], operation: ["addParticipant"] },
                },
            },
            {
                displayName: "Participant Phone",
                name: "participantPhone",
                type: "string",
                default: "",
                description: "Phone number for SMS or WhatsApp delivery",
                displayOptions: {
                    show: { resource: ["agreement"], operation: ["addParticipant"] },
                },
            },
            {
                displayName: "Participant CPF",
                name: "participantCpf",
                type: "string",
                default: "",
                description: "Brazilian CPF when required by the signing policy",
                displayOptions: {
                    show: { resource: ["agreement"], operation: ["addParticipant"] },
                },
            },
            {
                displayName: "Signing Order",
                name: "participantOrder",
                type: "number",
                default: 0,
                description: "Zero uses the next available position",
                displayOptions: {
                    show: { resource: ["agreement"], operation: ["addParticipant"] },
                },
            },
            {
                displayName: "Role",
                name: "participantRole",
                type: "options",
                options: [{ name: "Approver", value: "approver" },
                    { name: "Observer", value: "observer" },
                    { name: "Signer", value: "signer" },
                    { name: "Witness", value: "witness" }],
                default: "signer",
                displayOptions: {
                    show: { resource: ["agreement"], operation: ["addParticipant"] },
                },
            },
            {
                displayName: "Channels",
                name: "channels",
                type: "multiOptions",
                options: [{ name: "Email", value: "email" },
                    { name: "SMS", value: "sms" },
                    { name: "WhatsApp", value: "whatsapp" }],
                default: ["email"],
                displayOptions: {
                    show: { resource: ["agreement"], operation: ["send"] },
                },
            },
            {
                displayName: "Idempotency Key",
                name: "idempotencyKey",
                type: "string",
                default: "",
                required: true,
                description: "Reuse the same key when retrying the same write",
                displayOptions: {
                    show: {
                        operation: [
                            "create",
                            "apply",
                            "addParticipant",
                            "addRecipient",
                            "send",
                            "cancel",
                            "void",
                            "resend",
                            "extendDeadline",
                            "retry",
                            "replay",
                        ],
                    },
                },
            },
            {
                displayName: "Query",
                name: "query",
                type: "string",
                default: "",
                displayOptions: { show: { operation: ["list"] } },
            },
            {
                displayName: "Fetch All",
                name: "fetchAll",
                type: "boolean",
                default: false,
                description: "Whether to fetch up to 100 pages of results",
                displayOptions: { show: { operation: ["list"] } },
            },
            {
                displayName: "Page Size",
                name: "pageSize",
                type: "number",
                default: 50,
                typeOptions: { minValue: 1, maxValue: 100 },
                displayOptions: { show: { operation: ["list"] } },
            },
            {
                displayName: "Offset",
                name: "offset",
                type: "number",
                default: 0,
                typeOptions: { minValue: 0 },
                displayOptions: { show: { operation: ["list"] } },
            },
        ],
    };
    methods = { loadOptions: Operations_1.loadOptions };
    constructor() { (0, Operations_1.extendDescription)(this.description); }
    async execute() {
        const items = this.getInputData(), output = [];
        for (let i = 0; i < items.length; i++) {
            try {
                const resource = (0, GenericFunctions_1.parameter)(this, "resource", i), operation = (0, GenericFunctions_1.parameter)(this, "operation", i);
                let result;
                result = await Operations_1.executeExtra.call(this, resource, operation, i);
                if (resource === "agreement" && operation === "list") {
                    const filters = (0, GenericFunctions_1.parameter)(this, 'agreementFilters', i, {}), hasFilters = (0, AgreementViews_1.validateAgreementFilters)(filters);
                    result = await GenericFunctions_1.vikaApiList.call(this, "/api/v1/agreements", {
                        q: (0, GenericFunctions_1.parameter)(this, "query", i, ""),
                        externalId: (0, GenericFunctions_1.parameter)(this, "externalId", i, ""),
                        status: (0, GenericFunctions_1.parameter)(this, "statusFilter", i, ""),
                        templateId: (0, GenericFunctions_1.parameter)(this, "sourceTemplateId", i, ""),
                        limit: (0, GenericFunctions_1.parameter)(this, "pageSize", i, 50),
                        offset: (0, GenericFunctions_1.parameter)(this, "offset", i, 0),
                    }, hasFilters || (0, GenericFunctions_1.parameter)(this, "fetchAll", i, false));
                    if (hasFilters)
                        result = (0, AgreementViews_1.filterAgreements)(result, filters);
                }
                if (resource === "agreement" && operation === "get")
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "GET", `/api/v1/agreements/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "agreementId", i))}`);
                if (resource === "agreement" && operation === "update")
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "PATCH", `/api/v1/agreements/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "agreementId", i))}`, JSON.parse((0, GenericFunctions_1.parameter)(this, "updateJson", i)));
                if (resource === "agreement" && operation === "listParticipants")
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "GET", `/api/v1/agreements/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "agreementId", i))}/signers`);
                if (resource === "agreement" && operation === "create") {
                    const buffer = await Operations_1.pdfBytes.call(this, i), key = (0, GenericFunctions_1.idempotency)((0, GenericFunctions_1.parameter)(this, "idempotencyKey", i));
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "POST", "/api/v1/agreements", {
                        name: (0, GenericFunctions_1.parameter)(this, "name", i),
                        fileBase64: buffer.toString("base64"),
                        signingMode: (0, GenericFunctions_1.parameter)(this, "signingMode", i),
                        externalId: (0, GenericFunctions_1.parameter)(this, "externalId", i, "") || undefined,
                    }, undefined, { "Idempotency-Key": key });
                }
                if (resource === "agreement" && operation === "addParticipant") {
                    const id = (0, GenericFunctions_1.parameter)(this, "agreementId", i), key = (0, GenericFunctions_1.idempotency)((0, GenericFunctions_1.parameter)(this, "idempotencyKey", i)), phone = (0, GenericFunctions_1.parameter)(this, "participantPhone", i, ""), cpf = (0, GenericFunctions_1.parameter)(this, "participantCpf", i, ""), order = (0, GenericFunctions_1.parameter)(this, "participantOrder", i, 0);
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "POST", `/api/v1/agreements/${encodeURIComponent(id)}/signers`, {
                        name: (0, GenericFunctions_1.parameter)(this, "participantName", i),
                        email: (0, GenericFunctions_1.parameter)(this, "participantEmail", i),
                        role: (0, GenericFunctions_1.parameter)(this, "participantRole", i),
                        ...(phone ? { phone } : {}),
                        ...(cpf ? { cpf } : {}),
                        ...(order > 0 ? { order } : {}),
                    }, undefined, { "Idempotency-Key": key });
                }
                if (resource === "agreement" &&
                    [
                        "updateParticipant",
                        "removeParticipant",
                        "setAuthentication",
                        "resend",
                    ].includes(operation)) {
                    const path = `/api/v1/agreements/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "agreementId", i))}/signers/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "participantId", i))}`;
                    if (operation === "updateParticipant")
                        result = await GenericFunctions_1.vikaApiRequest.call(this, "PATCH", path, JSON.parse((0, GenericFunctions_1.parameter)(this, "updateJson", i)));
                    if (operation === "removeParticipant")
                        result = await GenericFunctions_1.vikaApiRequest.call(this, "DELETE", path);
                    if (operation === "setAuthentication")
                        result = await GenericFunctions_1.vikaApiRequest.call(this, "PUT", `${path}/authentication`, {
                            requiredAuthMethods: JSON.parse((0, GenericFunctions_1.parameter)(this, "authMethodsJson", i)),
                        });
                    if (operation === "resend")
                        result = await GenericFunctions_1.vikaApiRequest.call(this, "POST", `${path}/send`, { channel: (0, GenericFunctions_1.parameter)(this, "invitationChannel", i), purpose: (0, GenericFunctions_1.parameter)(this, "invitationPurpose", i, "invitation") }, undefined, {
                            "Idempotency-Key": (0, GenericFunctions_1.idempotency)((0, GenericFunctions_1.parameter)(this, "idempotencyKey", i)),
                        });
                }
                if (resource === "agreement" && operation === "setFields")
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "PUT", `/api/v1/agreements/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "agreementId", i))}/fields`, {
                        fields: (0, GenericFunctions_1.parameter)(this, "fieldsInput", i, "json") === "visual"
                            ? (0, GenericFunctions_1.visualFields)((0, GenericFunctions_1.parameter)(this, "visualFields", i, { fields: [] }))
                            : JSON.parse((0, GenericFunctions_1.parameter)(this, "fieldsJson", i)),
                    });
                if (resource === "agreement" && operation === "send") {
                    const id = (0, GenericFunctions_1.parameter)(this, "agreementId", i), key = (0, GenericFunctions_1.idempotency)((0, GenericFunctions_1.parameter)(this, "idempotencyKey", i));
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "POST", `/api/v1/agreements/${encodeURIComponent(id)}/send`, { channels: (0, GenericFunctions_1.parameter)(this, "channels", i) }, undefined, { "Idempotency-Key": key });
                }
                if (resource === "agreement" &&
                    ["cancel", "void", "extendDeadline"].includes(operation)) {
                    const reason = String((0, GenericFunctions_1.parameter)(this, "reason", i)).trim();
                    if (reason.length < 3)
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), "Reason must contain at least three characters.");
                    const body = operation === "extendDeadline"
                        ? { reason, expiresAt: (0, GenericFunctions_1.parameter)(this, "expiresAt", i) }
                        : { reason };
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "POST", `/api/v1/agreements/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "agreementId", i))}/${operation === "extendDeadline" ? "extend-deadline" : operation}`, body, undefined, {
                        "Idempotency-Key": (0, GenericFunctions_1.idempotency)((0, GenericFunctions_1.parameter)(this, "idempotencyKey", i)),
                    });
                }
                if (resource === "template" && operation === "list")
                    result = await GenericFunctions_1.vikaApiList.call(this, "/api/v1/templates", {
                        limit: (0, GenericFunctions_1.parameter)(this, "pageSize", i, 50),
                        offset: (0, GenericFunctions_1.parameter)(this, "offset", i, 0),
                    }, (0, GenericFunctions_1.parameter)(this, "fetchAll", i, false));
                if (resource === "template" && operation === "get")
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "GET", `/api/v1/templates/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "templateId", i))}`);
                if (resource === "template" &&
                    ["preview", "apply"].includes(operation)) {
                    let input;
                    try {
                        input = (0, GenericFunctions_1.templateInput)({
                            mode: (0, GenericFunctions_1.parameter)(this, "templateInputMode", i, "fields"),
                            json: (0, GenericFunctions_1.parameter)(this, "templateInputJson", i, "{}"),
                            name: (0, GenericFunctions_1.parameter)(this, "templateAgreementName", i, ""),
                            values: (0, GenericFunctions_1.parameter)(this, "templateValues", i, { values: [] }).values,
                            roles: (0, GenericFunctions_1.parameter)(this, "templateRoles", i, { roles: [] }).roles,
                        });
                    }
                    catch (error) {
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Template input: ${error.message}`);
                    }
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "POST", `/api/v1/templates/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "templateId", i))}/${operation}`, input, undefined, operation === "apply"
                        ? {
                            "Idempotency-Key": (0, GenericFunctions_1.idempotency)((0, GenericFunctions_1.parameter)(this, "idempotencyKey", i)),
                        }
                        : undefined);
                }
                if (resource === "contract" && operation === "list")
                    result = await GenericFunctions_1.vikaApiList.call(this, "/api/v1/contracts", {
                        q: (0, GenericFunctions_1.parameter)(this, "query", i, ""),
                        limit: (0, GenericFunctions_1.parameter)(this, "pageSize", i, 50),
                        offset: (0, GenericFunctions_1.parameter)(this, "offset", i, 0),
                    }, (0, GenericFunctions_1.parameter)(this, "fetchAll", i, false));
                if (resource === "contract" && operation === "get")
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "GET", `/api/v1/contracts/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "contractId", i))}`);
                if (resource === "contract" && operation === "create") {
                    let input;
                    try {
                        input = JSON.parse((0, GenericFunctions_1.parameter)(this, "contractJson", i));
                    }
                    catch {
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), "Contract JSON must be valid JSON.");
                    }
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "POST", "/api/v1/contracts", input, undefined, {
                        "Idempotency-Key": (0, GenericFunctions_1.idempotency)((0, GenericFunctions_1.parameter)(this, "idempotencyKey", i)),
                    });
                }
                if (resource === "acceptance" && operation === "list")
                    result = await GenericFunctions_1.vikaApiList.call(this, "/api/v1/acceptances", {
                        q: (0, GenericFunctions_1.parameter)(this, "query", i, ""),
                        limit: (0, GenericFunctions_1.parameter)(this, "pageSize", i, 50),
                        offset: (0, GenericFunctions_1.parameter)(this, "offset", i, 0),
                    }, (0, GenericFunctions_1.parameter)(this, "fetchAll", i, false));
                if (resource === "acceptance" && operation === "get")
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "GET", `/api/v1/acceptances/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "acceptanceId", i))}`);
                if (resource === "acceptance" && operation === "deliveryStatus")
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "GET", `/api/v1/acceptances/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "acceptanceId", i))}/delivery-status`, undefined, { recipientId: (0, GenericFunctions_1.parameter)(this, "acceptanceRecipientId", i, "") });
                if (resource === "acceptance" && operation === "create") {
                    const title = (0, GenericFunctions_1.parameter)(this, "acceptanceName", i);
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "POST", "/api/v1/acceptances", {
                        name: title,
                        title,
                        content: (0, GenericFunctions_1.parameter)(this, "acceptanceContent", i),
                        contentType: "plain",
                        deliveryChannels: ["email"],
                    }, undefined, {
                        "Idempotency-Key": (0, GenericFunctions_1.idempotency)((0, GenericFunctions_1.parameter)(this, "idempotencyKey", i)),
                    });
                }
                if (resource === "acceptance" && operation === "addRecipient")
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "POST", `/api/v1/acceptances/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "acceptanceId", i))}/recipients`, {
                        name: (0, GenericFunctions_1.parameter)(this, "recipientName", i),
                        email: (0, GenericFunctions_1.parameter)(this, "recipientEmail", i),
                    }, undefined, {
                        "Idempotency-Key": (0, GenericFunctions_1.idempotency)((0, GenericFunctions_1.parameter)(this, "idempotencyKey", i)),
                    });
                if (resource === "acceptance" && operation === "send")
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "POST", `/api/v1/acceptances/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "acceptanceId", i))}/send`, {}, undefined, {
                        "Idempotency-Key": (0, GenericFunctions_1.idempotency)((0, GenericFunctions_1.parameter)(this, "idempotencyKey", i)),
                    });
                if (resource === "batch" && operation === "list")
                    result = await GenericFunctions_1.vikaApiList.call(this, "/api/v1/batches", {
                        limit: (0, GenericFunctions_1.parameter)(this, "pageSize", i, 50),
                        offset: (0, GenericFunctions_1.parameter)(this, "offset", i, 0),
                    }, (0, GenericFunctions_1.parameter)(this, "fetchAll", i, false));
                if (resource === "batch" && operation === "get")
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "GET", `/api/v1/batches/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "batchId", i))}`);
                if (resource === "batch" && operation === "create") {
                    const source = (0, GenericFunctions_1.parameter)(this, "batchItemsSource", i, "input");
                    let batchItems;
                    try {
                        batchItems =
                            source === "input"
                                ? items.map((item) => item.json)
                                : JSON.parse((0, GenericFunctions_1.parameter)(this, "batchItemsJson", i));
                    }
                    catch {
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), "Batch Items JSON must be valid JSON.");
                    }
                    if (!Array.isArray(batchItems) || !batchItems.length)
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), "Batch must contain at least one item.");
                    for (const [index, item] of batchItems.entries())
                        if (!item ||
                            typeof item !== "object" ||
                            Array.isArray(item) ||
                            !String(item.itemKey || item.idempotencyKey || "").trim())
                            throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Batch item ${index + 1} needs a unique itemKey.`);
                    if (new Set(batchItems.map((item) => String(item.itemKey || item.idempotencyKey))).size !== batchItems.length)
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), "Batch itemKey values must be unique.");
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "POST", "/api/v1/batches", {
                        name: (0, GenericFunctions_1.parameter)(this, "batchName", i),
                        templateId: (0, GenericFunctions_1.parameter)(this, "batchTemplateId", i),
                        send: (0, GenericFunctions_1.parameter)(this, "batchSend", i),
                        validationMode: (0, GenericFunctions_1.parameter)(this, "batchRejectInvalid", i, true)
                            ? "reject_all"
                            : "accept_valid",
                        items: batchItems,
                    }, undefined, {
                        "Idempotency-Key": (0, GenericFunctions_1.idempotency)((0, GenericFunctions_1.parameter)(this, "idempotencyKey", i)),
                    });
                    const data = (0, GenericFunctions_1.responseData)(result);
                    output.push({ json: data || {}, pairedItem: { item: i } });
                    break;
                }
                if (resource === "batch" && operation === "cancel")
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "POST", `/api/v1/batches/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "batchId", i))}/cancel`, {}, undefined, {
                        "Idempotency-Key": (0, GenericFunctions_1.idempotency)((0, GenericFunctions_1.parameter)(this, "idempotencyKey", i)),
                    });
                if (resource === "batch" && operation === "retry") {
                    let itemIds;
                    try {
                        itemIds = JSON.parse((0, GenericFunctions_1.parameter)(this, "batchItemIdsJson", i, "[]"));
                    }
                    catch {
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), "Failed Item IDs JSON must be valid JSON.");
                    }
                    if (!Array.isArray(itemIds) || itemIds.some(id => typeof id !== 'string' || !id.trim()) || new Set(itemIds).size !== itemIds.length)
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), 'Failed Item IDs must be an array of unique non-empty strings. Use [] only to retry all failed items.');
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "POST", `/api/v1/batches/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "batchId", i))}/retry`, { itemIds, maxAttempts: (0, GenericFunctions_1.parameter)(this, "maxAttempts", i, 5) }, undefined, {
                        "Idempotency-Key": (0, GenericFunctions_1.idempotency)((0, GenericFunctions_1.parameter)(this, "idempotencyKey", i)),
                    });
                }
                if (resource === "evidence")
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "GET", `/api/v1/agreements/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "evidenceAgreementId", i))}/${operation === "finalPdf" ? "final-pdf" : "evidence"}`);
                if (resource === "webhookDelivery" && operation === "list")
                    result = await GenericFunctions_1.vikaApiList.call(this, "/api/v1/webhook-deliveries", {
                        webhookId: (0, GenericFunctions_1.parameter)(this, "webhookId", i, ""),
                        eventType: (0, GenericFunctions_1.parameter)(this, "eventType", i, ""),
                        status: (0, GenericFunctions_1.parameter)(this, "deliveryStatusFilter", i, ""),
                        limit: (0, GenericFunctions_1.parameter)(this, "pageSize", i, 50),
                        offset: (0, GenericFunctions_1.parameter)(this, "offset", i, 0),
                    }, (0, GenericFunctions_1.parameter)(this, "fetchAll", i, false));
                if (resource === "webhookDelivery" && operation === "get")
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "GET", `/api/v1/webhook-deliveries/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "deliveryId", i))}`);
                if (resource === "webhookDelivery" && operation === "replay")
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "POST", `/api/v1/webhook-deliveries/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "deliveryId", i))}/replay`, {}, undefined, {
                        "Idempotency-Key": (0, GenericFunctions_1.idempotency)((0, GenericFunctions_1.parameter)(this, "idempotencyKey", i)),
                    });
                if (resource === "report")
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "GET", "/api/v1/reports/summary");
                if (result === undefined)
                    throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Unsupported operation: ${resource}/${operation}`);
                const data = (0, GenericFunctions_1.responseData)(result);
                if (((resource === "evidence" && operation === "finalPdf") || (resource === 'agreement' && ['downloadAttachment', 'signatureCertificate'].includes(operation))) &&
                    data?.fileBase64) {
                    const { fileBase64, ...metadata } = data, bytes = Buffer.from(String(fileBase64), "base64"), calculatedSha256 = crypto
                        .createHash("sha256")
                        .update(bytes)
                        .digest("hex");
                    if (data.sha256 &&
                        String(data.sha256).toLowerCase() !== calculatedSha256)
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), "Final PDF SHA-256 does not match the VIKA Sign evidence metadata.");
                    const binary = await this.helpers.prepareBinaryData(bytes, String(data.fileName || "vika-sign-final.pdf"), String(data.contentType || "application/pdf"));
                    output.push({
                        json: { ...metadata, calculatedSha256 },
                        binary: { data: binary },
                        pairedItem: { item: i },
                    });
                    continue;
                }
                for (const row of Array.isArray(data) ? data : [data])
                    output.push({ json: row || {}, pairedItem: { item: i } });
            }
            catch (error) {
                if (!this.continueOnFail())
                    throw new n8n_workflow_1.NodeOperationError(this.getNode(), error);
                output.push({
                    json: { error: error.message },
                    pairedItem: { item: i },
                });
                if ((0, GenericFunctions_1.parameter)(this, "resource", i) === "batch" &&
                    (0, GenericFunctions_1.parameter)(this, "operation", i) === "create")
                    break;
            }
        }
        return [output];
    }
}
exports.VikaSign = VikaSign;
//# sourceMappingURL=VikaSign.node.js.map