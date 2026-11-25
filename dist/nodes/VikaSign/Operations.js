"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadOptions = void 0;
exports.extendDescription = extendDescription;
exports.executeExtra = executeExtra;
exports.pdfBytes = pdfBytes;
const PostSignature_1 = require("./PostSignature");
const PublicArtifacts_1 = require("./PublicArtifacts");
const AgreementViews_1 = require("./AgreementViews");
const Lifecycle_1 = require("./Lifecycle");
const n8n_workflow_1 = require("n8n-workflow");
const GenericFunctions_1 = require("./GenericFunctions");
const enc = (value) => encodeURIComponent(String(value));
function extendDescription(description) {
    const properties = description.properties;
    properties.find((p) => p.name === "operation" &&
        p.displayOptions?.show?.resource?.includes("agreement")).options.push(...[
        ["Create and Send", "createSend"],
        ["Preview Sending", "previewSend"],
        ["Add or Replace Document", "addDocument"],
        ["Configure Workflow", "setWorkflow"],
        ["Configure Reminders", "setReminders"],
    ].map(([name, value]) => ({ name, value, action: name.toLowerCase() })));
    properties.find((p) => p.name === "operation" &&
        p.displayOptions?.show?.resource?.includes("batch")).options.push({
        name: "List Items",
        value: "items",
        action: "List batch item outcomes",
    });
    const resource = properties.find((p) => p.name === "resource");
    resource.options.push({ name: "Webhook", value: "webhook" }, { name: "Connection", value: "connection" });
    const show = (resource, operation) => ({
        show: { resource: [resource], operation },
    });
    properties.push({ displayName: 'Notification Purpose', name: 'invitationPurpose', type: 'options', default: 'invitation', options: [{ name: 'Invitation', value: 'invitation' }, { name: 'Reminder', value: 'reminder' }], displayOptions: show('agreement', ['resend']) }, {
        displayName: "Operation",
        name: "operation",
        type: "options",
        noDataExpression: true,
        default: "list",
        displayOptions: { show: { resource: ["webhook"] } },
        options: [
            ["List", "list"],
            ["Get", "get"],
            ["Pause", "pause"],
            ["Resume", "resume"],
            ["Verify", "verify"],
            ["Test", "test"],
            ["Rotate Secret", "rotate"],
        ].map(([name, value]) => ({
            name,
            value,
            action: name.toLowerCase() + " a webhook",
        })),
    }, {
        displayName: "Operation",
        name: "operation",
        type: "options",
        noDataExpression: true,
        default: "check",
        displayOptions: { show: { resource: ["connection"] } },
        options: [
            {
                name: "Check",
                value: "check",
                action: "Check credentials and API access",
            },
        ],
    }, {
        displayName: "Managed Webhook ID",
        name: "managedWebhookId",
        type: "string",
        required: true,
        default: "",
        displayOptions: show("webhook", [
            "get",
            "pause",
            "resume",
            "verify",
            "test",
            "rotate",
        ]),
    }, {
        displayName: "Secret Overlap Hours",
        name: "overlapHours",
        type: "number",
        default: 24,
        typeOptions: { minValue: 0, maxValue: 168 },
        description: "Update the receiving workflow to accept the new secret before the overlap expires",
        displayOptions: show("webhook", ["rotate"]),
    }, {
        displayName: "PDF Source",
        name: "pdfSource",
        type: "options",
        default: "binary",
        options: [
            { name: "Binary Field", value: "binary" },
            { name: "Base64", value: "base64" },
        ],
        displayOptions: show("agreement", [
            "create",
            "createSend",
            "addDocument",
        ]),
    }, {
        displayName: "PDF Base64",
        name: "pdfBase64",
        type: "string",
        typeOptions: { rows: 3 },
        default: "",
        required: true,
        displayOptions: {
            show: {
                resource: ["agreement"],
                operation: ["create", "createSend", "addDocument"],
                pdfSource: ["base64"],
            },
        },
    }, {
        displayName: "Replace Document ID",
        name: "replaceDocumentId",
        type: "string",
        default: "",
        description: "Leave empty to add a document",
        displayOptions: show("agreement", ["addDocument"]),
    }, {
        displayName: "Document Correction Reason",
        name: "documentReason",
        type: "string",
        default: "",
        displayOptions: show("agreement", ["addDocument"]),
    }, {
        displayName: "External Reference",
        name: "externalId",
        type: "string",
        default: "",
        displayOptions: show("agreement", ["create", "createSend", "list"]),
    }, {
        displayName: "Agreement Status",
        name: "statusFilter",
        type: "options",
        default: "",
        options: [
            "",
            "draft",
            "sent",
            "signed",
            "cancelled",
            "expired",
            "declined",
            "paused",
            "in_review",
        ].map((value) => ({ name: value || "All", value })),
        displayOptions: show("agreement", ["list"]),
    }, {
        displayName: "Source Template ID",
        name: "sourceTemplateId",
        type: "string",
        default: "",
        displayOptions: show("agreement", ["list"]),
    }, {
        displayName: "Approval to Send",
        name: "sendApproved",
        type: "boolean",
        default: false,
        description: "Whether a person or an upstream approval step approved these exact recipients and document",
        displayOptions: show("agreement", ["createSend"]),
    }, {
        displayName: "Participants",
        name: "participants",
        type: "fixedCollection",
        default: { participants: [] },
        typeOptions: { multipleValues: true },
        displayOptions: show("agreement", ["createSend"]),
        options: [
            {
                name: "participants",
                displayName: "Participant",
                values: [
                    {
                        displayName: "Email",
                        name: "email",
                        type: "string",
                        placeholder: "name@email.com",
                        default: "",
                        required: true,
                    },
                    {
                        displayName: "Language",
                        name: "locale",
                        type: "options",
                        default: "pt-BR",
                        description: "Language of the invitation emails, reminders and signing page for this participant",
                        options: [
                            { name: "Chinese (Simplified)", value: "zh-CN" },
                            { name: "English (United States)", value: "en-US" },
                            { name: "French", value: "fr-FR" },
                            { name: "German", value: "de-DE" },
                            { name: "Italian", value: "it-IT" },
                            { name: "Japanese", value: "ja-JP" },
                            { name: "Portuguese (Brazil)", value: "pt-BR" },
                            { name: "Spanish (Spain)", value: "es-ES" },
                        ],
                    },
                    {
                        displayName: "Name",
                        name: "name",
                        type: "string",
                        default: "",
                        required: true,
                    },
                    {
                        displayName: "Order",
                        name: "order",
                        type: "number",
                        default: 1,
                    },
                    {
                        displayName: "Phone",
                        name: "phone",
                        type: "string",
                        default: "",
                    },
                    {
                        displayName: "Role",
                        name: "role",
                        type: "options",
                        default: "",
                    },
                ],
            },
        ],
    }, {
        displayName: "Workflow Settings",
        name: "workflowSettings",
        type: "collection",
        default: {},
        displayOptions: show("agreement", ["setWorkflow"]),
        options: [
            {
                displayName: "Signing Order",
                name: "signingMode",
                type: "options",
                default: "parallel",
                options: [
                    { name: "Parallel", value: "parallel" },
                    { name: "Sequential", value: "sequential" },
                ],
            },
            {
                displayName: "Expires At",
                name: "expiresAt",
                type: "dateTime",
                default: "",
            },
        ],
    }, {
        displayName: "Reminder Policy JSON",
        name: "reminderPolicyJson",
        type: "json",
        default: '{"enabled":false}',
        displayOptions: show("agreement", ["setReminders"]),
    }, {
        displayName: "Fields Input",
        name: "fieldsInput",
        type: "options",
        default: "json",
        options: [
            { name: "JSON", value: "json" },
            { name: "Visual Fields", value: "visual" },
        ],
        displayOptions: show("agreement", ["setFields"]),
    }, {
        displayName: "Document Fields",
        name: "visualFields",
        type: "fixedCollection",
        typeOptions: { multipleValues: true },
        default: { fields: [] },
        displayOptions: {
            show: {
                resource: ["agreement"],
                operation: ["setFields"],
                fieldsInput: ["visual"],
            },
        },
        options: [
            {
                name: "fields",
                displayName: "Field",
                values: [
                    {
                        displayName: "Document ID",
                        name: "documentId",
                        type: "string",
                        default: "",
                    },
                    {
                        displayName: "Height",
                        name: "height",
                        type: "number",
                        default: .08, typeOptions: { minValue: 0, maxValue: 1 }, description: "Normalized page fraction between 0 and 1",
                    },
                    {
                        displayName: "Page",
                        name: "page",
                        type: "number",
                        default: 1,
                    },
                    {
                        displayName: "Participant ID",
                        name: "participantId",
                        type: "string",
                        default: "",
                    },
                    {
                        displayName: "Required",
                        name: "required",
                        type: "boolean",
                        default: true,
                    },
                    {
                        displayName: "Type",
                        name: "type",
                        type: "options",
                        default: "",
                    },
                    {
                        displayName: "Width",
                        name: "width",
                        type: "number",
                        default: .25, typeOptions: { minValue: 0, maxValue: 1 }, description: "Normalized page fraction between 0 and 1",
                    },
                    {
                        displayName: "X",
                        name: "x",
                        type: "number",
                        default: .1, typeOptions: { minValue: 0, maxValue: 1 }, description: "Normalized page fraction between 0 and 1",
                    },
                    {
                        displayName: "Y",
                        name: "y",
                        type: "number",
                        default: .1, typeOptions: { minValue: 0, maxValue: 1 }, description: "Normalized page fraction between 0 and 1",
                    },
                ],
            },
        ],
    });
    const participantsField = properties.find(p => p.name === 'participants');
    properties.push({ displayName: 'Document Source', name: 'compositionSource', type: 'options', default: 'pdf', options: [{ name: 'PDF', value: 'pdf' }, { name: 'Template', value: 'template' }], displayOptions: show('agreement', ['createSend']) }, { displayName: 'Composition Template Name or ID', name: 'compositionTemplateId', description: 'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>', type: 'options', typeOptions: { loadOptionsMethod: 'getTemplates' }, default: '', required: true, displayOptions: { show: { resource: ['agreement'], operation: ['createSend'], compositionSource: ['template'] } } }, { displayName: 'Template Values (JSON)', name: 'compositionValuesJson', type: 'json', default: '{}', displayOptions: { show: { resource: ['agreement'], operation: ['createSend'], compositionSource: ['template'] } } }, { displayName: 'Composition Fields (JSON)', name: 'compositionFieldsJson', type: 'json', default: '[]', description: 'Optional complete field set replacing template fields. Each field uses a zero-based participantIndex and documentIndex, plus normalized coordinates.', displayOptions: show('agreement', ['createSend']) });
    participantsField.options[0].values.push({ displayName: 'Template Role Key', name: 'templateRoleKey', type: 'string', default: '', description: 'Required when creating from a template; one participant per role key' });
    participantsField.options[0].values.push({ displayName: 'Authentication Methods', name: 'requiredAuthMethods', type: 'multiOptions', default: [], options: ['EMAIL_OTP', 'SMS_OTP', 'WHATSAPP_OTP', 'APP_TOKEN'].map(value => ({ name: value, value })) });
    (0, Lifecycle_1.addLifecycle)(description);
    (0, AgreementViews_1.addAgreementViews)(description);
    (0, PublicArtifacts_1.addPublicArtifacts)(description);
    (0, PostSignature_1.addPostSignature)(description);
    for (const p of properties) {
        if (["name", "signingMode"].includes(p.name) &&
            p.displayOptions?.show?.resource?.includes("agreement"))
            p.displayOptions.show.operation.push("createSend");
        if (p.name === "binaryPropertyName") {
            p.displayOptions.show.operation.push("createSend", "addDocument");
            p.displayOptions.hide = { pdfSource: ["base64"], compositionSource: ['template'] };
        }
        if (['pdfSource', 'pdfBase64'].includes(p.name))
            p.displayOptions.hide = { compositionSource: ['template'] };
        if (['signingMode', 'externalId'].includes(p.name) && p.displayOptions?.show?.resource?.includes('agreement'))
            p.displayOptions.hide = { compositionSource: ['template'] };
        if (p.name === "agreementId")
            p.displayOptions.show.operation.push("previewSend", "addDocument", "setWorkflow", "setReminders");
        if (p.name === "channels")
            p.displayOptions.show.operation.push("createSend");
        if (p.name === "idempotencyKey")
            p.displayOptions.show.operation.push("createSend", "addDocument");
        if (p.name === "batchId")
            p.displayOptions.show.operation.push("items");
        if (p.name === "fieldsJson")
            p.displayOptions.hide = { fieldsInput: ["visual"] };
        if (p.name === "templateId") {
            p.type = "options";
            p.typeOptions = { loadOptionsMethod: "getTemplates" };
        }
        if (["templateValues", "templateRoles"].includes(p.name)) {
            const key = p.options[0].values.find((v) => v.name === "key");
            key.type = "options";
            key.typeOptions = {
                loadOptionsMethod: p.name === "templateValues" ? "getTemplateKeys" : "getTemplateRoles",
                loadOptionsDependsOn: ["templateId"],
            };
        }
    }
}
async function pdfBytes(index) {
    if (this.getNodeParameter("pdfSource", index, "binary") === "binary")
        return this.helpers.getBinaryDataBuffer(index, this.getNodeParameter("binaryPropertyName", index, "data"));
    const raw = String(this.getNodeParameter("pdfBase64", index))
        .replace(/^data:application\/pdf;base64,/, "")
        .replace(/\s/g, "");
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(raw))
        throw new n8n_workflow_1.NodeOperationError(this.getNode(), "PDF Base64 is invalid.");
    const bytes = Buffer.from(raw, "base64");
    if (!bytes.subarray(0, 5).equals(Buffer.from("%PDF-")))
        throw new n8n_workflow_1.NodeOperationError(this.getNode(), "Input must be a PDF document.");
    return bytes;
}
async function executeExtra(resource, operation, index) {
    const extra = await Lifecycle_1.lifecycle.call(this, resource, operation, index);
    if (extra !== undefined)
        return extra;
    const p = (name, fallback) => (0, GenericFunctions_1.parameter)(this, name, index, fallback), call = (method, path, body, qs, headers) => GenericFunctions_1.vikaApiRequest.call(this, method, path, body, qs, headers);
    if (resource === "connection")
        return {
            data: {
                connected: Boolean(await call("GET", "/api/v1/agreements", undefined, { limit: 1 })),
                authentication: p("authentication", "apiKey"),
            },
        };
    if (resource === "webhook") {
        const path = "/api/v1/webhooks";
        if (operation === "list")
            return call("GET", path);
        const target = path + "/" + enc(p("managedWebhookId"));
        if (operation === "get")
            return call("GET", target);
        if (["pause", "resume"].includes(operation))
            return call("PATCH", target, {
                status: operation === "pause" ? "paused" : "active",
            });
        if (["verify", "test", "rotate"].includes(operation))
            return call("POST", target + "/" + (operation === "rotate" ? "rotate-secret" : operation), operation === "rotate" ? { overlapHours: p("overlapHours", 24) } : {});
        throw new n8n_workflow_1.NodeOperationError(this.getNode(), "Unsupported webhook operation.");
    }
    const post = await PostSignature_1.executePostSignature.call(this, resource, operation, index);
    if (post !== undefined)
        return post;
    const artifact = await PublicArtifacts_1.executePublicArtifact.call(this, resource, operation, index);
    if (artifact !== undefined)
        return artifact;
    const view = await AgreementViews_1.executeAgreementView.call(this, resource, operation, index);
    if (view !== undefined)
        return view;
    if (resource === "batch" && operation === "items") {
        const batch = (0, GenericFunctions_1.responseData)(await call("GET", "/api/v1/batches/" + enc(p("batchId"))));
        return {
            data: (batch.items || []).map((item) => ({
                ...item,
                batchId: batch.id,
                successful: ['sent', 'draft', 'completed'].includes(String(item.status)),
                sent: item.status === 'sent',
                draft: item.status === 'draft',
                invalid: item.status === 'invalid',
                failed: item.status === "failed",
            })),
        };
    }
    if (resource !== "agreement")
        return undefined;
    const target = "/api/v1/agreements/" + enc(p("agreementId", ""));
    if (operation === "setWorkflow")
        return call("PATCH", target + "/workflow", p("workflowSettings", {}));
    if (operation === "setReminders")
        return call("POST", target + "/reminder-policy", JSON.parse(p("reminderPolicyJson", "{}")));
    if (operation === "addDocument")
        return call("POST", target + "/documents", {
            fileBase64: (await pdfBytes.call(this, index)).toString("base64"),
            replaceDocumentId: p("replaceDocumentId", "") || undefined,
            reason: p("documentReason", "") || undefined,
        }, undefined, { "Idempotency-Key": (0, GenericFunctions_1.idempotency)(p("idempotencyKey")) });
    if (operation === "previewSend") {
        const agreement = (0, GenericFunctions_1.responseData)(await call("GET", target));
        return {
            data: {
                agreementId: agreement.id,
                status: agreement.status,
                name: agreement.name,
                participants: agreement.signers,
                documents: agreement.documents,
                expiresAt: agreement.agreement?.expiresAt,
                signingMode: agreement.agreement?.signingMode,
                readyToSend: agreement.status === "draft" &&
                    agreement.signers?.some((s) => s.role !== "observer"),
                requiresApproval: true,
            },
        };
    }
    if (operation === "createSend") {
        if (!p("sendApproved", false))
            throw new n8n_workflow_1.NodeOperationError(this.getNode(), "Approval to Send must be enabled after reviewing this exact document and recipients.");
        const participants = p("participants", { participants: [] }).participants || [];
        if (!participants.length ||
            participants.some((row) => !row.name || !/^\S+@\S+\.\S+$/.test(row.email)))
            throw new n8n_workflow_1.NodeOperationError(this.getNode(), "Provide participants with names and valid emails.");
        const base = (0, GenericFunctions_1.idempotency)(p("idempotencyKey"));
        if (base.length > 160)
            throw new n8n_workflow_1.NodeOperationError(this.getNode(), "Create and Send idempotency key must not exceed 160 characters.");
        const source = p('compositionSource', 'pdf');
        const fields = JSON.parse(p('compositionFieldsJson', '[]'));
        if (!Array.isArray(fields))
            throw new n8n_workflow_1.NodeOperationError(this.getNode(), 'Composition fields must be an array.');
        (0, GenericFunctions_1.visualFields)({ fields });
        for (const field of fields) {
            if (!Number.isInteger(field.participantIndex) || field.participantIndex < 0 || field.participantIndex >= participants.length || !Number.isInteger(field.documentIndex ?? 0) || (field.documentIndex ?? 0) < 0)
                throw new n8n_workflow_1.NodeOperationError(this.getNode(), 'Composition fields need valid zero-based participantIndex and documentIndex values.');
        }
        let values = {};
        if (source === 'template') {
            values = JSON.parse(p('compositionValuesJson', '{}'));
            if (!values || Array.isArray(values) || typeof values !== 'object')
                throw new n8n_workflow_1.NodeOperationError(this.getNode(), 'Template values must be an object.');
            if (!p('compositionTemplateId', '') || participants.some(row => !row.templateRoleKey) || new Set(participants.map(row => row.templateRoleKey)).size !== participants.length)
                throw new n8n_workflow_1.NodeOperationError(this.getNode(), 'Template composition requires a template ID and a unique template role key for every participant.');
        }
        let agreement;
        let stage = "create";
        const headers = (suffix) => ({
            "Idempotency-Key": base + ":" + suffix,
        });
        try {
            agreement = (0, GenericFunctions_1.responseData)(await call('POST', source === 'template' ? '/api/v1/templates/' + enc(p('compositionTemplateId')) + '/apply' : '/api/v1/agreements', source === 'template' ? { name: p('name'), values, roleBindings: Object.fromEntries(participants.map(({ templateRoleKey, ...person }) => [templateRoleKey, person])) } :
                { name: p('name'), fileBase64: (await pdfBytes.call(this, index)).toString('base64'), signingMode: p('signingMode', 'parallel'), externalId: p('externalId', '') || undefined }, undefined, headers('create')));
            // Idempotent mutation responses can be snapshots: read the current lifecycle before resuming.
            agreement = (0, GenericFunctions_1.responseData)(await call('GET', '/api/v1/agreements/' + enc(agreement.id)));
            if (['sent', 'signed'].includes(String(agreement?.status)))
                return { data: agreement };
            if (agreement?.status !== 'draft')
                throw new Error('Only a draft can resume Create and Send.');
            const participantIds = [];
            for (const [n, row] of participants.entries()) {
                stage = 'participant ' + (n + 1);
                const { requiredAuthMethods, templateRoleKey, ...person } = row;
                const participant = source === 'template' ? (agreement.signers || []).find(s => s.templateRoleKey === templateRoleKey) :
                    (0, GenericFunctions_1.responseData)(await call('POST', '/api/v1/agreements/' + enc(agreement.id) + '/signers', person, undefined, headers('participant-' + n)));
                if (!participant?.id)
                    throw new Error('Template participant role was not returned by the API.');
                participantIds.push(String(participant.id));
                if (requiredAuthMethods?.length) {
                    stage = 'authentication ' + (n + 1);
                    await call('PUT', '/api/v1/agreements/' + enc(agreement.id) + '/signers/' + enc(participant.id) + '/authentication', { requiredAuthMethods });
                }
            }
            if (fields.length) {
                stage = 'fields';
                const documents = (agreement.documents || [agreement.document]).filter(Boolean);
                const mapped = fields.map(({ participantIndex, documentIndex = 0, ...field }) => {
                    if (!documents[documentIndex]?.id)
                        throw new Error('Composition documentIndex does not identify a document.');
                    return { ...field, participantId: participantIds[participantIndex], documentId: documents[documentIndex].id };
                });
                await call('PUT', '/api/v1/agreements/' + enc(agreement.id) + '/fields', { fields: mapped });
            }
            stage = "send";
            return await call("POST", "/api/v1/agreements/" + enc(agreement.id) + "/send", { channels: p("channels", ["email"]) }, undefined, headers("send"));
        }
        catch (error) {
            throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Create and Send failed at ${stage}${agreement?.id ? " for agreement " + agreement.id : ""}. Retry with unchanged inputs and the same idempotency key. ${error.message}`);
        }
    }
    return undefined;
}
const loadOptions = {
    async getTemplates() {
        const rows = (0, GenericFunctions_1.responseData)(await GenericFunctions_1.vikaApiRequest.call(this, "GET", "/api/v1/templates"));
        return rows.map((row) => ({
            name: String(row.name || row.id),
            value: String(row.id),
        }));
    },
    async getTemplateKeys() {
        const template = (0, GenericFunctions_1.responseData)(await GenericFunctions_1.vikaApiRequest.call(this, "GET", "/api/v1/templates/" + enc(this.getCurrentNodeParameter("templateId"))));
        const version = template.versions?.find((v) => v.id === template.currentVersionId);
        return (version?.mergeFields || []).map((row) => ({
            name: row.label || row.key,
            value: row.key,
        }));
    },
    async getTemplateRoles() {
        const template = (0, GenericFunctions_1.responseData)(await GenericFunctions_1.vikaApiRequest.call(this, "GET", "/api/v1/templates/" + enc(this.getCurrentNodeParameter("templateId"))));
        const version = template.versions?.find((v) => v.id === template.currentVersionId);
        return (version?.roles || []).map((row) => ({
            name: row.label || row.key,
            value: row.key,
        }));
    },
};
exports.loadOptions = loadOptions;
//# sourceMappingURL=Operations.js.map