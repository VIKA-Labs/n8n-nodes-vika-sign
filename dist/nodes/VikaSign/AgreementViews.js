"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addAgreementViews = addAgreementViews;
exports.validateAgreementFilters = validateAgreementFilters;
exports.filterAgreements = filterAgreements;
exports.agreementView = agreementView;
exports.executeAgreementView = executeAgreementView;
const n8n_workflow_1 = require("n8n-workflow");
const GenericFunctions_1 = require("./GenericFunctions");
function addAgreementViews(description) {
    const operations = description.properties.find(p => p.name === 'operation' && p.displayOptions?.show?.resource?.includes('agreement'));
    operations.options.push(...[
        ['Get Filled Data', 'filledData'], ['List Attachment Metadata', 'attachmentMetadata'], ['Get Certificate Metadata', 'certificateMetadata'],
    ].map(([name, value]) => ({ name, value, action: name.toLowerCase() })));
    description.properties.find(p => p.name === 'agreementId').displayOptions.show.operation.push('filledData', 'attachmentMetadata', 'certificateMetadata');
    description.properties.push({ displayName: 'Participant Filter ID', name: 'viewParticipantId', type: 'string', default: '', description: 'Leave empty to include all participants', displayOptions: { show: { resource: ['agreement'], operation: ['filledData', 'attachmentMetadata'] } } }, { displayName: 'Attachment Request Filter ID', name: 'viewRequestId', type: 'string', default: '', displayOptions: { show: { resource: ['agreement'], operation: ['attachmentMetadata'] } } }, { displayName: 'Additional Filters', name: 'agreementFilters', type: 'collection', default: {}, description: 'Applied in n8n after fetching all API pages, up to the Fetch All limit. Dates are inclusive.', displayOptions: { show: { resource: ['agreement'], operation: ['list'] } }, options: [
            { displayName: 'Batch ID', name: 'batchId', type: 'string', default: '' },
            { displayName: 'Created After', name: 'createdAfter', type: 'dateTime', default: '' },
            { displayName: 'Created Before', name: 'createdBefore', type: 'dateTime', default: '' },
            { displayName: 'Participant Email', name: 'participantEmail', type: 'string', default: '', placeholder: 'name@email.com' },
            { displayName: 'Tag', name: 'tag', type: 'string', default: '' },
        ] });
}
function validateAgreementFilters(filters) {
    for (const key of ['createdAfter', 'createdBefore'])
        if (filters[key] && !Number.isFinite(Date.parse(String(filters[key]))))
            throw new Error('Additional filters require valid dates.');
    if (filters.createdAfter && filters.createdBefore && Date.parse(String(filters.createdAfter)) > Date.parse(String(filters.createdBefore)))
        throw new Error('Created After must not exceed Created Before.');
    return Object.values(filters).some(v => v !== '' && v !== undefined && v !== null);
}
function filterAgreements(rows, filters) {
    return rows.filter(row => {
        const agreement = (row.agreement || {}), participants = (row.signers || []);
        if (filters.batchId && agreement.batchId !== filters.batchId)
            return false;
        if (filters.tag && !(agreement.tags || []).includes(String(filters.tag)))
            return false;
        if (filters.participantEmail && !participants.some(p => String(p.email || '').toLowerCase() === String(filters.participantEmail).trim().toLowerCase()))
            return false;
        const created = Date.parse(String(row.createdAt || ''));
        if ((filters.createdAfter || filters.createdBefore) && !Number.isFinite(created))
            return false;
        return !(filters.createdAfter && created < Date.parse(String(filters.createdAfter)) || filters.createdBefore && created > Date.parse(String(filters.createdBefore)));
    });
}
function agreementView(agreement, operation, participantId = '', requestId = '') {
    const signers = (agreement.signers || []), configuration = (agreement.agreement || {});
    if (participantId && !signers.some(p => p.id === participantId))
        throw new Error('Participant filter does not belong to this agreement.');
    const selected = signers.filter(p => !participantId || p.id === participantId);
    if (operation === 'filledData') {
        const fields = (configuration.fields || []);
        return { agreementId: agreement.id, status: agreement.status, mergeValues: configuration.mergeValues || {}, fields: fields.filter(f => !participantId || !f.participantId || f.participantId === participantId).map(f => ({ id: f.id, type: f.type, label: f.label || null, documentId: f.documentId || null, participantId: f.participantId || null, page: f.page, configuredValue: f.value ?? null })), participants: selected.map(p => ({ id: p.id, name: p.name, status: p.status, fieldValues: p.fieldValues || {} })) };
    }
    if (operation === 'attachmentMetadata') {
        const requests = selected.flatMap(p => (p.attachmentRequests || []).filter(r => !requestId || r.id === requestId).map(r => ({ participantId: p.id, requestId: r.id, name: r.name, required: r.required === true, files: (r.files || []).map(f => ({ id: f.id, fileName: f.fileName, contentType: f.contentType, sizeBytes: f.sizeBytes, sha256: f.sha256, scanStatus: f.scanStatus, uploadedAt: f.uploadedAt })) })));
        if (requestId && !requests.length)
            throw new Error('Attachment request filter does not belong to the selected participants.');
        return { agreementId: agreement.id, requests, binaryIncluded: false };
    }
    const evidence = (agreement.evidence || {}), finalPdf = evidence.finalPdf;
    return { agreementId: agreement.id, status: agreement.status, signatureProfile: agreement.signatureProfile || configuration.signatureProfile || null, finalPdfAvailable: Boolean(finalPdf), finalPdf: finalPdf ? { sha256: finalPdf.sha256 || null, profile: finalPdf.profile || null, provider: finalPdf.provider || null, createdAt: finalPdf.createdAt || null } : null, certificate: finalPdf?.certificate || null, timestamp: finalPdf?.timestamp ? { format: finalPdf.timestamp.format || null, sha256: finalPdf.timestamp.sha256 || null, receivedAt: finalPdf.timestamp.receivedAt || null } : null, certificateAvailable: Boolean(finalPdf?.certificate) };
}
async function executeAgreementView(resource, operation, index) {
    if (resource !== 'agreement' || !['filledData', 'attachmentMetadata', 'certificateMetadata'].includes(operation))
        return undefined;
    const data = (0, GenericFunctions_1.responseData)(await GenericFunctions_1.vikaApiRequest.call(this, 'GET', '/api/v1/agreements/' + encodeURIComponent((0, GenericFunctions_1.parameter)(this, 'agreementId', index))));
    try {
        return { data: agreementView(data, operation, (0, GenericFunctions_1.parameter)(this, 'viewParticipantId', index, ''), (0, GenericFunctions_1.parameter)(this, 'viewRequestId', index, '')) };
    }
    catch (error) {
        throw new n8n_workflow_1.NodeOperationError(this.getNode(), error);
    }
}
//# sourceMappingURL=AgreementViews.js.map