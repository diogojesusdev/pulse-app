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

Get specific Figma frame links when available. Capture notes in
`docs/design/<change>/notes.md`: screens, states
(default/empty/loading/error/validation), responsive behavior, tokens,
components, copy, a11y. For server-backed screens, also capture the API
loading/error/validation states. Export reference images when useful.

The `tdd-workflow` schema treats Figma as optional: if there is no design link,
say so in `clarify.md` and build from the acceptance criteria + design brief. Do
not invent links. For the first change, the brief is
`docs/design/pulse-brief.md`; use the Figma MCP server when a link exists
(`get_metadata`, `get_design_context`, `get_variable_defs`, `get_screenshot`);
do not let it dictate implementation.

**Gate:** every in-scope state represented in notes; tokens mapped; a11y notes;
human approved (or design link explicitly marked unavailable).

## S2 — Specify in the store (TDD workflow)

Planning runs from the store so the schema and `REPOS.md` paths are relative to
the planning root:

```powershell
cd ../store
openspec new change <change-id>
```

Use the `tdd-continue` skill one artifact at a time:

1. `clarify.md` — grill-me questions, scope, target repo, branch, optional Figma
2. `proposal.md` — why, capabilities, affected repo, impact
3. `specs/**/spec.md` — behavior + happy/failure scenarios
4. `design.md` — API contract, data model/migration, testability, security, rollback
5. `review.md` — independent adversarial review; `REVISE` blocks
6. `test-plan.md` — every scenario -> named test, starting red
7. `tasks.md` — red/green/refactor triples

The store's `openspec/config.yaml` injects the generic context/rules; the
schema's own `README` explains the gates.

Open a planning PR in the store. It must pass `openspec-validate` and
`review-gate`. Merge only after the human approves.

Then pin the merged store commit in this repo:

```json
// .sdlc/store.lock.json
{ "store": "pulse-specs", "commit": "<merged-sha>", "change": "<change-id>" }
```

**Gate:** `openspec validate --strict` passes; review gate is honored; planning
PR merged; lock updated.

## S3 — Implement (TDD)

Use the store's apply workflow (`openspec-apply-change` skill) after the plan is
merged and the lock is updated. It resolves `pulse-app` via `REPOS.md`
(`../app`), reads the app conventions, and works one scenario at a time.

If applying manually in the app:

```powershell
git switch -c feat/<change-id> main
cd backend
.\mvnw.cmd quarkus:dev       # :8080
cd ../frontend
npm install
npm start                    # :4200, /api proxied to :8080
```

Apply backend-first: contract + failing API/repository test, implement, then the
Angular client and its tests. Do not build the UI against an unapproved API
shape.

For each task:

1. Write the failing unit/component/API test. Run it; capture the failure.
2. Implement the smallest code that passes.
3. Run the focused test, then the full suite.
4. Refactor with tests green.
5. Flip the matching `test-plan.md` row red -> green.
6. Check off the task in the store `tasks.md` with evidence.
7. Commit in small conventional commits.

Cover the spec, not just the happy path: empty, validation, persistence,
loading/error, focus, keyboard, reduced motion. Add the Playwright E2E for the
user journey in the same change.

Before claiming done:

```powershell
cd backend
.\mvnw.cmd verify
cd ../frontend
npm test
npm run build
npm run e2e
```

The apply workflow ends with `verify.md` and a canonical `DECISION` line.

**Gate:** all tasks checked; every test-plan scenario green or N/A with a real
check; review verdict not stale; local verify + E2E pass; verify decision is
PASS or PASS_WITH_WARNINGS.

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

CI jobs: `backend` (Maven verify), `frontend` (test + build), `e2e`
(Playwright against both apps), and `ci-gate` (the required aggregator). Fix
causes; never weaken the gate.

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
cd backend
.\mvnw.cmd verify
cd ../frontend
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

Clarify/design/plan approved; `review.md` verdict honored; every test-plan
scenario green; all lenses clean or waived; `verify.md` decision passing; PR
threads resolved; `ci-gate` green; merged; post-merge regression green; store
archived and specs synced; retro captured.
