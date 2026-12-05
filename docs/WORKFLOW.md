# Workflow — Pulse

This is the app-side runbook. The full lab plan lives in the meta workspace, but
this repo must be usable on its own by a human and by Copilot.

## Sources of truth

| Concern | Source |
| --- | --- |
| Why / for whom | GitHub intent issue |
| Behavior contract | `pulse-specs` OpenSpec store |
| Design | Figma + `docs/design/` notes |
| Code | This repo |
| Merge state | GitHub PR + required checks |
| Post-merge proof | Playwright regression + validation report |

The store is a separate git repo. This repo is store-only: do not create a local
`openspec/specs/` or `openspec/changes/`.

## Stage and gate map

| # | Stage | Artifact | Gate |
| --- | --- | --- | --- |
| S0 | Intent | Issue from the Intent form | Human approves |
| S1 | Design | Figma frames/states + `docs/design/<change>/notes.md` | Design review |
| S2 | Specify | Store change: proposal/specs/design/tasks + plan PR | Plan PR merged |
| S3 | Implement | Code + tests + checked tasks + local verify | All tasks done |
| S4 | Review | Five lens reports + verdict | No open BLOCKER |
| S5 | PR | PR with traceability/evidence; `@copilot` review requested | CI running |
| S6 | Respond | Triage every thread; fixes/replies/resolutions | Threads resolved |
| S7 | Sync/merge | Branch current; `ci-gate` green | Merge |
| S8 | Validate | Full Playwright regression on merged `main` | Validation report |
| S9 | Archive | Store archived; specs synced | Human accepts |

## S0 — Intent

```powershell
gh issue create --template intent.yml
```

Fill in problem, users, outcomes, non-goals, design links, risks. Do not propose
the implementation yet. Link related issues.

**Gate:** one problem, one user, measurable outcome, explicit non-goals.

## S1 — Design

Get specific Figma frame links. Capture notes in `docs/design/<change>/notes.md`:
screens, states (default/empty/loading/error/validation), responsive behavior,
tokens, components, copy, a11y. Export reference images when useful.

For the first change, the design brief is `docs/design/pulse-brief.md`. Use the
Figma MCP server for `get_metadata`, `get_design_context`, `get_variable_defs`,
and `get_screenshot`; do not let it dictate implementation.

**Gate:** every in-scope state represented; tokens mapped; a11y notes; human
approved.

## S2 — Specify in the store

From the app repo:

```powershell
openspec status
openspec new change <change-id> --store pulse-specs
# or, in Copilot CLI:
# /openspec-propose <change-id>
openspec validate <change-id> --strict --store pulse-specs
```

The store's `openspec/config.yaml` injects the project context and rules:
proposal includes intent/design/out-of-scope; specs use behavior + WHEN/THEN and
`[REQ-...]` tags; design covers data model/state/tests/a11y/security/rollback;
tasks are test-first and small.

Open a planning PR in the store repo. Review it like code. Merge it only after
the human approves.

Then pin the merged store commit in this repo:

```json
// .sdlc/store.lock.json
{ "store": "pulse-specs", "commit": "<merged-sha>", "change": "<change-id>" }
```

**Gate:** `openspec validate --strict` passes; plan PR merged; lock updated.

## S3 — Implement (TDD)

```powershell
git switch -c feat/<change-id> main
npm install --ignore-scripts
npm run dev
```

For each task:

1. Write the failing unit/component test. Run it; capture the failure.
2. Implement the smallest code that passes.
3. Run the focused test, then the full suite.
4. Refactor with tests green.
5. Check off the task in the store `tasks.md` with a commit/test reference.
6. Commit in small conventional commits.

Cover the spec, not just the happy path: empty, validation, persistence, focus,
keyboard, reduced motion. Add the Playwright E2E for the user journey in the
same change.

Before claiming done:

```powershell
npm run verify
npm run e2e
```

**Gate:** all tasks checked or explicitly deferred; tests were written first;
local verify + E2E pass; diff matches the plan.

## S4 — Review

Freeze the diff and run the five lenses from
`docs/reviews/review-contract.md` in fresh sessions:

1. Spec/intent drift
2. Correctness/bugs
3. Architecture/quality
4. Security/privacy
5. Tests/E2E/a11y

Write reports under `.sdlc/reviews/<change>/` and a consolidated `verdict.md`.
Fix blockers and majors, or get a human waiver with an issue.

Copilot's built-in `/review`/`code-review` and `security-review` agents are extra
signals, not the verdict.

**Gate:** no open BLOCKER; specs traceable to tests; human accepts the verdict.

## S5 — PR and CI

```powershell
git push -u origin feat/<change-id>
gh pr create --draft --reviewer @copilot `
  --title "feat(<change-id>): <outcome>" `
  --body-file .sdlc/pr/<change>.md
```

Use the PR template: summary, intent/store/design links, spec coverage,
verification, risk/rollback, review links. Mark ready only after S4.

CI jobs: `verify` (typecheck, unit, build), `e2e` (Playwright), and `ci-gate`
(the required aggregator). Fix causes; never weaken the gate.

## S6 — Respond to review

Collect every thread (Copilot and human). Triage each as **accept / partial /
decline / defer** with a reason in `.sdlc/reviews/<change>/pr-triage.md`.
Implement accepted changes, reply with the commit SHA, resolve the thread.
Re-request review after pushing:

```powershell
gh pr edit <n> --add-reviewer @copilot
```

**Gate:** every thread answered/resolved; approvals current.

## S7 — Sync and merge

```powershell
gh pr update-branch <n>
gh pr checks <n> --watch
gh pr merge <n> --squash --auto --delete-branch
```

Required: branch current, `ci-gate` green, conversations resolved, no bypass.
Verify the merge commit on `main`.

## S8 — Validate after merge

```powershell
git switch main
git pull
npm ci
npx playwright test
```

Run the full regression, not just the new feature. Write
`.sdlc/validation/<change>.md` with the merge SHA, commands, pass/fail counts,
traces/screenshots, and a verdict. If it fails, keep the change active and choose
revert or fix-forward.

**Gate:** feature E2E + previous-feature regression pass on merged `main`.

## S9 — Archive

```powershell
openspec archive <change-id> --store pulse-specs
openspec validate --all --strict --store pulse-specs
```

Commit/push the store archive. Update the issue/changelog, close it, and record a
short retro: what was slow, manual, or confusing; one workflow improvement.

## Definition of done

Intent/design/plan approved; tests first; all lenses clean or waived; PR threads
resolved; `ci-gate` green; merged; post-merge regression green; store archived
and specs synced; retro captured.
