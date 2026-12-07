"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VikaSignLookup = void 0;
const n8n_workflow_1 = require("n8n-workflow");
const GenericFunctions_1 = require("./GenericFunctions");
class VikaSignLookup {
    description = {
        displayName: "VIKA Sign Lookup",
        name: "vikaSignLookup",
        icon: { light: "file:vikaSign.svg", dark: "file:vikaSign.svg" },
        group: ["transform"],
        version: 1,
        subtitle: '={{$parameter["resource"] || "Events"}}',
        description: "Read-only VIKA Sign data for AI agents and workflows",
        defaults: { name: "VIKA Sign Lookup" },
        inputs: [n8n_workflow_1.NodeConnectionTypes.Main],
        outputs: [n8n_workflow_1.NodeConnectionTypes.Main],
        usableAsTool: true,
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
                options: [
                    { name: "API Key", value: "apiKey" },
                    { name: "OAuth2", value: "oAuth2" },
                ],
                default: "apiKey",
            },
            {
                displayName: "Resource",
                name: "resource",
                type: "options",
                noDataExpression: true,
                options: [
                    { name: "Agreement", value: "agreement" },
                    { name: "Contract", value: "contract" },
                    { name: "Template", value: "template" },
                    { name: "Executive Report", value: "report" },
                ],
                default: "agreement",
            },
            {
                displayName: "Operation",
                name: "operation",
                type: "options",
                noDataExpression: true,
                options: [
                    { name: "List", value: "list", action: "List records" },
                    { name: "Get", value: "get", action: "Get a record" },
                    { name: "Risk Summary", value: "riskSummary", action: "Get a risk summary" },
                    { name: "Risk With Evidence", value: "riskEvidence", action: "Get risk evidence" },
                ],
                default: "list",
                displayOptions: { hide: { resource: ["report"] } },
            },
            {
                displayName: "ID",
                name: "recordId",
                type: "string",
                default: "",
                required: true,
                displayOptions: {
                    show: { operation: ["get", "riskSummary", "riskEvidence"] },
                    hide: { resource: ["report"] },
                },
            },
            {
                displayName: "Search",
                name: "query",
                type: "string",
                default: "",
                displayOptions: {
                    show: { operation: ["list"] },
                    hide: { resource: ["report", "template"] },
                },
            },
            {
                displayName: "Page Size",
                name: "pageSize",
                type: "number",
                default: 25,
                typeOptions: { minValue: 1, maxValue: 100 },
                displayOptions: {
                    show: { operation: ["list"] },
                    hide: { resource: ["report"] },
                },
            },
            {
                displayName: "Offset",
                name: "offset",
                type: "number",
                default: 0,
                typeOptions: { minValue: 0 },
                displayOptions: {
                    show: { operation: ["list"] },
                    hide: { resource: ["report"] },
                },
            },
        ],
    };
    async execute() {
        const output = [], paths = {
            agreement: "agreements",
            contract: "contracts",
            template: "templates",
        };
        for (let i = 0; i < this.getInputData().length; i++) {
            try {
                const resource = (0, GenericFunctions_1.parameter)(this, "resource", i), operation = (0, GenericFunctions_1.parameter)(this, "operation", i, "list");
                let result;
                if (resource === "report")
                    result = await GenericFunctions_1.vikaApiRequest.call(this, "GET", "/api/v1/reports/summary");
                else if (paths[resource]) {
                    const path = `/api/v1/${paths[resource]}`;
                    if (["riskSummary", "riskEvidence"].includes(operation) && resource !== "contract")
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), "Risk Summary applies only to contracts.");
                    result = ["get", "riskSummary", "riskEvidence"].includes(operation)
                        ? await GenericFunctions_1.vikaApiRequest.call(this, "GET", `${path}/${encodeURIComponent((0, GenericFunctions_1.parameter)(this, "recordId", i)) + (operation === 'riskEvidence' ? '/risk-evidence' : '')}`)
                        : await GenericFunctions_1.vikaApiList.call(this, path, {
                            q: (0, GenericFunctions_1.parameter)(this, "query", i, ""),
                            limit: (0, GenericFunctions_1.parameter)(this, "pageSize", i, 25),
                            offset: (0, GenericFunctions_1.parameter)(this, "offset", i, 0),
                        }, false);
                    if (operation === "riskSummary") {
                        const contract = (0, GenericFunctions_1.responseData)(result);
                        result = {
                            data: {
                                id: contract.id,
                                name: contract.data?.name || null,
                                risk: contract.data?.risk || null,
                                endDate: contract.data?.endDate || null,
                                renewal: contract.data?.renewal || null,
                            },
                        };
                    }
                }
                else
                    throw new n8n_workflow_1.NodeOperationError(this.getNode(), "Unsupported read-only resource.");
                const data = (0, GenericFunctions_1.responseData)(result);
                for (const row of Array.isArray(data) ? data : [data])
                    output.push({ json: row || {}, pairedItem: { item: i } });
            }
            catch (error) {
                if (this.continueOnFail())
                    output.push({
                        json: { error: error.message },
                        pairedItem: { item: i },
                    });
                else
                    throw new n8n_workflow_1.NodeOperationError(this.getNode(), error);
            }
        }
        return [output];
    }
}
exports.VikaSignLookup = VikaSignLookup;
//# sourceMappingURL=VikaSignLookup.node.js.map