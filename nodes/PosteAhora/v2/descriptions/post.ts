import type { INodeProperties } from 'n8n-workflow';

import { limitField, locator, mediaTypeField, mediaUrlsField, platformOptions } from './shared';

const postTypeField: INodeProperties = {
	displayName: 'Post Type',
	name: 'postType',
	type: 'options',
	default: 'post',
	options: [
		{ name: 'Post', value: 'post' },
		{ name: 'Reel', value: 'reel' },
		{ name: 'Story', value: 'story' },
	],
	description: 'Reels and stories apply to Instagram and Facebook',
};

const platformSettingsField: INodeProperties = {
	displayName: 'Platform Options (JSON)',
	name: 'platformOptions',
	type: 'json',
	default: '{}',
	placeholder: 'e.g. { "pinterest": { "boardName": "Recipes" } }',
	description:
		'Settings per network. YouTube, TikTok and Pinterest need some of them. See the <a href="https://posteahora.com/docs/api">API reference</a>.',
};

const titleField: INodeProperties = {
	displayName: 'Title',
	name: 'title',
	type: 'string',
	default: '',
	description: 'Title for networks that show one',
};

export const postDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['post'] } },
		options: [
			{
				name: 'Create',
				value: 'create',
				description: 'Publish now, schedule or save a draft on one or more accounts',
				action: 'Create post',
			},
			{
				name: 'Delete',
				value: 'delete',
				description: 'Delete a post from PosteAhora',
				action: 'Delete post',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Retrieve a post with its publishing result per network',
				action: 'Get post',
			},
			{
				name: 'Get Many',
				value: 'getAll',
				description: 'Retrieve a list of posts',
				action: 'Get many posts',
			},
			{
				name: 'Publish',
				value: 'publish',
				description: 'Publish a draft or scheduled post now',
				action: 'Publish post',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Change a draft or scheduled post',
				action: 'Update post',
			},
		],
		default: 'create',
	},
	locator(
		'Post',
		'postId',
		'searchPosts',
		{ resource: ['post'], operation: ['delete', 'get', 'publish', 'update'] },
		'The post to work with',
	),
	{
		displayName: 'Account Names or IDs',
		name: 'accountIds',
		type: 'multiOptions',
		typeOptions: { loadOptionsMethod: 'getAccounts' },
		default: [],
		required: true,
		displayOptions: { show: { resource: ['post'], operation: ['create'] } },
		description:
			'Accounts to post to. Choose from the list, or specify IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
	},
	{
		displayName: 'Caption',
		name: 'caption',
		type: 'string',
		typeOptions: { rows: 4 },
		default: '',
		displayOptions: { show: { resource: ['post'], operation: ['create'] } },
		description: 'The text of the post, including any hashtags',
	},
	{
		displayName: 'When',
		name: 'status',
		type: 'options',
		default: 'draft',
		displayOptions: { show: { resource: ['post'], operation: ['create'] } },
		options: [
			{ name: 'Publish Now', value: 'published' },
			{ name: 'Save as Draft', value: 'draft' },
			{ name: 'Schedule', value: 'scheduled' },
		],
		description: 'What to do with the post',
	},
	{
		displayName: 'Scheduled At',
		name: 'scheduledAt',
		type: 'dateTime',
		default: '',
		required: true,
		displayOptions: {
			show: { resource: ['post'], operation: ['create'], status: ['scheduled'] },
		},
		description: 'When to publish. A time without an offset is read in the workflow timezone.',
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['post'], operation: ['create'] } },
		options: [
			{
				displayName: 'Captions per Platform',
				name: 'platformCaptions',
				type: 'fixedCollection',
				typeOptions: { multipleValues: true },
				placeholder: 'Add Caption',
				default: {},
				description: 'Different text for some networks. The others use Caption.',
				options: [
					{
						name: 'captions',
						displayName: 'Caption',
						values: [
							{
								displayName: 'Platform',
								name: 'platform',
								type: 'options',
								options: platformOptions,
								default: 'twitter',
								description: 'The network that gets this text',
							},
							{
								displayName: 'Caption',
								name: 'caption',
								type: 'string',
								typeOptions: { rows: 3 },
								default: '',
								description: 'The text for this network',
							},
						],
					},
				],
			},
			mediaTypeField,
			mediaUrlsField,
			platformSettingsField,
			postTypeField,
			titleField,
		],
	},
	limitField({ resource: ['post'], operation: ['getAll'] }, 200),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { resource: ['post'], operation: ['getAll'] } },
		options: [
			{
				displayName: 'Account Name or ID',
				name: 'accountId',
				type: 'options',
				typeOptions: { loadOptionsMethod: 'getAccounts' },
				default: '',
				description:
					'Return posts of this account only. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
			},
			{
				displayName: 'Platform',
				name: 'platform',
				type: 'options',
				options: platformOptions,
				default: 'instagram',
				description: 'Return posts for this network only',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				default: 'published',
				options: [
					{ name: 'Draft', value: 'draft' },
					{ name: 'Failed', value: 'failed' },
					{ name: 'Partially Published', value: 'partial_published' },
					{ name: 'Pending Approval', value: 'pending_approval' },
					{ name: 'Published', value: 'published' },
					{ name: 'Queued', value: 'queued' },
					{ name: 'Scheduled', value: 'scheduled' },
				],
				description: 'Return posts with this status only',
			},
		],
	},
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['post'], operation: ['update'] } },
		options: [
			{
				displayName: 'Caption',
				name: 'caption',
				type: 'string',
				typeOptions: { rows: 4 },
				default: '',
				description: 'The text of the post, including any hashtags',
			},
			mediaTypeField,
			mediaUrlsField,
			platformSettingsField,
			postTypeField,
			{
				displayName: 'Scheduled At',
				name: 'scheduledAt',
				type: 'dateTime',
				default: '',
				description: 'When to publish. A time without an offset is read in the workflow timezone.',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				default: 'scheduled',
				options: [
					{ name: 'Draft', value: 'draft' },
					{ name: 'Scheduled', value: 'scheduled' },
				],
				description: 'Move the post between drafts and the schedule',
			},
			titleField,
		],
	},
];
