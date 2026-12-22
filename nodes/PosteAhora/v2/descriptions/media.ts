import type { INodeProperties } from 'n8n-workflow';

import { limitField } from './shared';

export const mediaDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['media'] } },
		options: [
			{
				name: 'Get Many',
				value: 'getAll',
				description: 'Retrieve the files in the media library',
				action: 'Get many media files',
			},
			{
				name: 'Import From URL',
				value: 'importUrl',
				description: 'Copy a file from a public link into the media library',
				action: 'Import media from URL',
			},
			{
				name: 'Upload',
				value: 'upload',
				description: 'Upload a file from a previous node and get a link to use in a post',
				action: 'Upload media',
			},
		],
		default: 'upload',
	},
	{
		displayName: 'Input Binary Field',
		name: 'binaryPropertyName',
		type: 'string',
		default: 'data',
		required: true,
		displayOptions: { show: { resource: ['media'], operation: ['upload'] } },
		hint: 'The name of the input binary field containing the file to be uploaded',
	},
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. https://example.com/photo.jpg',
		displayOptions: { show: { resource: ['media'], operation: ['importUrl'] } },
		description: 'Public link to the image or video',
	},
	limitField({ resource: ['media'], operation: ['getAll'] }, 200),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { resource: ['media'], operation: ['getAll'] } },
		options: [
			{
				displayName: 'Kind',
				name: 'kind',
				type: 'options',
				default: 'image',
				options: [
					{ name: 'Image', value: 'image' },
					{ name: 'Video', value: 'video' },
				],
				description: 'Return only images or only videos',
			},
			{
				displayName: 'Unused Only',
				name: 'unused',
				type: 'boolean',
				default: true,
				description: 'Whether to return only files that no post or idea uses',
			},
		],
	},
];
