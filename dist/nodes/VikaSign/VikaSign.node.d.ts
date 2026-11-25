import type { INodeTypeDescription, IExecuteFunctions, INodeExecutionData, INodeType } from "n8n-workflow";
declare class VikaSign implements INodeType {
    description: INodeTypeDescription;
    methods: {
        loadOptions: {
            getTemplates(this: import("n8n-workflow").ILoadOptionsFunctions): Promise<{
                name: string;
                value: string;
            }[]>;
            getTemplateKeys(this: import("n8n-workflow").ILoadOptionsFunctions): Promise<{
                name: string;
                value: string;
            }[]>;
            getTemplateRoles(this: import("n8n-workflow").ILoadOptionsFunctions): Promise<{
                name: string;
                value: string;
            }[]>;
        };
    };
    constructor();
    execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]>;
}
export { VikaSign };
