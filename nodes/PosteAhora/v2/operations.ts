import type { IDataObject, IExecuteFunctions } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

import { csv, posteAhoraApiRequest } from '../shared/transport';

type Result = IDataObject | IDataObject[];
type Operation = (this: IExecuteFunctions, i: number) => Promise<Result>;

function collection(this: IExecuteFunctions, name: string, i: number): IDataObject {
	return this.getNodeParameter(name, i, {}) as IDataObject;
}

function locatorId(this: IExecuteFunctions, name: string, i: number): string {
	const id = String(this.getNodeParameter(name, i, '', { extractValue: true }) ?? '').trim();
	if (!id) {
		throw new NodeOperationError(this.getNode(), `'${name}' is empty`, {
			itemIndex: i,
			description: 'Choose an entry from the list or enter an ID.',
		});
	}
	return encodeURIComponent(id);
}

function jsonObject(this: IExecuteFunctions, value: unknown, i: number): IDataObject | undefined {
	let parsed = value;
	if (typeof value === 'string') {
		if (!value.trim()) return undefined;
		try {
			parsed = JSON.parse(value);
		} catch {
			parsed = null;
		}
	}
	if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
		throw new NodeOperationError(this.getNode(), "'Platform Options (JSON)' is not a JSON object", {
			itemIndex: i,
			description:
				'Use one key per network, for example { "pinterest": { "boardName": "Recipes" } }.',
		});
	}
	return Object.keys(parsed).length ? (parsed as IDataObject) : undefined;
}

/** Turn the shared optional fields into the shape the API expects. */
function contentFields(this: IExecuteFunctions, fields: IDataObject, i: number): IDataObject {
	const body: IDataObject = { ...fields };
	if ('mediaUrls' in fields) body.mediaUrls = csv(fields.mediaUrls as string) ?? [];
	if ('tags' in fields) body.tags = csv(fields.tags as string) ?? [];
	if ('platformOptions' in fields) {
		const options = jsonObject.call(this, fields.platformOptions, i);
		if (options) body.platformOptions = options;
		else delete body.platformOptions;
	}
	return body;
}

function requireChanges(this: IExecuteFunctions, body: IDataObject, i: number): void {
	if (Object.keys(body).length) return;
	throw new NodeOperationError(this.getNode(), 'There is nothing to update', {
		itemIndex: i,
		description: "Add at least one field under 'Update Fields'.",
	});
}

const accountsByRun = new WeakMap<IExecuteFunctions, IDataObject[]>();

/** The accounts of the workspace, requested once per run however many items there are. */
async function workspaceAccounts(this: IExecuteFunctions, i: number): Promise<IDataObject[]> {
	let accounts = accountsByRun.get(this);
	if (!accounts) {
		const response = await posteAhoraApiRequest.call(this, 'GET', '/accounts', {}, {}, i);
		accounts = (response.accounts as IDataObject[]) ?? [];
		accountsByRun.set(this, accounts);
	}
	return accounts;
}

async function accountMappings(this: IExecuteFunctions, i: number): Promise<IDataObject[]> {
	const value = this.getNodeParameter('accountIds', i, []) as string[] | string;
	const ids = Array.isArray(value) ? value : (csv(value) ?? []);
	if (!ids.length) {
		throw new NodeOperationError(this.getNode(), 'No account is selected', {
			itemIndex: i,
			description: "Choose at least one account under 'Account Names or IDs'.",
		});
	}
	const accounts = await workspaceAccounts.call(this, i);
	return ids.map((id) => {
		const account = accounts.find((candidate) => candidate.id === id);
		if (!account) {
			throw new NodeOperationError(this.getNode(), `Account '${id}' is not in this workspace`, {
				itemIndex: i,
				description: 'Get the current IDs with the Account > Get Many operation.',
			});
		}
		return { platform: account.platform, accountId: id };
	});
}

const deletePath = (path: string, parameter: string): Operation =>
	async function (i) {
		const id = locatorId.call(this, parameter, i);
		await posteAhoraApiRequest.call(this, 'DELETE', `${path}/${id}`, {}, {}, i);
		return { deleted: true };
	};

