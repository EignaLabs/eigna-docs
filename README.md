# Eigna Public Developer Documentation (`docs.eigna.ai`)

Public developer documentation portal for Eigna private models, Eigna Bots, post-quantum security (`eigna://`), Zero-Knowledge Client Vaults, ACP client authority, external `#plugins` over MCP, public headless REST API, WebSockets (`/v1/ws`), Protobuf contracts, and official SDKs.

Built with React, Vite, Tailwind CSS, and shadcn/ui, synchronized directly from `EignaLabs/eigna-backend` (`api/generated/`).

## Static Contract Publishing

The live gateway (`https://api.eigna.ai`) intentionally disables `/swagger` and `/openapi.json`. All verified OpenAPI, AsyncAPI, and Protobuf artifacts are published statically under `public/contracts/` and served from `https://docs.eigna.ai/contracts/`.

## Commands

Use `pnpm` only:

```bash
# Sync verified contracts from a local backend api/generated export
BACKEND_CONTRACTS_DIR=/path/to/api/generated pnpm run contracts:sync

# Regenerate deterministic REST, WebSocket, and Protobuf reference JSON
pnpm run reference:generate

# Regenerate the three interactive isometric SVG figure components
pnpm run build:figures

# Run the full verification gate (typecheck, reference check, unit tests, production build)
pnpm run verify

# Start local development server
pnpm run dev
```

## Layout

- `public/contracts/`: Verified static OpenAPI 3.1, AsyncAPI 3.0, realtime contract JSON, compiled `eigna-v1.binpb`, `manifest.json`, and `proto/eigna/v1/*.proto` files.
- `scripts/sync-api-contracts.mjs`: Fail-closed contract sync script enforcing SHA-256 verification against `manifest.json` and strict public boundary rules.
- `scripts/generate-api-reference.mjs`: Deterministic generator producing `src/generated/{rest,realtime,proto}-reference.json`.
- `figures/`: Isometric architecture diagram generators producing `src/components/figures/*.tsx` and `src/styles/figures.css`.
- `src/`: React + Vite + Tailwind CSS + shadcn/ui documentation application.
- `tests/`: Unit test suites verifying terminology hygiene, SHA-256 contract integrity, and complete API reference coverage.
