import { NodeOperationError, NodeConnectionTypes } from 'n8n-workflow';
import type { INodeTypeDescription, INodeType, IWebhookFunctions, IWebhookResponseData, IHookFunctions, ILoadOptionsFunctions } from "n8n-workflow";
import * as crypto from "node:crypto";
import { vikaApiRequest, responseData } from "./GenericFunctions";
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

class VikaSignTrigger implements INodeType {
  
  
  methods = {loadOptions: {async getEvents(this: ILoadOptionsFunctions) {
    const rows=responseData<{type:string}[]>(await vikaApiRequest.call(this,'GET','/api/v1/webhook-events/catalog'));
    return rows.map(row=>({name:row.type,value:row.type}));
  }}};
  description: INodeTypeDescription = {
      displayName: "VIKA Sign Trigger",
      name: "vikaSignTrigger",
      icon: {light: "file:vikaSign.svg",dark: "file:vikaSign.svg"},
      group: ["trigger"],
      version: 1,
subtitle: '={{$parameter["resource"] || "Events"}}',
      description: "Starts a workflow from an authenticated VIKA Sign webhook",
      defaults: { name: "VIKA Sign Trigger" },
      inputs: [],
      outputs: [NodeConnectionTypes.Main],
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
{displayName:'Resource IDs',name:'resourceIds',type:'string',default:'',description:'Comma-separated agreement IDs. Leave empty to receive all selected events in this tenant.'},
{displayName:'Workspace IDs',name:'workspaceIds',type:'string',default:'',description:'Comma-separated workspace IDs'},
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
 typeOptions: {loadOptionsMethod: "getEvents"},
          default: ["envelope.completed"],
          required: true,
        },
      ],
    };
webhookMethods = {
      default: {
        checkExists: async function (this: IHookFunctions) {
          const staticData=this.getWorkflowStaticData("node");
          if(!staticData.webhookId)return false;
          try {
            const hook=responseData(await vikaApiRequest.call(this,'GET',`/api/v1/webhooks/${encodeURIComponent(String(staticData.webhookId))}`));
            return hook.status==='active'&&hook.url===this.getNodeWebhookUrl('default');
          }catch(error){
            if(String(error.httpCode||error.statusCode)==='404')return false;
            throw new NodeOperationError(this.getNode(),error as Error);
          }
        },
        create: async function (this: IHookFunctions) {
          const staticData = this.getWorkflowStaticData("node"),
            url = this.getNodeWebhookUrl("default"),
            result = responseData(
              await vikaApiRequest.call(this, "POST", "/api/v1/webhooks", {
                name: `n8n · ${this.getWorkflow().name}`,
                url,
                events: this.getNodeParameter("events"),
                filters: {
 resourceIds: String(this.getNodeParameter('resourceIds','')).split(',').map(v=>v.trim()).filter(Boolean),
 workspaceIds: String(this.getNodeParameter('workspaceIds','')).split(',').map(v=>v.trim()).filter(Boolean),
},
payloadMode: "full",
                status: "active",
                retentionDays: 30,
                maxAttempts: 8,
              }),
            );
          if (!result || result.status !== "active")
            throw new NodeOperationError(this.getNode(), 
              String(
                (result && result.verificationError) ||
                  "VIKA Sign could not verify the n8n webhook URL.",
              ),
            );
          staticData.webhookId = result.id;
          staticData.webhookSecret = result.secret;
          return true;
        },
        delete: async function (this: IHookFunctions) {
          const staticData = this.getWorkflowStaticData("node");
          if (!staticData.webhookId) return true;
          try {
            await vikaApiRequest.call(
              this,
              "DELETE",
              `/api/v1/webhooks/${encodeURIComponent(String(staticData.webhookId))}`,
            );
          } catch(error) {
            if(String(error.httpCode)!=='404')throw new NodeOperationError(this.getNode(),error as Error);
          }
          delete staticData.webhookId;
          delete staticData.webhookSecret;
          return true;
        },
      },
    };
  async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
    const req = this.getRequestObject(),
      body = this.getBodyData();
    if (
      String(req.headers["x-vikasign-intent"] || "") === "endpoint_verification"
    )
      return { webhookResponse: { challenge: body.challenge } };
    const authentication=this.getNodeParameter('authentication','apiKey');
    const credentials=await this.getCredentials(authentication==='oAuth2'?'vikaSignOAuth2Api':'vikaSignApi');
    const staticData = this.getWorkflowStaticData("node"),
      secret = String(credentials.webhookSigningSecret || staticData.webhookSecret || ""),
      timestamp = String(req.headers["x-vikasign-timestamp"] || ""),
      signatures = String(
        req.headers["x-vikasign-signatures"] ||
          req.headers["x-vikasign-signature"] ||
          "",
      );
    if (!secret || !timestamp || !signatures)
      throw new NodeOperationError(this.getNode(), "Missing VIKA Sign webhook signature.");
    const issued = Number(timestamp);
    if (
      !/^\d{10}$/.test(timestamp) ||
      Math.abs(Date.now() / 1000 - issued) > 300
    )
      throw new NodeOperationError(this.getNode(), 
        "VIKA Sign webhook timestamp is outside the allowed five-minute window.",
      );
    if (!Buffer.isBuffer(req.rawBody))
      throw new NodeOperationError(this.getNode(), 
        "VIKA Sign webhook raw body is required for signature verification.",
      );
    const expected = crypto
        .createHmac("sha256", secret)
        .update(`${timestamp}.${req.rawBody.toString("utf8")}`)
        .digest("hex"),
      valid = signatures
        .split(",")
        .map((x) => x.trim().split("=")[1])
        .filter((value) => /^[a-f0-9]{64}$/i.test(value))
        .some((value) =>
          crypto.timingSafeEqual(
            Buffer.from(value.toLowerCase(), "hex"),
            Buffer.from(expected, "hex"),
          ),
        );
    if (!valid) throw new NodeOperationError(this.getNode(), "Invalid VIKA Sign webhook signature.");
    const eventId = String(
      req.headers["x-vikasign-event-id"] || body?.id || "",
    );
    if (!eventId) throw new NodeOperationError(this.getNode(), "Missing VIKA Sign webhook event ID.");
    const seen = (staticData.seenEvents || {}) as Record<string, number>;
    const cutoff = Date.now() - 86400000;
    for (const [id, time] of Object.entries(seen))
      if (time < cutoff) delete seen[id];
    if (seen[eventId]) return { workflowData: [] };
    seen[eventId] = Date.now();
    if (Object.keys(seen).length > 1000) {
      const oldest = Object.entries(seen)
        .sort((a, b) => a[1] - b[1])
        .slice(0, Object.keys(seen).length - 1000);
      for (const [id] of oldest) delete seen[id];
    }
    staticData.seenEvents = seen;
    return { workflowData: [this.helpers.returnJsonArray([body])] };
  }
}
export { VikaSignTrigger };
