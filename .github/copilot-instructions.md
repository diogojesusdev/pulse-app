# Copilot instructions — Pulse

Read `AGENTS.md` first. It has the hard rules and the current status.

## Stack

- Backend: Java 25 + Quarkus 3.31 LTS, Jakarta CDI/REST/Validation/Persistence,
  Hibernate ORM Panache, Flyway. H2 dev/test; PostgreSQL prod.
- Frontend: Angular 21, TypeScript, standalone components, signals, typed
  `HttpClient`, SCSS. Vitest for unit/component tests; Playwright for E2E.
- Monorepo: `backend/` + `frontend/`.
- Warm editorial design tokens; reuse them instead of inventing colors/spacing.
- The current React/Vite shell is legacy and is removed by
  `bootstrap-quarkus-angular`.

## Commands

After the bootstrap lands:

```powershell
cd backend
.\mvnw.cmd quarkus:dev
.\mvnw.cmd verify

cd ../frontend
npm install
npm start
npm test
npm run build
npm run e2e
```

## Before writing code

1. Read the active OpenSpec change from the `pulse-specs` store:
   `openspec status`, `openspec show <change> --store pulse-specs`.
2. Confirm `.sdlc/store.lock.json` points at the merged planning commit.
3. Read `docs/ARCHITECTURE.md` and the target area's conventions.
4. Restate the acceptance criteria and the test plan in one short message.
5. If the spec is missing, ambiguous, or contradicted by the code, stop and
   update the store change first. Do not silently invent behavior.

## Conventions

- Small vertical slices; one behavior per PR.
- Tests first: write the failing test, capture why it fails, make it pass.
- Backend-first for API changes: contract + failing API/repository test, then
  implementation, then the Angular client.
- No entity objects in API responses; DTO records at the boundary.
- `@Transactional` on application services, not resources.
- Bean Validation on requests; Problem Details for failures.
- Flyway owns schema changes; migrations must run on H2 and PostgreSQL.
- Every new UI state needs a component test and an E2E assertion (loading, empty,
  populated, validation, error, persistence as relevant).
- Use semantic HTML, labels, focus states, and keyboard navigation. Respect
  `prefers-reduced-motion`.
- No new dependency without a design/security note in the change.
- Keep components small and behavior-testable; separate pure data logic from
  rendering.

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

Stack replan complete; implementation not started. The first change is
`bootstrap-quarkus-angular` (issue #7); the status feed follows as issue #2 after
the bootstrap lands. Do not build auth, comments, or deployment infrastructure
until the store has an approved change for them.
