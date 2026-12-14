# Eigna Docs (`docs.eigna.ai`)

The public documentation of Eigna: private models, Eigna Bots, ACP, MCP plugins, security (`eigna://`, vaults, the privacy firewall), the REST API, WebSockets (`/v1/ws`), the Protobuf contracts and the official SDKs.

Built with React, Vite and Tailwind CSS. Every page is prerendered to HTML at build time and hydrated in the browser. The reference is generated from the contracts of `EignaLabs/eigna-backend` (`api/generated/`).

## Commands

Use `pnpm` only:

```bash
# Start the local development server, the assistant route included
pnpm run dev

# After a change to a page: update the search index and the page outlines
pnpm run index:generate

# Sync verified contracts from a local backend api/generated export
BACKEND_CONTRACTS_DIR=/path/to/api/generated pnpm run contracts:sync

# Regenerate the REST, WebSocket and Protobuf reference, and the index after it
pnpm run reference:generate

# The full gate: types, reference and index drift, unit tests, production build
pnpm run verify
```

## Where things are

- `src/pages/`: the pages. They are written with the blocks of `src/components/docs/blocks.tsx` (`PageHead`, `Section`, `Table`, `Steps`, `Points`, `Doors`, `Callout`).
- `src/lib/routes.ts`: sections, sidebars, titles, descriptions and the reading order. A new page is added here and in `src/App.tsx`.
- `src/components/layout/`: header, sidebar, page outline, search, footer and the phone menu.
- `src/components/three/`: the 3D figures (three.js). `engine.ts` holds materials, light and camera, and each figure is one scene file. The words of a figure live in `src/components/figures/`.
- `src/components/icons/`: Eigna Line, the product icon set. No other icon package is used.
- `src/index.css` and `src/styles/`: the Interference tokens for dark and light, type, motion and code.
- `src/generated/`: written by scripts, never by hand. `docs-index.json` holds every section as plain text and feeds both the search and the assistant.
- `api/assistant.js` and `server/`: the assistant.
- `public/contracts/`: the verified OpenAPI 3.1, AsyncAPI 3.0 and Protobuf files with their digests in `manifest.json`.
- `scripts/`: contract sync, reference and index generators, and the prerenderer.

## The assistant

`GET /api/assistant` says whether it can write answers, `POST /api/assistant` streams one. It follows the assistant of bots.eigna.ai: same origin only, limits on size and number, keys and personal details removed before anything leaves, nothing stored. It answers from the documentation in `docs-index.json` and from nothing else.

- `ANTHROPIC_API_KEY` (server only) switches on written answers. Without it the panel answers from the docs index in the browser, and nothing is sent.
- `DOCS_ASSISTANT_MODEL` (optional) picks another model.

## Contracts

The live gateway (`https://api.eigna.ai`) does not answer on `/swagger` or `/openapi.json`. All artifacts are published as files under `https://docs.eigna.ai/contracts/`. `scripts/sync-api-contracts.mjs` verifies every SHA-256 digest against `manifest.json` and stops when one does not match.

## Design

The docs share the brand of eigna.ai and bots.eigna.ai. Onest is the only typeface, and a monospace appears inside code blocks only. Hairlines and space separate things, not boxes. Colour is light: the four tones (ice, mineral, sand, oxide) carry meaning and never decorate. Every motion has a still version for readers who prefer reduced motion.

## Deployment

Vercel builds every pull request as a preview and `main` as production.
