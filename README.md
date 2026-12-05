# Eigna Public Documentation (`docs.eigna.ai`)

Mintlify documentation repository for Eigna's external architecture, post-quantum protocol (`eigna://`), zero-knowledge client-held vaults, ACP client authority, external `#plugins` over MCP, and public gateway API (`https://api.eigna.ai`).

## Commands

Use `pnpm` only:

```bash
# Regenerate all three interactive isometric SVG figures and Mintlify JSX snippets
pnpm run build:figures

# Run unit tests (terminology checks, docs.json validation, MDX link and snippet checks)
pnpm test

# Verify Mintlify links
pnpm run check:links
```

## Layout

- `docs.json`: Mintlify site navigation, *Interference* dark/light theme tokens, and brand lockups.
- `style.css`: Shared interactive architecture figure tokens tuned for dark (`#0b0c10`) and light (`#f7f8fa`).
- `figures/`: Isometric architecture diagram generators (`fig1-architecture.mjs`, `fig2-pq-vault.mjs`, `fig3-privacy-firewall.mjs`, `iso-geo.mjs`, `interference-css.mjs`, `build-all.mjs`).
- `snippets/`: Generated self-contained Mintlify React JSX figure components (`FigureArchitecture.jsx`, `FigurePqVault.jsx`, `FigurePrivacyFirewall.jsx`) with live protocol and payload inspectors.
- `tests/ip-hygiene.test.mjs`: Automated unit test suite enforcing documentation terminology, link coverage, and site integrity.
