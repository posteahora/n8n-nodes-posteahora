import type {
	IDataObject,
	ILoadOptionsFunctions,
	INodeListSearchResult,
	INodePropertyOptions,
} from 'n8n-workflow';

import { posteAhoraApiRequest } from '../shared/transport';

async function connectedAccounts(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const response = await posteAhoraApiRequest.call(this, 'GET', '/accounts');
	return ((response.accounts as IDataObject[]) ?? [])
		.filter((account) => account.is_connected !== false)
		.map((account) => ({
			name: `${String(account.platform_username ?? account.id)} (${String(account.platform)})`,
			value: String(account.id),
		}));
}

function search(results: INodePropertyOptions[], filter?: string): INodeListSearchResult {
	const needle = (filter ?? '').toLowerCase();
	return {
		results: results.filter(({ name }) => name.toLowerCase().includes(needle)),
	};
}

function label(row: IDataObject): string {
	const text = String(row.title || row.caption || 'Untitled')
		.replace(/\s+/g, ' ')
		.trim();
	return text.length > 60 ? `${text.slice(0, 60)}…` : text;
}

export const loadOptions = {
	getAccounts: connectedAccounts,
};

export const listSearch = {
	async searchAccounts(this: ILoadOptionsFunctions, filter?: string) {
		return search(await connectedAccounts.call(this), filter);
	},

	async searchPosts(this: ILoadOptionsFunctions, filter?: string) {
		const response = await posteAhoraApiRequest.call(this, 'GET', '/posts', {}, { limit: 200 });
		const posts = ((response.posts as IDataObject[]) ?? []).map((post) => ({
			name: `${label(post)} (${String(post.status)})`,
			value: String(post.id),
		}));
		return search(posts, filter);
	},

	async searchIdeas(this: ILoadOptionsFunctions, filter?: string) {
		const response = await posteAhoraApiRequest.call(this, 'GET', '/ideas');
		const ideas = ((response.ideas as IDataObject[]) ?? []).map((idea) => ({
			name: label(idea),
			value: String(idea.id),
		}));
		return search(ideas, filter);
	},
};
