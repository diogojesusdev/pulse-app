# First change — add-status-feed

This is the handoff. The app shell is intentionally empty; this change turns it
into a usable status board. It runs through the store's **tdd-workflow** schema.

## Status

- Change id: **`add-status-feed`**
- Intent issue: **https://github.com/diogojesusdev/pulse-app/issues/2**
- Store: `pulse-specs`; schema `tdd-workflow`; no active change yet
- Figma: **optional** in the schema; the app has a design brief. Add specific
  frame/node links in `clarify.md` if they exist, otherwise record "no design
  link".
- Next action: run the planning session from the **store**, not from `app/`.

## Why from the store

The schema plans in the store and crosses into the target repo only during
`apply`. `store/REPOS.md` points `pulse-app` at `../app`, so the agent can read
app conventions, write tests/code, and verify there.

## Intent (already captured in issue #2)

A user can post a status update (Today, Blockers, Next, Project), see it in a
newest-first feed, reload without losing it, and edit/delete it. Empty,
validation, and corrupt-storage states are clear. No auth/backend/comments.

## Planning session

```powershell
cd store
copilot
```

Then:

```text
Read AGENTS.md and openspec/schemas/tdd-workflow/README.md.
Create the change: openspec new change add-status-feed.
Use tdd-continue one artifact at a time.
Start with clarify: use grill-me, ask me the questions, and record my answers.
Do not write app code during planning.
```

Artifacts, in order:

1. `clarify.md` — questions, scope, target repo, branch, design links (optional)
2. `proposal.md` — why, capabilities, affected repo, impact
3. `specs/**/spec.md` — behavior + happy/failure scenarios
4. `design.md` — interfaces, storage schema/version, testability, security
5. `review.md` — independent adversarial review; `REVISE` blocks
6. `test-plan.md` — every scenario -> named test, starting red
7. `tasks.md` — red/green/refactor triples

## Planning gate

```powershell
cd store
openspec status --change add-status-feed
openspec instructions review --change add-status-feed --json
openspec validate add-status-feed --strict
```

Open a planning PR in `pulse-specs`; it must pass `openspec-validate` and
`review-gate`. Merge it only after the human approves the plan.

Then pin the merged store commit in the app:

```json
// app/.sdlc/store.lock.json
{ "store": "pulse-specs", "commit": "<merged-sha>", "change": "add-status-feed" }
```

## Implementation

From the store, use the apply workflow (`openspec-apply-change` skill) after the
plan is merged and the lock is updated. It must:

- resolve `pulse-app` via `REPOS.md` (`../app`);
- read `pulse-app/AGENTS.md`, `.github/copilot-instructions.md`, and applicable
  path-scoped instructions before editing;
- work test-first, one scenario at a time, flipping `test-plan.md` red -> green;
- follow the app's branch/PR policy (`feat/add-status-feed`, PR, CI);
- stop on spec drift and update the store change instead of coding around it.

Then produce `verify.md` with fresh evidence and `DECISION: PASS`.

## App gate

```powershell
cd app
npm run verify
npm run e2e
```

PR requirements: five review lenses, PR template, `@copilot` review, all threads
resolved, branch current, `ci-gate` green. Post-merge: full Playwright
regression. Then archive the store change.

## Scope guardrails

- No auth, comments, teams, backend sync, search, export, rich text, attachments.
- `localStorage` gets a versioned key and a corrupt-data fallback.
- One behavior per task; no horizontal test-then-implement batches.
- Figma is optional; do not invent links or block on them.
