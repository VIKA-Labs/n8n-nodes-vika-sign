"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addPublicArtifacts = addPublicArtifacts;
exports.executePublicArtifact = executePublicArtifact;
const n8n_workflow_1 = require("n8n-workflow");
const GenericFunctions_1 = require("./GenericFunctions");
const operations = [['Create Attachment Request', 'createAttachmentRequest'], ['List Attachment Requests', 'listAttachmentRequests'], ['Update Attachment Request', 'updateAttachmentRequest'], ['Delete Attachment Request', 'deleteAttachmentRequest'], ['Upload Attachment', 'uploadAttachment'], ['Download Attachment', 'downloadAttachment'], ['Delete Attachment', 'deleteAttachment'], ['Create Embedded Session', 'createEmbeddedSession'], ['Get Embedded Session', 'getEmbeddedSession'], ['Revoke Embedded Session', 'revokeEmbeddedSession'], ['Download Signature Certificate', 'signatureCertificate']];
function addPublicArtifacts(description) {
    const props = description.properties;
    props.find(p => p.name === 'operation' && p.displayOptions?.show?.resource?.includes('agreement')).options.push(...operations.map(([name, value]) => ({ name, value, action: name.toLowerCase() })));
    props.find(p => p.name === 'agreementId').displayOptions.show.operation.push(...operations.map(o => o[1]));
    props.find(p => p.name === 'participantId').displayOptions.show.operation.push(...operations.filter(o => o[1] !== 'signatureCertificate').map(o => o[1]));
    props.find(p => p.name === 'idempotencyKey').displayOptions.show.operation.push('createAttachmentRequest', 'uploadAttachment');
    const show = (names) => ({ show: { resource: ['agreement'], operation: names } });
    props.push({ displayName: 'Attachment Request ID', name: 'attachmentRequestId', type: 'string', default: '', required: true, displayOptions: show(['updateAttachmentRequest', 'deleteAttachmentRequest', 'uploadAttachment', 'downloadAttachment', 'deleteAttachment']) }, { displayName: 'Attachment File ID', name: 'attachmentFileId', type: 'string', default: '', required: true, displayOptions: show(['downloadAttachment', 'deleteAttachment']) }, { displayName: 'Attachment Request (JSON)', name: 'attachmentRequestJson', type: 'json', default: '{"name":"Supporting document","required":true,"allowedTypes":["application/pdf"],"maxFiles":1}', displayOptions: show(['createAttachmentRequest', 'updateAttachmentRequest']) }, { displayName: 'Embedded Session ID', name: 'embeddedSessionId', type: 'string', default: '', required: true, displayOptions: show(['getEmbeddedSession', 'revokeEmbeddedSession']) }, { displayName: 'Embedded Session (JSON)', name: 'embeddedSessionJson', type: 'json', default: '{"origin":"https://your-approved-domain.example","allowedActions":["view","authenticate","sign"],"locale":"pt-BR"}', description: 'Use a previously authorized HTTPS origin. Output contains a temporary bearer token; restrict execution-data access.', displayOptions: show(['createEmbeddedSession']) }, { displayName: 'Attachment Source', name: 'attachmentSource', type: 'options', default: 'binary', options: [{ name: 'Binary Field', value: 'binary' }, { name: 'Base64', value: 'base64' }], displayOptions: show(['uploadAttachment']) }, { displayName: 'Attachment Binary Field', name: 'attachmentBinaryProperty', type: 'string', default: 'data', displayOptions: { show: { resource: ['agreement'], operation: ['uploadAttachment'], attachmentSource: ['binary'] } } }, { displayName: 'Attachment Base64', name: 'attachmentBase64', type: 'string', typeOptions: { rows: 3 }, default: '', displayOptions: { show: { resource: ['agreement'], operation: ['uploadAttachment'], attachmentSource: ['base64'] } } }, { displayName: 'Attachment File Name', name: 'attachmentFileName', type: 'string', default: 'attachment.pdf', displayOptions: show(['uploadAttachment']) });
}
async function executePublicArtifact(resource, operation, index) {
    if (resource !== 'agreement' || !operations.some(o => o[1] === operation))
        return undefined;
    const p = (name, fallback) => (0, GenericFunctions_1.parameter)(this, name, index, fallback), enc = (s) => encodeURIComponent(String(s));
    const root = '/api/v1/agreements/' + enc(p('agreementId'));
    if (operation === 'signatureCertificate')
        return GenericFunctions_1.vikaApiRequest.call(this, 'GET', root + '/signature-certificate');
    const participant = root + '/signers/' + enc(p('participantId'));
    if (operation.endsWith('EmbeddedSession')) {
        const path = participant + '/embedded-sessions' + (operation === 'createEmbeddedSession' ? '' : '/' + enc(p('embeddedSessionId')));
        const method = operation === 'createEmbeddedSession' ? 'POST' : operation === 'revokeEmbeddedSession' ? 'DELETE' : 'GET';
        return GenericFunctions_1.vikaApiRequest.call(this, method, path, method === 'POST' ? JSON.parse(p('embeddedSessionJson', '{}')) : undefined);
    }
    const requests = participant + '/attachment-requests', request = requests + '/' + enc(p('attachmentRequestId', ''));
    if (operation === 'listAttachmentRequests')
        return GenericFunctions_1.vikaApiRequest.call(this, 'GET', requests);
    if (['createAttachmentRequest', 'updateAttachmentRequest', 'deleteAttachmentRequest'].includes(operation))
        return GenericFunctions_1.vikaApiRequest.call(this, operation === 'createAttachmentRequest' ? 'POST' : operation === 'updateAttachmentRequest' ? 'PATCH' : 'DELETE', operation === 'createAttachmentRequest' ? requests : request, operation === 'deleteAttachmentRequest' ? undefined : JSON.parse(p('attachmentRequestJson', '{}')), undefined, operation === 'createAttachmentRequest' ? { 'Idempotency-Key': (0, GenericFunctions_1.idempotency)(p('idempotencyKey')) } : {});
    const files = request + '/files';
    if (operation === 'uploadAttachment') {
        let bytes;
        if (p('attachmentSource', 'binary') === 'binary')
            bytes = await this.helpers.getBinaryDataBuffer(index, p('attachmentBinaryProperty', 'data'));
        else {
            const raw = p('attachmentBase64', '');
            if (!raw || raw.length % 4 || !/^[A-Za-z0-9+/]*={0,2}$/.test(raw))
                throw new n8n_workflow_1.NodeOperationError(this.getNode(), 'Attachment Base64 must be canonical base64.');
            bytes = Buffer.from(raw, 'base64');
            if (bytes.toString('base64') !== raw)
                throw new n8n_workflow_1.NodeOperationError(this.getNode(), 'Attachment Base64 must be canonical base64.');
        }
        if (!bytes.length || bytes.length > 25 * 1024 * 1024)
            throw new n8n_workflow_1.NodeOperationError(this.getNode(), 'Attachment must contain 1 byte to 25 MB; the request may impose a smaller limit.');
        return GenericFunctions_1.vikaApiRequest.call(this, 'POST', files, { fileBase64: bytes.toString('base64'), fileName: p('attachmentFileName') }, undefined, { 'Idempotency-Key': (0, GenericFunctions_1.idempotency)(p('idempotencyKey')) });
    }
    return GenericFunctions_1.vikaApiRequest.call(this, operation === 'deleteAttachment' ? 'DELETE' : 'GET', files + '/' + enc(p('attachmentFileId')));
}
//# sourceMappingURL=PublicArtifacts.js.map