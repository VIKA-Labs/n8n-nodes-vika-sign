import type { INodeTypeDescription, INodeType, IWebhookFunctions, IWebhookResponseData, IHookFunctions, ILoadOptionsFunctions } from "n8n-workflow";
declare class VikaSignTrigger implements INodeType {
    methods: {
        loadOptions: {
            getEvents(this: ILoadOptionsFunctions): Promise<{
                name: string;
                value: string;
            }[]>;
        };
    };
    description: INodeTypeDescription;
    webhookMethods: {
        default: {
            checkExists: (this: IHookFunctions) => Promise<boolean>;
            create: (this: IHookFunctions) => Promise<boolean>;
            delete: (this: IHookFunctions) => Promise<boolean>;
        };
    };
    webhook(this: IWebhookFunctions): Promise<IWebhookResponseData>;
}
export { VikaSignTrigger };
