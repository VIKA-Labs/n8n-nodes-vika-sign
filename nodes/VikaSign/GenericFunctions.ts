import { NodeOperationError, NodeApiError, sleep } from 'n8n-workflow';
import type { IDataObject, IExecuteFunctions, IHookFunctions, ILoadOptionsFunctions, IHttpRequestOptions, IHttpRequestMethods } from "n8n-workflow";
export type ApiContext =
  IExecuteFunctions | IHookFunctions | ILoadOptionsFunctions;
export function parameter<T = string>(
  context: IExecuteFunctions,
  name: string,
  index: number,
  fallback?: unknown,
): T {
  return context.getNodeParameter(name, index, fallback) as T;
}
export async function vikaApiRequest(
  this: ApiContext,
  method: IHttpRequestMethods,
  path: string,
  body?: unknown,
  qs: IDataObject = {},
  headers: Record<string, string> = {},
): Promise<IDataObject> {
  const authentication = this.getNodeParameter("authentication", 0, "apiKey");
  const credentials =
    authentication === "apiKey"
      ? await this.getCredentials("vikaSignApi")
      : null;
  const baseUrl = String(credentials?.baseUrl || "https://sign.vikasign.com")
    .trim()
    .replace(/\/+$/, "");
  let origin: URL;
  try {
    origin = new URL(baseUrl);
  } catch {
    throw new NodeOperationError(this.getNode(), "VIKA Sign Base URL must be a valid HTTPS URL.");
  }
  if (
    origin.protocol !== "https:" ||
    origin.username ||
    origin.password ||
    origin.search ||
    origin.hash ||
    origin.pathname !== "/"
  )
    throw new Error(
      "VIKA Sign Base URL must be an HTTPS origin without credentials, path or query.",
    );
  const options: IHttpRequestOptions = {
    method,
    url: `${origin.origin}${path}`,
    json: true,
    qs,
    headers: { Accept: "application/json", ...headers },
  };
  if (body !== undefined) options.body = body as IDataObject;
  const safeToRetry =
    ["GET", "HEAD"].includes(method) || Boolean(headers["Idempotency-Key"]);
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return (await this.helpers.httpRequestWithAuthentication.call(
        this,
        authentication === "oAuth2" ? "vikaSignOAuth2Api" : "vikaSignApi",
        options,
      )) as IDataObject;
    } catch (error) {
      const status = Number(
        error.statusCode ||
          error.status ||
          error.response?.statusCode ||
          error.response?.status,
      );
      const retryable =
        [429, 502, 503, 504].includes(status) ||
        (!status &&
          ["ETIMEDOUT", "ECONNRESET", "EAI_AGAIN"].includes(error.code));
      if (!safeToRetry || !retryable || attempt === 2) throw new NodeApiError(this.getNode(), error);
      const seconds = Number(error.response?.headers?.["retry-after"]);
      await sleep(Number.isFinite(seconds) && seconds >= 0
            ? Math.min(5000, seconds * 1000)
            : 250 * 2 ** attempt);
    }
  }
  throw new Error("VIKA Sign request exhausted its retry attempts.");
}
export function responseData<T = IDataObject>(value: unknown): T {
  return (
    value &&
    typeof value === "object" &&
    Object.prototype.hasOwnProperty.call(value, "data")
      ? (value as IDataObject).data
      : value
  ) as T;
}
export async function vikaApiList(
  this: ApiContext,
  path: string,
  qs: IDataObject = {},
  fetchAll = false,
): Promise<IDataObject[]> {
  const limit = fetchAll
    ? 100
    : Math.min(100, Math.max(1, Number(qs.limit) || 50));
  let offset = Math.max(0, Number(qs.offset) || 0),
    pages = 0;
  const rows: IDataObject[] = [];
  do {
    const result = await vikaApiRequest.call(this, "GET", path, undefined, {
      ...qs,
      limit,
      offset,
    });
    const data = responseData<IDataObject[]>(result);
    if (!Array.isArray(data))
      throw new Error("VIKA Sign list response must contain an array.");
    rows.push(...data);
    if (!fetchAll || (result.meta as IDataObject | undefined)?.hasMore !== true)
      return rows;
    offset += limit;
    pages++;
  } while (pages < 100);
  throw new Error(
    "VIKA Sign list exceeded 100 pages. Narrow the query or use a filtered workflow.",
  );
}
export function idempotency(value: unknown): string {
  const key = String(value || "").trim();
  if (key.length < 8 || key.length > 200)
    throw new Error(
      "Idempotency Key must contain 8 to 200 characters and be reused on retries.",
    );
  return key;
}
export function visualFields(value: {fields?: IDataObject[]}): IDataObject[] {
  const fields=value.fields||[];
  for(const field of fields){
    for(const key of ['x','y','width','height']){
      const number=Number(field[key]);
      if(!Number.isFinite(number)||number<0||number>1||(['width','height'].includes(key)&&number===0))throw new Error('Visual field coordinates must be normalized between 0 and 1, with positive width and height.');
    }
    if(Number(field.x)+Number(field.width)>1||Number(field.y)+Number(field.height)>1)throw new Error('Visual field must fit inside the page.');
  }
  return fields;
}
export interface MergeValue {
  key: string;
  value: string;
}
export interface RoleBinding {
  key: string;
  name: string;
  email: string;
}
export function templateInput(parameters: {
  mode: string;
  json?: string;
  name?: string;
  values?: MergeValue[];
  roles?: RoleBinding[];
}): IDataObject {
  const source: IDataObject =
    parameters.mode === "json"
      ? JSON.parse(parameters.json || "{}")
      : {
          name: parameters.name || undefined,
          values: Object.fromEntries(
            (parameters.values || []).map((row) => [
              String(row.key || "").trim(),
              row.value,
            ]),
          ),
          roleBindings: Object.fromEntries(
            (parameters.roles || []).map((row) => [
              String(row.key || "").trim(),
              { name: row.name, email: row.email },
            ]),
          ),
        };
  if (!source || Array.isArray(source) || typeof source !== "object")
    throw new Error("Template input must be an object.");
  if (parameters.mode !== "json") {
    for (const row of parameters.values || [])
      if (!String(row.key || "").trim())
        throw new Error("Each template value needs a key.");
    for (const row of parameters.roles || [])
      if (
        !String(row.key || "").trim() ||
        !String(row.email || "").includes("@")
      )
        throw new Error("Each template role needs a key and email.");
  }
  return source;
}
