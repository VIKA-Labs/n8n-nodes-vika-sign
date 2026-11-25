import type { IExecuteFunctions, INodeTypeDescription } from 'n8n-workflow';
export declare function addPublicArtifacts(description: INodeTypeDescription): void;
export declare function executePublicArtifact(this: IExecuteFunctions, resource: string, operation: string, index: number): Promise<unknown>;
