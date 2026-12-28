# intent-design

**The Prototype Studio for [Intent](https://github.com/BilalAjmad/intent-communication)** —
the visual editor half of Intent, split out of the `intent-communication`
repo on 2026-12-27.

This repo contains:

- `packages/studio` — the Studio SPA shell, iframe preview, toolbar (Inspector,
  Interview, metrics/profile tabs), keyframes and annotations UI.
- `packages/server` — the local HTTP + SSE server that serves the Studio,
  drives preview/export, and writes `.intent/runtime.json`.
- `tests/*.spec.ts` — the 21 Playwright specs that exercise the Studio UI
  (tabs, drag/resize, undo, fidelity, lint, metrics, versions, …).
- `docs/design.md`, `docs/ui-craft-brief.md`, `docs/superdesign-integration.md`
  — the design-system and integration docs.

The **Intent side** (schema, core, linter, adapters-node, engine, mcp-server,
skills, cli, interview, export) lives in
[`intent-communication`](https://github.com/BilalAjmad/intent-communication).

## Status (2026-12-28)

**Progress: 100% complete** (6 of 6 bootstrap tasks done - design:e2e 81/81 pass; CI green observed on GitHub Actions run 52145430409 for the 2026-12-27 bootstrap; this counts only the six bootstrap tasks, not production readiness or human testing).

Re-verified 2026-12-28 against the intent audit-remediated packages/lockfile: `pnpm build` exit 0, `pnpm lint` exit 0, `pnpm test` **73/73** (16 studio + 57 server), `pnpm exec playwright test --reporter=line` **81 passed** (54.7s).

- [x] Source, tests, and docs copied from `intent-communication`
- [x] `pnpm install` (link: deps; note the intent sibling folder contains a space: `intent communication`)
- [x] `pnpm build` (studio + server compile against intent packages; dist produced for both)
- [x] `pnpm test` (unit tests: 73 passed total - 16 studio, 57 server)
- [x] `pnpm design:e2e` (Playwright Studio specs; 81/81 passed)
- [x] CI green (GitHub Actions run 52145430409, main, 2026-12-27: all steps green including Design E2E)

Follow-up fix (2026-12-27): `pnpm lint` failed locally under pnpm 12.16.1 —
`@eslint/js` is imported by both packages' `eslint.config.mjs` but was never
declared, so it resolved only via pnpm 9's default public-hoist (what CI uses).
`@eslint/js@^9.39.5` is now declared in `packages/studio` and `packages/server`
devDependencies; local `pnpm lint` exits 0 after the fix.

**Honest limits, stated up front:**

- Not human-tested. Any GUI evidence from the original repo was agent-driven
  or scripted, never a human session.
- Intent match rate (the 97–99% target) is unmeasured; do not read any number
  here as a result.
- The intent side's `open_studio` real-Server E2E moved here; the live seam
  (intent MCP → this server → HTTP 200) was verified 2026-12-27 (HTTP 200).

## Bootstrap (sibling-clone layout)

`@intent/*` packages are not published to npm (the registry login is not
available on the build machine), so this repo resolves them with `link:`
dependencies pointing at a **sibling clone** of `intent-communication`:

```powershell
# layout (in this workspace the intent repo's folder is named
# `intent communication` - with a space - so the link: paths in the
# package.json files already match that name)

cd "intent communication"
pnpm install
pnpm build

cd ../intent-design
pnpm install
pnpm build
pnpm test
pnpm design:e2e
```

Both repos must sit next to each other with those folder names, or
the `link:` paths in the package.json files must be adjusted.

## Use

```powershell
# Start the Studio against a project that has .intent/
node bin/intent-design.mjs studio --no-open --path path\to\your-project

# or from an intent-configured agent: the `open_studio` MCP tool spawns this
# entry automatically when intent-design is installed (or when
# INTENT_STUDIO_ENTRY points at bin/intent-design.mjs).
```

The server prints the Studio URL (token in the URL fragment, never in the
query string) and writes `.intent/runtime.json`.

## License

MIT — see [LICENSE](LICENSE).
