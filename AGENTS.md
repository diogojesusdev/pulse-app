# AGENTS.md — Pulse

This file is the operating manual for any AI agent working in this repository.

## 1. What this is

**Pulse** is a deliberately small team status board: today's work, blockers, and
what's next. It is the disposable **fixture** for an AI-assisted SDLC workflow
lab. The workflow is the product; Pulse exists to exercise it.

The planning source of truth is the **`pulse-specs` OpenSpec store**, a separate
git repo. This app repo is store-only: it has `openspec/config.yaml` and the
installed OpenSpec skills, but no local `openspec/specs/` or `openspec/changes/`.

**Target stack:** Java 25 + Quarkus 3.31 LTS (Jakarta CDI/REST/Validation/
Persistence, Panache, Flyway) in `backend/`, Angular 21 + Vitest in `frontend/`,
H2 dev/test and PostgreSQL prod. The current React/Vite shell is legacy and is
replaced by `bootstrap-quarkus-angular`.

## 2. Read order

1. This file.
2. `docs/ARCHITECTURE.md` — target full-stack architecture.
3. `README.md` — commands and current status.
4. `docs/WORKFLOW.md` — the stage/gate runbook.
5. `docs/design/pulse-brief.md` — product and UI intent.
6. `docs/reviews/review-contract.md` — review lenses and finding format.
7. The active store change: `openspec status`, `openspec show <change>`.

## 3. Current status

- **Phase:** stack replan complete; implementation not started.
- **Current code:** legacy React/Vite shell (header, empty feed, tests). It will
  be removed by `bootstrap-quarkus-angular`.
- **Target:** monorepo `backend/` + `frontend/`; see
  `docs/ARCHITECTURE.md`.
- **Store:** `pulse-specs`; schema `tdd-workflow`; empty (no active changes).
- **First change:** `bootstrap-quarkus-angular`, intent issue
  https://github.com/diogojesusdev/pulse-app/issues/7.
- **Second change:** `add-status-feed`, intent issue
  https://github.com/diogojesusdev/pulse-app/issues/2 (blocked on the bootstrap).
- **Next action:** run the planning session from the **store** (`../store`);
  create `bootstrap-quarkus-angular` and use `tdd-continue` one gate at a time.

## 4. Hard rules

1. **No product code before an approved OpenSpec change.** The legacy React
   shell is pre-workflow scaffolding; everything after it starts in the store.
2. **Plan before code.** The store change's planning PR is reviewed and merged
   first. Update `.sdlc/store.lock.json` to the merged store commit before
   implementing.
3. **TDD.** For every behavior, write a failing test first, make it pass, then
   refactor. Record evidence; do not claim a task without a command result.
4. **Specs are behavior, not implementation.** No class/function/library names
   in specs. Every requirement has at least one WHEN/THEN scenario.
5. **Review in a fresh context.** The implementer never reviews its own diff in
   the same session. Use the five lenses in `docs/reviews/review-contract.md`.
6. **No direct pushes to `main`.** Work on a branch, open a PR, let required
   checks pass. Never weaken or skip CI to get green.
7. **No secrets, tokens, `.env` files, or customer data in the repo.** Use
   environment variables and GitHub secrets.
8. **Small vertical slices.** One behavior per PR where possible. If scope grows,
   split the change rather than hiding it in the PR.
9. **Keep boundaries.** App code/config here; planning artifacts in
   `pulse-specs`; reusable workflow assets will move to the kit later.

## 5. Commands

Current legacy shell (until the bootstrap lands):

```powershell
npm install --ignore-scripts
npm run dev
npm run verify
```

Target monorepo commands (after `bootstrap-quarkus-angular`):

```powershell
cd backend
.\mvnw.cmd quarkus:dev          # :8080
.\mvnw.cmd verify

cd ../frontend
npm install
npm start                       # :4200, /api -> :8080
npm test
npm run build
npm run e2e
```

OpenSpec commands resolve the store; run planning from `../store` so the schema
and `REPOS.md` paths are relative to the right root:

```powershell
cd ../store
openspec status
openspec new change <change-id>
openspec schema validate tdd-workflow
openspec validate --all --strict
```

Use the `tdd-continue` skill one artifact at a time. Do not use the all-in-one
propose path for this gated workflow unless you explicitly intend to generate
every artifact in one pass.

## 6. The workflow at a glance

| Stage | What happens | Gate |
| --- | --- | --- |
| S0 Intent | GitHub issue from the intent form: problem, users, outcomes, non-goals | Human approves |
| S1 Design | Figma frames/states + `docs/design/` notes; UI tokens and a11y | Design reviewed |
| S2 Specify | From `../store`: `clarify → proposal → specs → design → review → test-plan → tasks` with `tdd-continue` | Plan PR + review gate merged |
| S3 Implement | Backend TDD first, then Angular client; local verify/E2E | All tasks + test-plan green |
| S4 Review | Five fresh-context lenses; consolidated verdict | No open blockers |
| S5 PR | PR with traceability, test evidence, Copilot review requested | CI running |
| S6 Respond | Triage every review thread; fix/reply/resolve | Threads resolved |
| S7 Sync/merge | Branch current, required checks green, merge | `ci-gate` green |
| S8 Validate | Full Playwright regression on merged `main` | Validation report |
| S9 Archive | Sync specs, archive change, retro | Specs updated |

The full runbook is `docs/WORKFLOW.md`.

## 7. Where to start

First change: read `docs/FIRST-CHANGE.md`. The short version:

```powershell
cd ../store
copilot
```

Then ask it to create `bootstrap-quarkus-angular` and use `tdd-continue`,
starting with `clarify` (grill-me). Do not write code until the review gate is
honored and the app store lock is updated.

## 8. Environment notes

- Windows + PowerShell 7. Use native paths; do not assume bash/make/symlinks.
- Java 25 and Maven 3.9.12 are installed. Use the Maven wrapper.
- Node 22.14 works with Angular 21 (floor 22.12). Angular 22 is not used.
- No Docker/Podman: H2 is the dev/test database; PostgreSQL is a prod profile.
- OpenSpec is the standalone 2.3.0 binary; the machine-wide npm install requires
  Node ≥ 22.20.
- The `pulse-specs` store is registered on this machine.
- Copilot CLI is signed in to `bmw.ghe.com`; for personal GitHub repo tools,
  verify the host or run `copilot login --host https://github.com`.

## 9. Definition of done for a change

Clarify/design/plan approved; `review.md` verdict honored; every test-plan
scenario green; backend + frontend tests pass; all five review lenses clean or
waived; PR threads resolved; `ci-gate` green; merged; post-merge Playwright
regression passes; store change archived and specs synced.
