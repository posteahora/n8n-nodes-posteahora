import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class PosteAhoraApi implements ICredentialType {
	name = 'posteAhoraApi';
	displayName = 'PosteAhora API';
	icon: Icon = {
		light: 'file:../icons/posteahora.svg',
		dark: 'file:../icons/posteahora.dark.svg',
	};
	documentationUrl = 'https://posteahora.com/docs/authentication';
	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'Create one in PosteAhora under Settings > API & integrations. It starts with pah_live_.',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://api.posteahora.com/functions/v1/api',
			description: 'Address of the PosteAhora API. Keep the default value.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			url: '/accounts',
			method: 'GET',
		},
	};
}
