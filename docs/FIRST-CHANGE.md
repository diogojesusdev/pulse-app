# First changes — bootstrap the stack, then the status feed

Two changes, in order. Both run through the store's **tdd-workflow** schema.

## Status

- **Change 1:** `bootstrap-quarkus-angular`
  - Intent: https://github.com/diogojesusdev/pulse-app/issues/7
  - Not proposed yet
- **Change 2:** `add-status-feed`
  - Intent: https://github.com/diogojesusdev/pulse-app/issues/2
  - Blocked on change 1 landing
- **Store:** `pulse-specs`; schema `tdd-workflow`
- **Figma:** optional; reuse `docs/design/pulse-brief.md`. No new frames required
  for the bootstrap; the status feed can add specific frame links if available.
- **Current code:** legacy React/Vite shell; removed in change 1.
- **Next action:** run planning from the **store**, not `app/`.

## Why from the store

The schema plans in the store and crosses into the target repo only during
`apply`. `store/REPOS.md` points `pulse-app` at `../app`, so the agent can read
app conventions, write backend/frontend code, and verify there.

## Change 1 — bootstrap-quarkus-angular

### Scope

1. Remove the legacy React/Vite shell.
2. Create `backend/`:
   - Maven + Quarkus 3.31 LTS, Java 25.
   - Jakarta CDI/REST/Validation/Persistence, Panache, Flyway.
   - H2 dev/test; PostgreSQL `%prod` profile (no local Docker requirement).
   - `GET /api/health` returning `{status, version}`; `/q/health` enabled.
   - Flyway `V1__init.sql` + seed projects (schema can be minimal).
   - JUnit 5 + `@QuarkusTest` + REST Assured tests.
3. Create `frontend/`:
   - Angular 21 standalone app, SCSS, design tokens from the Pulse shell.
   - Typed `HttpClient` service; `GET /api/health` call.
   - A shell that shows connected/loading/error states.
   - Angular TestBed + Vitest tests.
   - Playwright smoke: page loads, health connected, no console errors.
4. Replace CI with backend/frontend/E2E jobs and keep `ci-gate`.
5. Update docs/AGENTS/README to the target layout.

### Out of scope

Status-update CRUD, auth, PostgreSQL deployment, comments, search, new Figma
frames, multi-repo split.

### Design notes

- Monorepo in `pulse-app` for v1 (`backend/` + `frontend/`), not two repos.
- Backend package-by-feature with `api/application/domain/infrastructure`.
- No entity leakage; DTO records at the boundary.
- H2 in PostgreSQL compatibility mode; migrations must stay portable.
- Angular dev proxy `/api` -> `:8080`; no CORS in dev.
- The old visual language (paper/ink/coral/teal, serif display) carries over.

### Gate

- Clarify, proposal, specs, design, review, test-plan, tasks all exist in the
  store; review verdict honored.
- Planning PR merged; app store lock updated.
- `mvn verify` (backend), `npm test` + `npm run build` (frontend), Playwright
  smoke, `ci-gate` green.
- Post-merge Playwright smoke passes.
- `verify.md` decision PASS or PASS_WITH_WARNINGS.

## Change 2 — add-status-feed

After the bootstrap lands:

- Backend: projects + status-updates CRUD, validation, Problem Details, Flyway
  table, `@QuarkusTest` contract tests.
- Frontend: feed, composer, project filter, edit/delete, loading/empty/error/
  validation states, tokens/a11y.
- E2E: post → reload → edit → delete → filter.
- No auth/comments/backend sync beyond the Quarkus API.

## Planning session

```powershell
cd store
copilot
```

Then:

```text
Read AGENTS.md, ARCHITECTURE.md, REPOS.md, and
openspec/schemas/tdd-workflow/README.md.
Create the change: openspec new change bootstrap-quarkus-angular.
Use tdd-continue one artifact at a time.
Start with clarify: use grill-me, ask me the questions, and record my answers.
Reference intent issue #7. Do not write app code during planning.
```

Artifacts, in order:

1. `clarify.md` — questions, scope, target repo/areas, branch, design links
2. `proposal.md` — why, capabilities, affected areas, impact
3. `specs/**/spec.md` — behavior + happy/failure scenarios
4. `design.md` — architecture, API contract, data model, testability, security
5. `review.md` — independent adversarial review; `REVISE` blocks
6. `test-plan.md` — every scenario -> named test, starting red
7. `tasks.md` — backend-first red/green/refactor triples, then frontend/E2E

## Planning gate

```powershell
cd store
openspec status --change bootstrap-quarkus-angular
openspec instructions review --change bootstrap-quarkus-angular --json
openspec validate bootstrap-quarkus-angular --strict
```

Open a planning PR in `pulse-specs`; it must pass `openspec-validate` and
`review-gate`. Merge after human approval. Then pin the merged store commit in
the app:

```json
// app/.sdlc/store.lock.json
{ "store": "pulse-specs", "commit": "<merged-sha>", "change": "bootstrap-quarkus-angular" }
```

## Implementation

From the store, use the apply workflow (`openspec-apply-change`) after the plan
is merged and the lock is updated. It must:

- resolve `pulse-app` via `REPOS.md` (`../app`);
- read `pulse-app/AGENTS.md`, `.github/copilot-instructions.md`, and the target
  architecture before editing;
- work backend-first, one test-first scenario at a time, then the Angular client;
- follow the app branch/PR policy (`feat/bootstrap-quarkus-angular`, PR, CI);
- stop on spec drift and update the store change instead of coding around it;
- produce `verify.md` with fresh evidence and `DECISION: PASS`.

## App gate

```powershell
cd app/backend
.\mvnw.cmd verify
cd ../frontend
npm test
npm run build
npm run e2e
```

PR requirements: five review lenses, PR template, `@copilot` review, all threads
resolved, branch current, `ci-gate` green. Post-merge: full Playwright
regression. Then archive the store change.

## Scope guardrails

- Do not keep React code “just in case”; git history has it. One bootstrap PR.
- Do not add auth, comments, or deployment infrastructure in the bootstrap.
- Do not invent a Figma link; reuse the design brief.
- No entity objects in API responses; no business logic in resources.
- No H2-only SQL; migrations must run on PostgreSQL too.
- No horizontal test-then-implement batches.
