import type { INodeTypeBaseDescription, IVersionedNodeType } from 'n8n-workflow';
import { VersionedNodeType } from 'n8n-workflow';

import { PosteAhoraV1 } from './PosteAhoraV1.node';
import { PosteAhoraV2 } from './PosteAhoraV2.node';

export class PosteAhora extends VersionedNodeType {
	constructor() {
		const baseDescription: INodeTypeBaseDescription = {
			displayName: 'PosteAhora',
			name: 'posteAhora',
			icon: {
				light: 'file:../../icons/posteahora.svg',
				dark: 'file:../../icons/posteahora.dark.svg',
			},
			group: ['output'],
			description: 'Schedule and publish social posts, read analytics and answer your audience',
			defaultVersion: 2,
		};

		const nodeVersions: IVersionedNodeType['nodeVersions'] = {
			1: new PosteAhoraV1(),
			2: new PosteAhoraV2(),
		};

		super(nodeVersions, baseDescription);
	}
}
