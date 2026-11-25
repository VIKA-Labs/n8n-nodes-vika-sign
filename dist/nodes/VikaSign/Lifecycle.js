"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addLifecycle = addLifecycle;
exports.lifecycle = lifecycle;
const GenericFunctions_1 = require("./GenericFunctions");
function addLifecycle(description) {
    const properties = description.properties;
    const resource = properties.find(p => p.name === 'resource');
    resource.options.push({ name: 'Obligation', value: 'obligation' }, { name: 'Renewal', value: 'renewal' });
    properties.push({ displayName: 'Operation', name: 'operation', type: 'options',
        noDataExpression: true, default: 'list', displayOptions: { show: { resource: ['obligation'] } }, options: [{ name: 'Create', value: 'create', action: 'Create an obligation' },
            { name: 'Get', value: 'get', action: 'Get an obligation' },
            { name: 'List', value: 'list', action: 'List obligations' },
            { name: 'Update', value: 'update', action: 'Update an obligation' }] }, { displayName: 'Operation', name: 'operation', type: 'options',
        noDataExpression: true, default: 'plan', displayOptions: { show: { resource: ['renewal'] } }, options: [{ name: 'Prepare Plan', value: 'plan', action: 'Prepare a renewal plan for human review' }] }, { displayName: 'Obligation ID', name: 'obligationId', type: 'string', default: '', required: true, displayOptions: { show: { resource: ['obligation'], operation: ['get', 'update'] } } }, { displayName: 'Linked Contract ID', name: 'linkedContractId', type: 'string', default: '', required: true, displayOptions: { show: { resource: ['obligation', 'renewal'], operation: ['create', 'plan'] } } }, { displayName: 'Contract Filter', name: 'obligationContractId', type: 'string', default: '', displayOptions: { show: { resource: ['obligation'], operation: ['list'] } } }, { displayName: 'Obligation Fields', name: 'obligationFields', type: 'collection', default: {}, displayOptions: { show: { resource: ['obligation'], operation: ['create', 'update'] } }, options: [{ displayName: 'Description', name: 'description', type: 'string', default: '' },
            { displayName: 'Due At', name: 'dueAt', type: 'dateTime', default: '' },
            { displayName: 'External Reference', name: 'externalId', type: 'string', default: '' },
            { displayName: 'Responsible', name: 'responsible', type: 'string', default: '' },
            { displayName: 'Status', name: 'status', type: 'options', default: 'active', options: ['active', 'open', 'in_progress', 'completed', 'cancelled'].map(value => ({ name: value, value })) },
            { displayName: 'Title', name: 'title', type: 'string', default: '' }] }, { displayName: 'Review Horizon Days', name: 'horizonDays', type: 'number', default: 180, typeOptions: { minValue: 1, maxValue: 365 }, displayOptions: { show: { resource: ['renewal'] } } }, { displayName: 'Due Before', name: 'dueBefore', type: 'dateTime', default: '', displayOptions: { show: { resource: ['obligation'], operation: ['list'] } } }, { displayName: 'API Availability', name: 'lifecycleNotice', type: 'notice', default: 'These operations require the contract lifecycle API on your VIKA server and contracts:read/write scopes. Renewal plans are provisional and require review.', displayOptions: { show: { resource: ['obligation', 'renewal'] } } });
    properties.push({ displayName: 'Idempotency Key', name: 'idempotencyKey', type: 'string', default: '', required: true, displayOptions: { show: { resource: ['obligation'], operation: ['update'] } } });
    // Sort only option menus, retaining collection field ordering and existing saved values.
    for (const p of properties) {
        if (p.type === 'options' && p.options?.every(o => 'name' in o))
            p.options.sort((a, b) => a.name.localeCompare(b.name));
    }
}
async function lifecycle(resource, operation, index) {
    const p = (name, fallback) => (0, GenericFunctions_1.parameter)(this, name, index, fallback);
    if (resource === 'renewal' && operation === 'plan')
        return GenericFunctions_1.vikaApiRequest.call(this, 'GET', '/api/v1/contracts/' + encodeURIComponent(p('linkedContractId')) + '/renewal-plan', undefined, { horizonDays: p('horizonDays', 180) });
    if (resource !== 'obligation')
        return undefined;
    if (operation === 'list')
        return GenericFunctions_1.vikaApiList.call(this, '/api/v1/obligations', { contractId: p('obligationContractId', ''), dueBefore: p('dueBefore', ''), q: p('query', ''), limit: p('pageSize', 50), offset: p('offset', 0) }, p('fetchAll', false));
    const path = '/api/v1/obligations' + (operation === 'create' ? '' : '/' + encodeURIComponent(p('obligationId')));
    if (operation === 'get')
        return GenericFunctions_1.vikaApiRequest.call(this, 'GET', path);
    const body = p('obligationFields', {});
    if (operation === 'create')
        body.contractId = p('linkedContractId');
    return GenericFunctions_1.vikaApiRequest.call(this, operation === 'create' ? 'POST' : 'PATCH', path, body, undefined, { 'Idempotency-Key': (0, GenericFunctions_1.idempotency)(p('idempotencyKey')) });
}
//# sourceMappingURL=Lifecycle.js.map