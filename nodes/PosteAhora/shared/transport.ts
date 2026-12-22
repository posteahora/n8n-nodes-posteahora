import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError } from 'n8n-workflow';

const DEFAULT_BASE_URL = 'https://api.posteahora.com/functions/v1/api';

/** The API explains every refusal in `error`, which says more than the status code. */
function apiMessage(error: unknown): string | undefined {
	const { response, context } = error as {
		response?: { data?: unknown; body?: unknown };
		context?: { data?: unknown };
	};
	for (const payload of [response?.data, response?.body, context?.data]) {
		const message = (payload as { error?: unknown } | undefined)?.error;
		if (typeof message === 'string' && message) return message;
	}
	return undefined;
}

/** Authenticated request against the PosteAhora public REST API. */
export async function posteAhoraApiRequest(
	this: IExecuteFunctions | ILoadOptionsFunctions,
	method: IHttpRequestMethods,
	resource: string,
	body: IDataObject = {},
	qs: IDataObject = {},
	itemIndex?: number,
): Promise<IDataObject> {
	const credentials = await this.getCredentials('posteAhoraApi');
	const baseURL = ((credentials.baseUrl as string) || DEFAULT_BASE_URL).replace(/\/+$/, '');

	const options: IHttpRequestOptions = { baseURL, method, url: resource, json: true };
	if (Object.keys(body).length) options.body = body;
	if (Object.keys(qs).length) options.qs = qs;

	try {
		return (await this.helpers.httpRequestWithAuthentication.call(
			this,
			'posteAhoraApi',
			options,
		)) as IDataObject;
	} catch (error) {
		// n8n may hand over a NodeApiError already, and wrapping one ignores new options.
		const apiError = new NodeApiError(this.getNode(), error as JsonObject, { itemIndex });
		const message = apiMessage(error);
		if (message) {
			apiError.message = message;
			if (apiError.description === message) apiError.description = undefined;
		}
		throw apiError;
	}
}

/** Split a comma-separated string field into a trimmed array (empty becomes undefined). */
export function csv(value: string | undefined): string[] | undefined {
	if (!value) return undefined;
	const list = value
		.split(',')
		.map((part) => part.trim())
		.filter(Boolean);
	return list.length ? list : undefined;
}
