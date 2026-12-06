# Pulse

A small team status board: today's work, blockers, and what's next.

Pulse is the disposable **fixture** for an AI-assisted SDLC workflow lab. The
workflow is the product; the app exists to exercise intent → design → OpenSpec →
TDD → review → PR/CI → merge → post-merge E2E.

## Status

**Stack replan complete; implementation not started.**

- The current code is the **legacy React/Vite shell**. It is removed by
  `bootstrap-quarkus-angular` (issue #7).
- Target: monorepo with `backend/` (Java 25 + Quarkus 3.31 LTS + Jakarta CDI) and
  `frontend/` (Angular 21 + Vitest).
- Second change: `add-status-feed` (issue #2), blocked on the bootstrap.
- Detailed target design: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Target stack

| Area | Choice |
| --- | --- |
| Backend | Java 25, Maven 3.9.12, Quarkus 3.31 LTS |
| APIs | Jakarta REST, Jakarta CDI, Jakarta Validation, Jakarta Persistence |
| Persistence | Hibernate ORM Panache + Flyway; H2 dev/test, PostgreSQL prod |
| Frontend | Angular 21, standalone components, signals, typed HttpClient, SCSS |
| Tests | JUnit 5 + `@QuarkusTest` + REST Assured; Angular TestBed + Vitest; Playwright |
| Repo | Monorepo: `backend/` + `frontend/` |

The target layout does not exist yet. The bootstrap change creates it and
deletes the legacy shell.

## Legacy shell

Until the bootstrap lands, the React shell is still runnable:

```powershell
npm install --ignore-scripts
npm run dev
npm run verify
```

## Target commands (after bootstrap)

```powershell
cd backend
.\mvnw.cmd quarkus:dev       # http://localhost:8080
.\mvnw.cmd verify

cd ../frontend
npm install
npm start                    # http://localhost:4200, /api proxied to :8080
npm test
npm run build
npm run e2e
```

Java 25 and Maven 3.9.12 are installed. Node 22.14 satisfies Angular 21's
`^22.12.0` floor. No Docker/Podman: H2 is the dev/test database; PostgreSQL is a
production profile.

## Workflow

This repo is **store-only**: the planning source of truth is the separate
`pulse-specs` OpenSpec store, which uses the `tdd-workflow` schema.

- Read [AGENTS.md](AGENTS.md) for the rules.
- Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the target design.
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

## First changes

1. **`bootstrap-quarkus-angular`** — issue #7: replace the React shell with the
   Quarkus + Angular monorepo, health API, H2/Flyway, CI, and a Playwright smoke.
2. **`add-status-feed`** — issue #2: status-update CRUD API + Angular feed,
   composer, edit/delete, project filter, E2E.

Start from the store:

```powershell
cd ../store
copilot
```

Ask it to create `bootstrap-quarkus-angular` and use `tdd-continue`, starting
with `clarify` (grill-me). See [docs/FIRST-CHANGE.md](docs/FIRST-CHANGE.md).

## Repository map

```text
src/                 legacy React shell (removed by bootstrap)
docs/                architecture, workflow, design brief, review contract
.agents/skills/      OpenSpec skills (installed by openspec init)
.github/             Copilot instructions, issue/PR templates, CI, custom agents
.sdlc/               store lock, config, review/validation ledger
openspec/config.yaml store pointer only; no local specs/changes
e2e/                 legacy Playwright smoke (replaced by frontend/e2e)
```

## CI

Current `ci-gate` still tests the legacy React shell. The bootstrap change
replaces it with `backend` (Maven), `frontend` (Angular/Vitest), `e2e`
(Playwright), and the `ci-gate` aggregator. Do not bypass `ci-gate`.
