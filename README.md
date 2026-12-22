# n8n-nodes-posteahora

This is the official [n8n](https://n8n.io) community node for [PosteAhora](https://posteahora.com). It schedules and publishes social posts, reads analytics, and answers comments and messages from your workflows.

PosteAhora publishes to Instagram, Facebook, Threads, TikTok, YouTube, X (Twitter), LinkedIn, Pinterest, Bluesky, Mastodon, Telegram, Discord, WordPress, Dev.to and Tumblr.

[Installation](#installation) · [Credentials](#credentials) · [Operations](#operations) · [Example workflows](#example-workflows) · [Compatibility](#compatibility) · [Resources](#resources)

## Installation

Follow the [community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) and enter `n8n-nodes-posteahora` as the package name.

## Credentials

You need a PosteAhora account with an active plan. New accounts can start a 7-day trial, which requires a card.

1. In PosteAhora, open **Settings > API & integrations** and create an API key. It starts with `pah_live_` and is shown once.
2. In n8n, create a **PosteAhora API** credential and paste the key. Keep the default **Base URL**.
3. n8n tests the key when you save it.

A key belongs to one workspace, so the node only sees the accounts, posts and ideas of that workspace. Create one credential per workspace to work with several. A key created by a viewer can read but not create or publish.

Keys keep the permissions they were created with. If Inbox or Media > Get Many answers with a missing scope, create a new key.

## Operations

| Resource | Operations |
| --- | --- |
| **Account** | Get Many |
| **Analytics** | Get Best Times, Get Performance |
| **Idea** | Create, Delete, Get Many, Update |
| **Inbox** | Get Conversation, Get Many, Reply to Comment, Send Message |
| **Media** | Get Many, Import From URL, Upload |
| **Post** | Create, Delete, Get, Get Many, Publish, Update |

Good to know:

- **Publishing is asynchronous.** Post > Create and Post > Publish return the IDs of queued posts. Use Post > Get after a short wait and read `platform_results` for the result on each network.
- **Some networks need extra settings.** YouTube needs a title, a category and the "made for kids" answer, TikTok needs its privacy and disclosure settings, and Pinterest needs a board. Set them in **Platform Options (JSON)**; the fields are listed in the [API reference](https://posteahora.com/docs/api).
- **Hashtags** go in the caption.
- **Direct messages** on Instagram and Facebook can be sent within 24 hours of the person's last message.

## Example workflows

### Schedule posts from a spreadsheet

1. **Google Sheets** (Get Rows) reads a caption, an image link and a date per row.
2. **PosteAhora** (Post > Create):
   - Account Names or IDs: choose the accounts
   - Caption: `{{ $json.caption }}`
   - When: Schedule
   - Scheduled At: `{{ $json.date }}`
   - Additional Fields > Media URLs: `{{ $json.image }}`

### Post a generated or downloaded file

1. **HTTP Request** or an image node outputs a binary file.
2. **PosteAhora** (Media > Upload) returns `publicUrl`.
3. **PosteAhora** (Post > Create) with Media URLs set to `{{ $json.publicUrl }}`.

### Answer new comments

1. **Schedule Trigger** runs every 15 minutes.
2. **PosteAhora** (Inbox > Get Many) with the filter Type: Comments.
3. **Remove Duplicates** keeps the comments that were not seen in previous runs, by `commentId`.
4. **PosteAhora** (Inbox > Reply to Comment) with Account by ID `{{ $json.account.id }}` and Comment ID `{{ $json.commentId }}`.

### Use it from an AI agent

Connect the node to the **Tools** input of an **AI Agent** node, for example with Idea > Create, so the agent can save ideas to your backlog.

## Compatibility

Requires n8n 1.0 or later. Workflows built with version 0.1.x of this package keep working: existing nodes stay on their version, and new nodes use the current one.

## Development

```bash
npm install
npm run lint
npm run build
npm run dev
```

To release, set the version in `package.json`, update `CHANGELOG.md`, and push a tag with the same number. GitHub Actions publishes it to npm with provenance.

## Resources

- [PosteAhora documentation](https://posteahora.com/docs)
- [REST API reference](https://posteahora.com/docs/api)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)

Questions: hello@posteahora.com

## License

[MIT](LICENSE)
