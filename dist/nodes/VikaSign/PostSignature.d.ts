import type { IExecuteFunctions, INodeTypeDescription } from 'n8n-workflow';
export declare function addPostSignature(d: INodeTypeDescription): void;
export declare function executePostSignature(this: IExecuteFunctions, resource: string, operation: string, index: number): Promise<unknown>;
