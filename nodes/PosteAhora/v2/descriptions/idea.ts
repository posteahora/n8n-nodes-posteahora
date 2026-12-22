import type { INodeProperties } from 'n8n-workflow';

import { locator, mediaUrlsField } from './shared';

const captionField: INodeProperties = {
	displayName: 'Caption',
	name: 'caption',
	type: 'string',
	typeOptions: { rows: 3 },
	default: '',
	description: 'Draft text of the idea',
};

const statusField: INodeProperties = {
	displayName: 'Status',
	name: 'status',
	type: 'options',
	default: 'unassigned',
	options: [
		{ name: 'Done', value: 'done' },
		{ name: 'In Progress', value: 'in_progress' },
		{ name: 'To Do', value: 'todo' },
		{ name: 'Unassigned', value: 'unassigned' },
	],
	description: 'The board column the idea sits in',
};

const tagsField: INodeProperties = {
	displayName: 'Tags',
	name: 'tags',
	type: 'string',
	default: '',
	placeholder: 'e.g. launch, tips',
	description: 'Tags separated by commas',
};

export const ideaDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['idea'] } },
		options: [
			{
				name: 'Create',
				value: 'create',
				description: 'Add an idea to the backlog',
				action: 'Create idea',
			},
			{
				name: 'Delete',
				value: 'delete',
				description: 'Delete an idea permanently',
				action: 'Delete idea',
			},
			{
				name: 'Get Many',
				value: 'getAll',
				description: 'Retrieve the ideas in the backlog',
				action: 'Get many ideas',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Change an idea',
				action: 'Update idea',
			},
		],
		default: 'create',
	},
	locator(
		'Idea',
		'ideaId',
		'searchIdeas',
		{ resource: ['idea'], operation: ['delete', 'update'] },
		'The idea to work with',
	),
	{
		displayName: 'Title',
		name: 'title',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. 5 hooks for launch week',
		displayOptions: { show: { resource: ['idea'], operation: ['create'] } },
		description: 'Short name of the idea',
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['idea'], operation: ['create'] } },
		options: [captionField, mediaUrlsField, statusField, tagsField],
	},
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['idea'], operation: ['update'] } },
		options: [
			captionField,
			mediaUrlsField,
			statusField,
			tagsField,
			{
				displayName: 'Title',
				name: 'title',
				type: 'string',
				default: '',
				description: 'Short name of the idea',
			},
		],
	},
];
