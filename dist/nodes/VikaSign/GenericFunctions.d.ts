import type { IDataObject, IExecuteFunctions, IHookFunctions, ILoadOptionsFunctions, IHttpRequestMethods } from "n8n-workflow";
export type ApiContext = IExecuteFunctions | IHookFunctions | ILoadOptionsFunctions;
export declare function parameter<T = string>(context: IExecuteFunctions, name: string, index: number, fallback?: unknown): T;
export declare function vikaApiRequest(this: ApiContext, method: IHttpRequestMethods, path: string, body?: unknown, qs?: IDataObject, headers?: Record<string, string>): Promise<IDataObject>;
export declare function responseData<T = IDataObject>(value: unknown): T;
export declare function vikaApiList(this: ApiContext, path: string, qs?: IDataObject, fetchAll?: boolean): Promise<IDataObject[]>;
export declare function idempotency(value: unknown): string;
export declare function visualFields(value: {
    fields?: IDataObject[];
}): IDataObject[];
export interface MergeValue {
    key: string;
    value: string;
}
export interface RoleBinding {
    key: string;
    name: string;
    email: string;
}
export declare function templateInput(parameters: {
    mode: string;
    json?: string;
    name?: string;
    values?: MergeValue[];
    roles?: RoleBinding[];
}): IDataObject;
