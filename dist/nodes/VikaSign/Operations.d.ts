import type { INodeTypeDescription, IExecuteFunctions, ILoadOptionsFunctions } from "n8n-workflow";
declare function extendDescription(description: INodeTypeDescription): void;
declare function pdfBytes(this: IExecuteFunctions, index: number): Promise<Buffer>;
declare function executeExtra(this: IExecuteFunctions, resource: string, operation: string, index: number): Promise<unknown>;
declare const loadOptions: {
    getTemplates(this: ILoadOptionsFunctions): Promise<{
        name: string;
        value: string;
    }[]>;
    getTemplateKeys(this: ILoadOptionsFunctions): Promise<{
        name: string;
        value: string;
    }[]>;
    getTemplateRoles(this: ILoadOptionsFunctions): Promise<{
        name: string;
        value: string;
    }[]>;
};
export { extendDescription, executeExtra, pdfBytes, loadOptions };