export const operations: Record<string, Record<string, Operation>> = {
	account: {
		async getAll(i) {
			const response = await posteAhoraApiRequest.call(this, 'GET', '/accounts', {}, {}, i);
			return (response.accounts as IDataObject[]) ?? [];
		},
	},

	analytics: {
		async getPerformance(i) {
			const qs = {
				period: this.getNodeParameter('period', i) as string,
				...collection.call(this, 'filters', i),
			};
			return await posteAhoraApiRequest.call(this, 'GET', '/analytics', {}, qs, i);
		},
		async getBestTimes(i) {
			const qs = { timezone: this.getTimezone(), ...collection.call(this, 'filters', i) };
			return await posteAhoraApiRequest.call(this, 'GET', '/best-times', {}, qs, i);
		},
	},

	idea: {
		async create(i) {
			const body = {
				title: this.getNodeParameter('title', i) as string,
				...contentFields.call(this, collection.call(this, 'additionalFields', i), i),
			};
			const response = await posteAhoraApiRequest.call(this, 'POST', '/ideas', body, {}, i);
			return (response.idea as IDataObject) ?? response;
		},
		delete: deletePath('/ideas', 'ideaId'),
		async getAll(i) {
			const response = await posteAhoraApiRequest.call(this, 'GET', '/ideas', {}, {}, i);
			return (response.ideas as IDataObject[]) ?? [];
		},
		async update(i) {
			const id = locatorId.call(this, 'ideaId', i);
			const body = contentFields.call(this, collection.call(this, 'updateFields', i), i);
			requireChanges.call(this, body, i);
			const response = await posteAhoraApiRequest.call(this, 'PATCH', `/ideas/${id}`, body, {}, i);
			return (response.idea as IDataObject) ?? response;
		},
	},

	inbox: {
		async getAll(i) {
			const { unread, ...filters } = collection.call(this, 'filters', i);
			const qs: IDataObject = { limit: this.getNodeParameter('limit', i) as number, ...filters };
			if (!qs.accountId) delete qs.accountId;
			if (unread) qs.unread = 'true';
			const response = await posteAhoraApiRequest.call(this, 'GET', '/inbox', {}, qs, i);
			return (response.items as IDataObject[]) ?? [];
		},
		async getConversation(i) {
			const qs = {
				accountId: decodeURIComponent(locatorId.call(this, 'accountId', i)),
				peerId: this.getNodeParameter('peerId', i) as string,
			};
			return await posteAhoraApiRequest.call(this, 'GET', '/inbox/conversation', {}, qs, i);
		},
		async replyToComment(i) {
			const body = {
				accountId: decodeURIComponent(locatorId.call(this, 'accountId', i)),
				commentId: this.getNodeParameter('commentId', i) as string,
				text: this.getNodeParameter('text', i) as string,
			};
			return await posteAhoraApiRequest.call(this, 'POST', '/inbox/comment-replies', body, {}, i);
		},
		async sendMessage(i) {
			const body = {
				accountId: decodeURIComponent(locatorId.call(this, 'accountId', i)),
				peerId: this.getNodeParameter('peerId', i) as string,
				text: this.getNodeParameter('text', i) as string,
			};
			return await posteAhoraApiRequest.call(this, 'POST', '/inbox/messages', body, {}, i);
		},
	},

	media: {
		async getAll(i) {
			const { unused, ...filters } = collection.call(this, 'filters', i);
			const qs: IDataObject = { limit: this.getNodeParameter('limit', i) as number, ...filters };
			if (unused) qs.unused = 'true';
			const response = await posteAhoraApiRequest.call(this, 'GET', '/media', {}, qs, i);
			return (response.items as IDataObject[]) ?? [];
		},
		async importUrl(i) {
			const body = { url: this.getNodeParameter('url', i) as string };
			return await posteAhoraApiRequest.call(this, 'POST', '/media/import-url', body, {}, i);
		},
		async upload(i) {
			const field = this.getNodeParameter('binaryPropertyName', i) as string;
			const file = this.helpers.assertBinaryData(i, field);
			const buffer = await this.helpers.getBinaryDataBuffer(i, field);
			const ticket = await posteAhoraApiRequest.call(
				this,
				'POST',
				'/media/upload-url',
				{ filename: file.fileName, contentType: file.mimeType, sizeBytes: buffer.length },
				{},
				i,
			);
			// The signed URL is the credential, so the API key is not sent with the file.
			await this.helpers.httpRequest({
				method: 'PUT',
				url: ticket.uploadUrl as string,
				body: buffer,
				headers: { 'Content-Type': file.mimeType },
			});
			return { publicUrl: ticket.publicUrl };
		},
	},

	post: {
		async create(i) {
			const status = this.getNodeParameter('status', i) as string;
			const { platformCaptions, ...fields } = collection.call(this, 'additionalFields', i);
			const captions = ((platformCaptions as IDataObject)?.captions as IDataObject[]) ?? [];
			const body: IDataObject = {
				caption: this.getNodeParameter('caption', i, '') as string,
				status,
				accountMappings: await accountMappings.call(this, i),
				...contentFields.call(this, fields, i),
			};
			if (captions.length) {
				body.platformCaptions = Object.fromEntries(
					captions.map(({ platform, caption }) => [platform, caption]),
				);
			}
			if (status === 'scheduled') {
				body.scheduledAt = this.getNodeParameter('scheduledAt', i) as string;
				body.timezone = this.getTimezone();
			}
			return await posteAhoraApiRequest.call(this, 'POST', '/posts', body, {}, i);
		},
		delete: deletePath('/posts', 'postId'),
		async get(i) {
			const id = locatorId.call(this, 'postId', i);
			const response = await posteAhoraApiRequest.call(this, 'GET', `/posts/${id}`, {}, {}, i);
			return (response.post as IDataObject) ?? response;
		},
		async getAll(i) {
			const qs: IDataObject = {
				limit: this.getNodeParameter('limit', i) as number,
				...collection.call(this, 'filters', i),
			};
			if (!qs.accountId) delete qs.accountId;
			const response = await posteAhoraApiRequest.call(this, 'GET', '/posts', {}, qs, i);
			return (response.posts as IDataObject[]) ?? [];
		},
		async publish(i) {
			const id = locatorId.call(this, 'postId', i);
			return await posteAhoraApiRequest.call(this, 'POST', `/posts/${id}/publish`, {}, {}, i);
		},
		async update(i) {
			const id = locatorId.call(this, 'postId', i);
			const body = contentFields.call(this, collection.call(this, 'updateFields', i), i);
			requireChanges.call(this, body, i);
			if (body.scheduledAt) body.timezone = this.getTimezone();
			// Keep the network settings that this update does not mention.
			if (body.platformOptions) body.platformOptionsMode = 'merge';
			const response = await posteAhoraApiRequest.call(this, 'PATCH', `/posts/${id}`, body, {}, i);
			return (response.post as IDataObject) ?? response;
		},
	},
};
