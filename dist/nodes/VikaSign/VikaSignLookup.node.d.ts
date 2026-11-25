import type { INodeTypeDescription, IExecuteFunctions, INodeExecutionData, INodeType } from "n8n-workflow";
declare class VikaSignLookup implements INodeType {
    description: INodeTypeDescription;
    execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]>;
}
export { VikaSignLookup };
