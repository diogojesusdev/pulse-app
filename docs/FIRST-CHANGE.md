# First change — add-status-feed

This is the handoff. The app shell is intentionally empty; this change turns it
into a usable status board.

## Status

- Change id: **`add-status-feed`**
- Intent issue: **not created yet** (create it after the GitHub repo exists)
- Figma: **not created yet** (frames described below)
- Store: empty; the change has not been proposed
- Next action: create the issue + Figma frames, then run the OpenSpec prompt

## Intent (copy into the issue)

**Problem:** The team has no lightweight place to say what is moving, what is
blocked, and what comes next. Status is scattered across chat and meetings.

**Target users:** A small product/engineering team that wants a daily check-in
without another heavy tool.

**Outcomes:** A user can post a status update (Today, Blockers, Next, Project),
see it in a newest-first feed, reload the page without losing it, and edit or
delete their own update. Empty, validation, and error states are clear.

**Success metrics:** The first update can be posted in under 30 seconds; reload
preserves it; no console errors; keyboard-only flow works.

**Non-goals:** Auth, teams, comments, reactions, notifications, backend sync,
search, export, rich text, attachments, Figma embeds.

**Design:** See `docs/design/pulse-brief.md`; Figma frames pending.

## Suggested scope

1. Data model + versioned localStorage adapter.
2. Composer with Today (required), Blockers, Next, Project.
3. Feed, newest first, with author and relative time.
4. Edit and delete with confirmation.
5. Empty and validation states; corrupt-storage fallback warning.
6. Playwright journey: post -> reload -> edit -> delete.
7. Component tests for validation/persistence; reduced motion/focus states.

## Figma frames to create

- Feed / desktop / empty and populated
- Feed / mobile
- Composer / default and validation
- Edit + delete confirmation
- Style tile: tokens, type, mood

## Prompt sequence (Copilot CLI, app root)

```text
Read AGENTS.md and docs/FIRST-CHANGE.md.
Run /openspec-propose add-status-feed using the pulse-specs store.
Ask me for the intent issue and Figma links, then draft proposal,
specs, design, and tasks. Do not write app code yet.
```

After the plan PR is reviewed and merged:

```text
Read the approved change from pulse-specs and update .sdlc/store.lock.json
to the merged store commit. Then /openspec-apply-change add-status-feed,
working test-first and stopping if the spec is ambiguous.
```

After implementation:

```text
Run the five review lenses in docs/reviews/review-contract.md in fresh
contexts, consolidate the verdict, and only then open the PR.
```

## Gates

- Human approves the intent and Figma frames.
- `openspec validate add-status-feed --strict --store pulse-specs` passes.
- Planning PR merged; store lock updated.
- `npm run verify` and `npm run e2e` pass.
- Five review lenses clean or waived.
- PR review threads resolved; `ci-gate` green; merged.
- Post-merge full Playwright regression passes.
- Change archived; specs synced.

## Do not

- Build auth/comments/backend as part of this change.
- Invent behavior the spec does not cover.
- Use `localStorage` without a schema/version and a corrupt-data fallback.
- Skip the E2E or the accessibility states to save time.
