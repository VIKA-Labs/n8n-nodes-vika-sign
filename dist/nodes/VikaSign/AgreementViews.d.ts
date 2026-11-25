import type { IDataObject, IExecuteFunctions, INodeTypeDescription } from 'n8n-workflow';
export declare function addAgreementViews(description: INodeTypeDescription): void;
export declare function validateAgreementFilters(filters: IDataObject): boolean;
export declare function filterAgreements(rows: IDataObject[], filters: IDataObject): IDataObject[];
export declare function agreementView(agreement: IDataObject, operation: string, participantId?: string, requestId?: string): IDataObject;
export declare function executeAgreementView(this: IExecuteFunctions, resource: string, operation: string, index: number): Promise<unknown>;
