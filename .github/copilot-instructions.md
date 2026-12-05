# Copilot instructions — Pulse

Read `AGENTS.md` first. It has the hard rules and the current status.

## Stack

- React 19 + TypeScript + Vite.
- Local-first: `localStorage` is the only persistence in v1. No backend, no API
  keys, no network calls in features unless a spec says otherwise.
- Vitest + Testing Library for unit/component tests; Playwright for E2E.
- Warm editorial design tokens in `src/styles.css`; reuse them instead of
  inventing colors/spacing.

## Commands

```powershell
npm run dev
npm run typecheck
npm test
npm run build
npm run e2e
npm run verify
```

## Before writing code

1. Read the active OpenSpec change from the `pulse-specs` store:
   `openspec status`, `openspec show <change> --store pulse-specs`.
2. Confirm `.sdlc/store.lock.json` points at the merged planning commit.
3. Restate the acceptance criteria and the test plan in one short message.
4. If the spec is missing, ambiguous, or contradicted by the code, stop and
   update the store change first. Do not silently invent behavior.

## Conventions

- Small vertical slices; one behavior per PR.
- Tests first: write the failing test, capture why it fails, make it pass.
- Every new UI state needs a component test and an E2E assertion (empty,
  populated, validation, persistence as relevant).
- Use semantic HTML, labels, focus states, and keyboard navigation. Respect
  `prefers-reduced-motion`.
- Strings live in the component unless localization is explicitly in scope.
- No new dependency without a design/security note in the change.
- Keep components small and behavior-testable; separate pure data logic from
  rendering.
- `localStorage` changes need a schema version and a migration/fallback plan.

## Review and PR rules

- The author never reviews its own implementation in the same session. Use the
  lenses in `docs/reviews/review-contract.md`.
- PRs use `.github/pull_request_template.md`, link the intent issue + store
  change, and include test/visual evidence.
- Request Copilot review: `gh pr create --reviewer @copilot` or
  `gh pr edit <n> --add-reviewer @copilot`.
- Never bypass `ci-gate`, force-push `main`, or commit secrets.
- After merge, run the post-merge Playwright regression before archiving.

## Current state

v0.1 shell only. The first change is `add-status-feed`; see
`docs/FIRST-CHANGE.md`. Do not build auth, comments, or a backend until the
store has an approved change for them.
