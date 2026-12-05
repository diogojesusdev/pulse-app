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
`pulse-specs` OpenSpec store, which uses the `tdd-workflow` schema. The app has
only `openspec/config.yaml` and the installed OpenSpec skills.

- Read [AGENTS.md](AGENTS.md) for the rules.
- Read [docs/WORKFLOW.md](docs/WORKFLOW.md) for stages and gates.
- Read [docs/design/pulse-brief.md](docs/design/pulse-brief.md) for UI intent.
- Read [docs/reviews/review-contract.md](docs/reviews/review-contract.md) for the
  five review lenses.
- The active change is whatever `openspec status` reports.

Planning runs from the store because the schema and `REPOS.md` paths are
relative to it:

```powershell
cd ../store
openspec status
openspec new change <change-id>
openspec schema validate tdd-workflow
openspec validate --all --strict
```

Use the `tdd-continue` skill one artifact at a time:
`clarify → proposal → specs → design → review → test-plan → tasks`. Then apply
(one repo at a time) and verify. Do not use the all-in-one propose path for this
gated workflow.

If `openspec` is not on `PATH`, use `..\.tools\openspec\openspec.exe` from the
store root.

## First change

```powershell
cd ../store
copilot
```

Ask it to create `add-status-feed` and use `tdd-continue`, starting with
`clarify` (grill-me). It will ask for the intent issue (#2) and optional Figma
links. See [docs/FIRST-CHANGE.md](docs/FIRST-CHANGE.md).

> Copilot CLI is currently signed in to `bmw.ghe.com`. For this personal repo,
> run `copilot login --host https://github.com` once if repo tools target the
> wrong host.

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
