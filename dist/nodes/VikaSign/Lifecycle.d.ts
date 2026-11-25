import type { IExecuteFunctions, INodeTypeDescription } from 'n8n-workflow';
export declare function addLifecycle(description: INodeTypeDescription): void;
export declare function lifecycle(this: IExecuteFunctions, resource: string, operation: string, index: number): Promise<unknown>;
