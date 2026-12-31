# CDP Portal Stubs

A set of stubs for mocking calls to Github, Aws and Microsoft OIDC for the cdp-portal suite of applications.

- [Architecture](docs/architecture.md): folder structure, rules and starting data
- [Local setup](docs/local-setup.md): Floci (local AWS), Redis and MongoDB, and running the portal services against the stubs
- [Testing by hand](docs/testing-by-hand.md): Slack notifications, failed resource requests and secrets

## What it currently provides

Mock calls for github apis:

- Get repo content
- Get repo data
- Trigger workflow
- Various graphql queries for listing teams, users and repos, and for committing files

## Setup

This service uses Node.js 24 (see `.nvmrc`). Copy `.env.example` to `.env` for local overrides; `npm run dev` and `npm start` load it with `--env-file-if-exists=.env`.

```bash
npm install
cp .env.example .env
```

## Start

Run in watch (dev) mode:

> Note with watch mode your refresh tokens will not work. You will have to sign out and in again to get a valid token

```bash
npm run dev
```

Run:

```bash
npm start
```

## Admin Endpoints

`POST /_admin/trigger-ecr-push/{repo}/{tag}?runMode=service` - simulates a docker image being published. runmode can be service or job.

`GET /_admin/oidc/sessions` - dumps the current ODIC sessions

`GET /_admin/data` - dumps the current state of the mock github/ecr/tenant data
