import type { INodeProperties } from 'n8n-workflow';

import { platformOptions } from './shared';

export const analyticsDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['analytics'] } },
		options: [
			{
				name: 'Get Best Times',
				value: 'getBestTimes',
				description: 'Retrieve the best times to post, based on your past results',
				action: 'Get best times to post',
			},
			{
				name: 'Get Performance',
				value: 'getPerformance',
				description: 'Retrieve views, likes, comments and other metrics',
				action: 'Get performance',
			},
		],
		default: 'getPerformance',
	},
	{
		displayName: 'Period',
		name: 'period',
		type: 'options',
		default: '30d',
		displayOptions: { show: { resource: ['analytics'], operation: ['getPerformance'] } },
		options: [
			{ name: 'All Time', value: 'all' },
			{ name: 'Last 30 Days', value: '30d' },
			{ name: 'Last 7 Days', value: '7d' },
			{ name: 'Last 90 Days', value: '90d' },
		],
		description: 'The time range to report on',
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { resource: ['analytics'] } },
		options: [
			{
				displayName: 'Platform',
				name: 'platform',
				type: 'options',
				options: platformOptions,
				default: 'instagram',
				description: 'Return results for this network only',
			},
		],
	},
];
