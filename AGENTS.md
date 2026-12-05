# AGENTS.md — Pulse

This file is the operating manual for any AI agent working in this repository.

## 1. What this is

**Pulse** is a deliberately small team status board: today's work, blockers, and
what's next. It is the disposable **fixture** for an AI-assisted SDLC workflow
lab. The workflow is the product; Pulse exists to exercise it.

The planning source of truth is the **`pulse-specs` OpenSpec store**, a separate
git repo. This app repo is store-only: it has `openspec/config.yaml` and the
installed OpenSpec skills, but no local `openspec/specs/` or `openspec/changes/`.

## 2. Read order

1. This file.
2. `README.md` — commands and current status.
3. `docs/WORKFLOW.md` — the stage/gate runbook.
4. `docs/design/pulse-brief.md` — product and UI intent.
5. `docs/reviews/review-contract.md` — review lenses and finding format.
6. The active store change: `openspec status`, `openspec show <change>`.

## 3. Current status

- **Phase:** initial workflow bootstrap.
- **App:** v0.1 shell (header, empty feed, design tokens, tests). No status
  composer/feed yet.
- **Store:** `pulse-specs`; schema `tdd-workflow`; empty (no active changes).
- **First change:** `add-status-feed`, intent issue
  https://github.com/diogojesusdev/pulse-app/issues/2. Not proposed yet.
  See `docs/FIRST-CHANGE.md`.
- **Next action:** run the planning session from the **store** (`../store`),
  create `add-status-feed`, and use `tdd-continue` one gate at a time.

## 4. Hard rules

1. **No product code before an approved OpenSpec change.** The v0.1 shell is
   pre-workflow scaffolding; everything after it starts in the store.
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

```powershell
npm install --ignore-scripts   # sandbox-safe; plain npm install elsewhere
npm run dev                    # http://127.0.0.1:5173
npm run typecheck
npm test
npm run build
npm run e2e
npm run verify                 # typecheck + unit + build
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
| S3 Implement | TDD against the approved tasks; local `npm run verify` | All tasks checked |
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

Then ask it to create `add-status-feed` and use `tdd-continue`, starting with
`clarify` (grill-me). Do not write code until the review gate is honored and the
app store lock is updated.

## 8. Environment notes

- Windows + PowerShell 7. Use native paths; do not assume bash/make/symlinks.
- Node 22.x. OpenSpec is the standalone 2.3.0 binary; the machine-wide npm
  install requires Node ≥ 22.20.
- The `pulse-specs` store is registered on this machine.
- Copilot CLI is currently signed in to `bmw.ghe.com`. For this repo, sign in to
  personal GitHub: `copilot login --host https://github.com`.
- The app has no backend in v1. `localStorage` is the persistence boundary;
  version the schema before changing it.

## 9. Definition of done for a change

Clarify/design/plan approved; `review.md` verdict honored; every test-plan
scenario green; all five review lenses clean or waived; PR threads resolved;
`ci-gate` green; merged; post-merge Playwright regression passes; store change
archived and specs synced.
