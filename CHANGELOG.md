# Changelog

## 1.0.1

- Previous node version: optional fields moved into "Additional Fields" and "Filters", as n8n verification asks. Values saved in existing workflows are still used.

## 1.0.0

- New node version with resources: Account, Analytics, Idea, Inbox, Media and Post.
- Accounts, posts and ideas are picked from a list instead of typing IDs.
- New operations: get, update, publish and delete posts; update and delete ideas; best times to post; read the inbox, reply to comments and send messages; upload files or import them from a link.
- Text and settings per network.
- The node can be used as a tool by AI agents.
- Workflows built with 0.1.x keep running on the previous node version without changes.
- Published from GitHub Actions with npm provenance.
