import type { INodeProperties } from 'n8n-workflow';

import { limitField, locator } from './shared';

export const inboxDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['inbox'] } },
		options: [
			{
				name: 'Get Conversation',
				value: 'getConversation',
				description: 'Retrieve the messages exchanged with one person',
				action: 'Get conversation',
			},
			{
				name: 'Get Many',
				value: 'getAll',
				description: 'Retrieve recent comments and direct messages',
				action: 'Get many inbox items',
			},
			{
				name: 'Reply to Comment',
				value: 'replyToComment',
				description: 'Post a public reply under a comment',
				action: 'Reply to comment',
			},
			{
				name: 'Send Message',
				value: 'sendMessage',
				description: 'Send a direct message in an existing conversation',
				action: 'Send message',
			},
		],
		default: 'getAll',
	},
	locator(
		'Account',
		'accountId',
		'searchAccounts',
		{
			resource: ['inbox'],
			operation: ['getConversation', 'replyToComment', 'sendMessage'],
		},
		'The connected account that received the comment or message',
	),
	{
		displayName: 'Person ID',
		name: 'peerId',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: { resource: ['inbox'], operation: ['getConversation', 'sendMessage'] },
		},
		description: 'The peerId of a message returned by Get Many',
	},
	{
		displayName: 'Comment ID',
		name: 'commentId',
		type: 'string',
		default: '',
		required: true,
		displayOptions: { show: { resource: ['inbox'], operation: ['replyToComment'] } },
		description: 'The commentId of a comment returned by Get Many',
	},
	{
		displayName: 'Text',
		name: 'text',
		type: 'string',
		typeOptions: { rows: 3 },
		default: '',
		required: true,
		displayOptions: { show: { resource: ['inbox'], operation: ['replyToComment', 'sendMessage'] } },
		description:
			'What to send. Instagram and Facebook accept a direct message only within 24 hours of the last message from the person.',
	},
	limitField({ resource: ['inbox'], operation: ['getAll'] }, 100),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { resource: ['inbox'], operation: ['getAll'] } },
		options: [
			{
				displayName: 'Account Name or ID',
				name: 'accountId',
				type: 'options',
				typeOptions: { loadOptionsMethod: 'getAccounts' },
				default: '',
				description:
					'Return items of this account only. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
			},
			{
				displayName: 'Type',
				name: 'type',
				type: 'options',
				default: 'comment',
				options: [
					{ name: 'Comments', value: 'comment' },
					{ name: 'Direct Messages', value: 'dm' },
				],
				description: 'Return only comments or only direct messages',
			},
			{
				displayName: 'Unread Only',
				name: 'unread',
				type: 'boolean',
				default: true,
				description: 'Whether to return only conversations with unread messages',
			},
		],
	},
];
