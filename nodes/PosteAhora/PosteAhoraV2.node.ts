import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

import { accountDescription } from './v2/descriptions/account';
import { analyticsDescription } from './v2/descriptions/analytics';
import { ideaDescription } from './v2/descriptions/idea';
import { inboxDescription } from './v2/descriptions/inbox';
import { mediaDescription } from './v2/descriptions/media';
import { postDescription } from './v2/descriptions/post';
import { listSearch, loadOptions } from './v2/methods';
import { operations } from './v2/operations';

export class PosteAhoraV2 implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'PosteAhora',
		name: 'posteAhora',
		icon: {
			light: 'file:../../icons/posteahora.svg',
			dark: 'file:../../icons/posteahora.dark.svg',
		},
		group: ['output'],
		description: 'Schedule and publish social posts, read analytics and answer your audience',
		version: 2,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		defaults: { name: 'PosteAhora' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'posteAhoraApi', required: true }],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Account', value: 'account' },
					{ name: 'Analytics', value: 'analytics' },
					{ name: 'Idea', value: 'idea' },
					{ name: 'Inbox', value: 'inbox' },
					{ name: 'Media', value: 'media' },
					{ name: 'Post', value: 'post' },
				],
				default: 'post',
			},
			...accountDescription,
			...analyticsDescription,
			...ideaDescription,
			...inboxDescription,
			...mediaDescription,
			...postDescription,
		],
	};

	methods = { loadOptions, listSearch };

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;

		for (let i = 0; i < items.length; i++) {
			try {
				const result = await operations[resource][operation].call(this, i);
				for (const json of Array.isArray(result) ? result : [result]) {
					returnData.push({ json, pairedItem: { item: i } });
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: i },
					});
					continue;
				}
				if (error instanceof NodeApiError) {
					throw new NodeApiError(this.getNode(), error as unknown as JsonObject);
				}
				throw new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
