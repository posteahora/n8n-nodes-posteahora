import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

import { csv, posteAhoraApiRequest } from './shared/transport';

/**
 * An optional field from its collection. Workflows saved before 1.0.1 hold it in
 * a top-level field of its own, now hidden, which counts until the new one is set.
 */
function optional(
	this: IExecuteFunctions,
	i: number,
	collection: string,
	name: string,
	savedAs = name,
): string {
	const fields = this.getNodeParameter(collection, i, {}) as IDataObject;
	if (name in fields) return (fields[name] as string) ?? '';
	return this.getNodeParameter(savedAs, i, '') as string;
}

/** The 0.1.x node, kept so that workflows saved with it run unchanged. */
export class PosteAhoraV1 implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'PosteAhora',
		name: 'posteAhora',
		icon: {
			light: 'file:../../icons/posteahora.svg',
			dark: 'file:../../icons/posteahora.dark.svg',
		},
		group: ['output'],
		description: 'Schedule and publish social posts, read analytics and answer your audience',
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		defaults: { name: 'PosteAhora' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'posteAhoraApi', required: true }],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Create Idea',
						value: 'createIdea',
						description: 'Add an idea to the backlog',
						action: 'Create an idea',
					},
					{
						name: 'Create Post',
						value: 'createPost',
						description: 'Publish now, schedule, or draft a post',
						action: 'Create a post',
					},
					{
						name: 'Get Accounts',
						value: 'getAccounts',
						description:
							"List the credential's workspace connected social accounts (call first to get account IDs)",
						action: 'List connected social accounts',
					},
					{
						name: 'Get Analytics',
						value: 'getAnalytics',
						description: 'Read performance metrics across platforms',
						action: 'Get analytics',
					},
					{
						name: 'Get Posts',
						value: 'getPosts',
						description: "List your workspace's posts",
						action: 'List posts',
					},
				],
				default: 'getAccounts',
			},

			// ---- Create Post -------------------------------------------------
			{
				displayName: 'Caption',
				name: 'caption',
				type: 'hidden',
				default: '',
				displayOptions: { show: { operation: ['createPost'] } },
			},
			{
				displayName: 'Channels',
				name: 'channels',
				type: 'fixedCollection',
				typeOptions: { multipleValues: true },
				default: {},
				placeholder: 'Add Channel',
				displayOptions: { show: { operation: ['createPost'] } },
				description: 'Which connected accounts to post to (from Get Accounts)',
				options: [
					{
						name: 'channel',
						displayName: 'Channel',
						values: [
							{
								displayName: 'Platform',
								name: 'platform',
								type: 'string',
								default: '',
								placeholder:
									'instagram, twitter, linkedin, threads, facebook, tiktok, google_business…',
							},
							{
								displayName: 'Account ID',
								name: 'accountId',
								type: 'string',
								default: '',
								description: 'The account ID from Get Accounts',
							},
						],
					},
				],
			},
			{
				displayName: 'When',
				name: 'status',
				type: 'options',
				required: true,
				default: 'draft',
				displayOptions: { show: { operation: ['createPost'] } },
				options: [
					{ name: 'Draft', value: 'draft' },
					{ name: 'Schedule', value: 'scheduled' },
					{ name: 'Publish Now', value: 'published' },
				],
			},
			{
				displayName: 'Scheduled At',
				name: 'scheduledAt',
				type: 'dateTime',
				default: '',
				required: true,
				displayOptions: { show: { operation: ['createPost'], status: ['scheduled'] } },
				description: 'Future time to publish (ISO 8601)',
			},
			{
				displayName:
					'This node was saved with a caption in the old layout. It is still used until you add the same field below.',
				name: 'postCaptionNotice',
				type: 'notice',
				default: '',
				displayOptions: { show: { operation: ['createPost'] }, hide: { caption: [''] } },
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { operation: ['createPost'] } },
				options: [
					{
						displayName: 'Caption',
						name: 'caption',
						type: 'string',
						typeOptions: { rows: 3 },
						default: '',
						description: 'The post text',
					},
					{
						displayName: 'Hashtags',
						name: 'hashtags',
						type: 'string',
						default: '',
						description: 'Comma-separated',
					},
					{
						displayName: 'Media Type',
						name: 'mediaType',
						type: 'options',
						default: 'image',
						options: [
							{ name: 'Image', value: 'image' },
							{ name: 'Video', value: 'video' },
						],
					},
					{
						displayName: 'Media URLs',
						name: 'mediaUrls',
						type: 'string',
						default: '',
						description: 'Comma-separated public URLs',
					},
					{
						displayName: 'Post Type',
						name: 'postType',
						type: 'options',
						default: 'post',
						options: [
							{ name: 'Post', value: 'post' },
							{ name: 'Reel', value: 'reel' },
							{ name: 'Story', value: 'story' },
						],
					},
					{ displayName: 'Title', name: 'title', type: 'string', default: '' },
				],
			},

			// ---- Create Idea -------------------------------------------------
			{
				displayName: 'Title',
				name: 'title',
				type: 'hidden',
				default: '',
				displayOptions: { show: { operation: ['createIdea'] } },
			},
			{
				displayName: 'Caption',
				name: 'caption',
				type: 'hidden',
				default: '',
				displayOptions: { show: { operation: ['createIdea'] } },
			},
			{
				displayName: 'Tags',
				name: 'tags',
				type: 'hidden',
				default: '',
				displayOptions: { show: { operation: ['createIdea'] } },
			},
			{
				displayName:
					'This node was saved with a title in the old layout. It is still used until you add the same field below.',
				name: 'ideaTitleNotice',
				type: 'notice',
				default: '',
				displayOptions: { show: { operation: ['createIdea'] }, hide: { title: [''] } },
			},
			{
				displayName:
					'This node was saved with a caption in the old layout. It is still used until you add the same field below.',
				name: 'ideaCaptionNotice',
				type: 'notice',
				default: '',
				displayOptions: { show: { operation: ['createIdea'] }, hide: { caption: [''] } },
			},
			{
				displayName:
					'This node was saved with a tag list in the old layout. It is still used until you add the same field below.',
				name: 'ideaTagsNotice',
				type: 'notice',
				default: '',
				displayOptions: { show: { operation: ['createIdea'] }, hide: { tags: [''] } },
			},
			{
				displayName: 'Additional Fields',
				name: 'ideaFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { operation: ['createIdea'] } },
				options: [
					{
						displayName: 'Caption',
						name: 'caption',
						type: 'string',
						typeOptions: { rows: 3 },
						default: '',
					},
					{
						displayName: 'Tags',
						name: 'tags',
						type: 'string',
						default: '',
						description: 'Comma-separated',
					},
					{
						displayName: 'Title',
						name: 'title',
						type: 'string',
						default: '',
					},
				],
			},

			// ---- Get Posts ---------------------------------------------------
			{
				displayName: 'Status',
				name: 'postStatus',
				type: 'hidden',
				default: '',
				displayOptions: { show: { operation: ['getPosts'] } },
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				description: 'Max number of results to return',
				typeOptions: { minValue: 1, maxValue: 200 },
				default: 50,
				displayOptions: { show: { operation: ['getPosts'] } },
			},
			{
				displayName:
					'This node was saved with a status in the old layout. It is still used until you add the same field below.',
				name: 'postStatusNotice',
				type: 'notice',
				default: '',
				displayOptions: { show: { operation: ['getPosts'] }, hide: { postStatus: [''] } },
			},
			{
				displayName: 'Filters',
				name: 'postFilters',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: { show: { operation: ['getPosts'] } },
				options: [
					{
						displayName: 'Status',
						name: 'status',
						type: 'string',
						default: '',
						description: 'Draft, scheduled, queued, published or failed',
					},
				],
			},

			// ---- Get Analytics ----------------------------------------------
			{
				displayName: 'Period',
				name: 'period',
				type: 'options',
				required: true,
				default: '30d',
				displayOptions: { show: { operation: ['getAnalytics'] } },
				options: [
					{ name: 'Last 7 Days', value: '7d' },
					{ name: 'Last 30 Days', value: '30d' },
					{ name: 'Last 90 Days', value: '90d' },
					{ name: 'All Time', value: 'all' },
				],
			},
			{
				displayName: 'Platform',
				name: 'platform',
				type: 'hidden',
				default: '',
				displayOptions: { show: { operation: ['getAnalytics'] } },
			},
			{
				displayName:
					'This node was saved with a platform in the old layout. It is still used until you add the same field below.',
				name: 'platformNotice',
				type: 'notice',
				default: '',
				displayOptions: { show: { operation: ['getAnalytics'] }, hide: { platform: [''] } },
			},
			{
				displayName: 'Filters',
				name: 'analyticsFilters',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: { show: { operation: ['getAnalytics'] } },
				options: [
					{
						displayName: 'Platform',
						name: 'platform',
						type: 'string',
						default: '',
						description: 'One network, e.g. instagram',
					},
				],
			},
		],
		usableAsTool: true,
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const operation = this.getNodeParameter('operation', 0) as string;

		for (let i = 0; i < items.length; i++) {
			try {
				const paired = { item: i };

				if (operation === 'getAccounts') {
					const res = await posteAhoraApiRequest.call(this, 'GET', '/accounts');
					for (const account of (res.accounts as IDataObject[]) ?? []) {
						returnData.push({ json: account, pairedItem: paired });
					}
				} else if (operation === 'getPosts') {
					const qs: IDataObject = {};
					const status = optional.call(this, i, 'postFilters', 'status', 'postStatus');
					if (status) qs.status = status;
					qs.limit = this.getNodeParameter('limit', i, 50) as number;
					const res = await posteAhoraApiRequest.call(this, 'GET', '/posts', {}, qs);
					for (const post of (res.posts as IDataObject[]) ?? []) {
						returnData.push({ json: post, pairedItem: paired });
					}
				} else if (operation === 'getAnalytics') {
					const qs: IDataObject = { period: this.getNodeParameter('period', i, '30d') as string };
					const platform = optional.call(this, i, 'analyticsFilters', 'platform');
					if (platform) qs.platform = platform;
					const res = await posteAhoraApiRequest.call(this, 'GET', '/analytics', {}, qs);
					returnData.push({ json: res as IDataObject, pairedItem: paired });
				} else if (operation === 'createIdea') {
					const body: IDataObject = {
						title: optional.call(this, i, 'ideaFields', 'title'),
						caption: optional.call(this, i, 'ideaFields', 'caption'),
						tags: csv(optional.call(this, i, 'ideaFields', 'tags')),
					};
					const res = await posteAhoraApiRequest.call(this, 'POST', '/ideas', body);
					returnData.push({
						json: (res.idea as IDataObject) ?? (res as IDataObject),
						pairedItem: paired,
					});
				} else if (operation === 'createPost') {
					const status = this.getNodeParameter('status', i, 'draft') as string;
					const channels = this.getNodeParameter('channels', i, {}) as IDataObject;
					const channelList = (channels.channel as IDataObject[]) ?? [];
					const accountMappings = channelList.map((c) => ({
						platform: c.platform,
						accountId: c.accountId,
					}));
					const add = this.getNodeParameter('additionalFields', i, {}) as IDataObject;

					const body: IDataObject = {
						caption: optional.call(this, i, 'additionalFields', 'caption'),
						accountMappings,
						status,
						title: (add.title as string) || undefined,
						mediaUrls: csv(add.mediaUrls as string),
						mediaType: (add.mediaType as string) || undefined,
						postType: (add.postType as string) || undefined,
						hashtags: csv(add.hashtags as string),
					};
					if (status === 'scheduled') {
						body.scheduledAt = this.getNodeParameter('scheduledAt', i) as string;
					}
					const res = await posteAhoraApiRequest.call(this, 'POST', '/posts', body);
					returnData.push({ json: res as IDataObject, pairedItem: paired });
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
