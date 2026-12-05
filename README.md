# Pulse

A small team status board: today's work, blockers, and what's next.

Pulse is the disposable **fixture** for an AI-assisted SDLC workflow lab. The
workflow is the product; the app exists to exercise intent → Figma → OpenSpec →
TDD → review → PR/CI → merge → post-merge E2E.

**Status:** v0.1 shell. No status composer/feed yet. The first change is
`add-status-feed` — see [docs/FIRST-CHANGE.md](docs/FIRST-CHANGE.md).

## Stack

- React 19 + TypeScript + Vite
- Local-first: `localStorage` only in v1 (no backend, no API keys)
- Vitest + Testing Library; Playwright for E2E
- Warm editorial tokens in `src/styles.css`

## Quick start

```powershell
npm install --ignore-scripts   # sandbox-safe; plain npm install elsewhere
npm run dev                    # http://127.0.0.1:5173
```

If the environment's system temp is locked, point esbuild at a workspace temp:

```powershell
$env:TMP = Join-Path (Get-Location) '.tmp'
$env:TEMP = $env:TMP
npm run dev
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run typecheck` | TypeScript |
| `npm test` | Vitest unit/component |
| `npm run build` | Typecheck + production build |
| `npm run e2e` | Playwright against a local server |
| `npm run verify` | typecheck + unit + build |

## Workflow

This repo is **store-only**: the planning source of truth is the separate
`pulse-specs` OpenSpec store. The app has only `openspec/config.yaml` and the
installed OpenSpec skills.

- Read [AGENTS.md](AGENTS.md) for the rules.
- Read [docs/WORKFLOW.md](docs/WORKFLOW.md) for stages and gates.
- Read [docs/design/pulse-brief.md](docs/design/pulse-brief.md) for UI intent.
- Read [docs/reviews/review-contract.md](docs/reviews/review-contract.md) for the
  five review lenses.
- The active change is whatever `openspec status` reports.

```powershell
openspec status
openspec list --specs --store pulse-specs
openspec validate <change> --strict --store pulse-specs
```

If `openspec` is not on `PATH`, use `..\..\.tools\openspec\openspec.exe`.

## First change

```text
/openspec-propose add-status-feed
```

Run this in Copilot CLI from this repo after reading
[docs/FIRST-CHANGE.md](docs/FIRST-CHANGE.md). It will ask for the intent issue
and Figma links, then draft proposal, specs, design, and tasks in the store.

> Copilot CLI is currently signed in to `bmw.ghe.com`. For this personal repo,
> run `copilot login --host https://github.com` once.

## Repository map

```text
src/                 app shell + tokens
docs/                workflow, design brief, review contract, first change
.agents/skills/      OpenSpec skills (installed by openspec init)
.github/             Copilot instructions, issue/PR templates, CI, custom agents
.sdlc/               store lock, config, review/validation ledger
openspec/config.yaml store pointer only; no local specs/changes
e2e/                 Playwright journeys
```

## CI

`ci-gate` is the required aggregator over `verify` (typecheck, unit, build) and
`e2e` (Playwright). Do not bypass it. Branch protection is configured on
`main` after the first push.
