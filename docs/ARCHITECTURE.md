# Target architecture — Pulse

- **Status:** target design for the stack pivot; implementation starts with
  `bootstrap-quarkus-angular`.
- **Current code:** the existing React/Vite shell is legacy scaffolding and is
  removed by the bootstrap change.
- **Related intent:** issue #7 (bootstrap), issue #2 (status feed).

## Stack

| Area | Choice | Why |
| --- | --- | --- |
| Language/runtime | Java 25 | Installed; matches Java conventions; Quarkus 3.31 supports it |
| Backend | Quarkus 3.31 LTS | Jakarta CDI/REST/Validation/Persistence, fast dev/test |
| Build | Maven 3.9.12 + Maven Wrapper | Installed; reproducible CI |
| API | Jakarta REST + Jackson + SmallRye OpenAPI | Standard, documented contract |
| Persistence | Hibernate ORM Panache + Flyway | Simple data layer; versioned schema |
| Dev/test DB | H2 (PostgreSQL compatibility mode) | No Docker on this machine |
| Prod DB | PostgreSQL | Realistic deployment profile |
| Frontend | Angular 21, TypeScript 5.9, standalone components, signals | Current Angular; Vitest is the default test runner |
| Frontend tests | Angular TestBed + Vitest; Playwright E2E | Fast unit tests + real journeys |
| Styling | SCSS + existing Pulse design tokens | Reuse the warm editorial direction |

Node 22.14 satisfies Angular 21's `^22.12.0` floor. No Node upgrade is required.

## Repository layout

```text
pulse-app/
├── backend/
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd
│   └── src/
│       ├── main/java/com/pulse/...
│       ├── main/resources/
│       │   ├── application.properties
│       │   └── db/migration/V1__init.sql
│       └── test/java/com/pulse/...
├── frontend/
│   ├── package.json
│   ├── angular.json
│   ├── proxy.conf.json
│   ├── src/app/...
│   └── e2e/
├── docs/
├── .github/
└── .sdlc/
```

One repo is deliberate for v1: one PR, one `ci-gate`, one E2E job. The store's
`REPOS.md`/`ROUTING.md` already model backend/frontend as areas; splitting into
two repos later does not change the schema.

## Backend

### Dependencies (Quarkus extensions)

- `quarkus-arc` (Jakarta CDI)
- `quarkus-rest`, `quarkus-rest-jackson` (Jakarta REST)
- `quarkus-hibernate-orm-panache`
- `quarkus-hibernate-validator`
- `quarkus-jdbc-h2`, `quarkus-jdbc-postgresql`
- `quarkus-flyway`
- `quarkus-smallrye-openapi`
- `quarkus-smallrye-health`
- `quarkus-junit5`, `rest-assured` (test)
- `quarkus-maven-plugin` for build/dev

### Packages

```text
com.pulse
├── PulseApplication
├── status
│   ├── api/            StatusUpdateResource, request/response records
│   ├── application/    StatusUpdateService (@ApplicationScoped, @Transactional)
│   ├── domain/         StatusUpdateRepository interface, domain errors
│   └── infrastructure/ StatusUpdateEntity, PanacheStatusUpdateRepository
├── projects
│   ├── api/            ProjectResource, ProjectResponse
│   ├── application/    ProjectService
│   ├── domain/         ProjectRepository
│   └── infrastructure/ ProjectEntity, PanacheProjectRepository
└── shared
    ├── error/          ProblemDetails, exception mappers
    └── validation/     shared validators if needed
```

Rules:

- Resources are thin: validate, call an application service, map to DTOs.
- Application services own transactions and business rules.
- Domain repository interfaces do not expose Panache types.
- Entities never cross the API boundary; use records for DTOs.
- Constructor injection (`@Inject`) is preferred; no field injection.
- Bean Validation annotations on request DTOs; violations become 400 Problem
  Details with field paths.
- No auth in v1; `authorName` is a demo value. Auth/OIDC is a later change.

### API contract v1

| Method | Path | Request | Response |
| --- | --- | --- | --- |
| GET | `/api/health` | — | `{ "status": "UP", "version": "..." }` |
| GET | `/api/projects` | — | `ProjectResponse[]` |
| GET | `/api/status-updates?projectId=` | optional filter | `StatusUpdateResponse[]` newest first |
| POST | `/api/status-updates` | `CreateStatusUpdateRequest` | 201 + `StatusUpdateResponse` + Location |
| PUT | `/api/status-updates/{id}` | `UpdateStatusUpdateRequest` | 200 + `StatusUpdateResponse` |
| DELETE | `/api/status-updates/{id}` | — | 204 |

Error shape: RFC 7807 `application/problem+json` with `title`, `status`,
`detail`, `instance`, and `errors[]` for validation.

### Data model

```text
projects(id uuid pk, name varchar, slug varchar unique, created_at timestamptz)
status_updates(
  id uuid pk,
  project_id uuid fk -> projects(id),
  author_name varchar,
  today varchar(500),
  blockers varchar(500),
  next_step varchar(500),
  created_at timestamptz,
  updated_at timestamptz
)
```

- Flyway migration `V1__init.sql` creates tables and seed projects.
- `quarkus.hibernate-orm.database.generation=none`.
- H2 uses `MODE=PostgreSQL`; migrations must avoid vendor-only SQL.
- `%dev` uses a file H2 database under `backend/data/` (gitignored); `%test`
  uses in-memory H2; `%prod` uses PostgreSQL env vars.

### Testing

- JUnit 5 unit tests for application rules.
- `@QuarkusTest` + REST Assured for the resource/contract, H2.
- Repository tests through the service/API (avoid testing Panache internals).
- Architecture test (ArchUnit optional) if package boundaries drift.
- Contract tests assert validation/problem-details/404/201 semantics.

### Run locally

```powershell
cd backend
.\mvnw.cmd quarkus:dev     # http://localhost:8080
```

`/q/health` is the Quarkus health endpoint; `/api/health` is the app's
frontend-friendly health response.

## Frontend

### Shape

```text
frontend/src/app
├── core/
│   ├── api/pulse-api.service.ts
│   ├── api/models.ts
│   └── config.ts
├── features/feed/
│   ├── feed-page.component.ts
│   ├── status-card.component.ts
│   └── project-filter.component.ts
├── features/composer/
│   └── composer.component.ts
├── shared/ui/ (empty state, error banner, loading skeleton)
├── app.component.ts
├── app.config.ts
└── app.routes.ts
```

- Standalone components; no NgModule.
- Signals for view state; `HttpClient` for the API.
- `proxy.conf.json` maps `/api` to `http://localhost:8080` in dev.
- Server is the source of truth; refetch after create/update/delete.
- Every API-backed screen has loading, empty, error, and validation states.
- Reuse the existing Pulse tokens (paper/ink/coral/teal, serif display) in SCSS.
- No Angular Material initially; keep the custom editorial UI.

### Testing

- Angular TestBed + Vitest for components/services; fake `HttpClient` responses.
- Playwright journey: load shell -> health connected -> post -> reload -> edit ->
  delete -> filter (feed part starts in issue #2).
- Accessibility: labels, focus, keyboard, contrast, reduced motion.

### Run locally

```powershell
cd frontend
npm install
npm start                  # http://localhost:4200, /api proxied to :8080
```

## CI

| Job | What it runs |
| --- | --- |
| `backend` | Java 25 + `./mvnw -B verify` |
| `frontend` | Node 22 + `npm ci` + `npm test -- --watch=false` + `npm run build` |
| `e2e` | backend + frontend, Playwright smoke/full |
| `ci-gate` | aggregator; required check |

Backend and frontend jobs run in parallel; E2E needs both. Cache Maven/npm. Keep
the full suite under ~15 minutes.

## Security

- No auth in v1; do not add a fake client-side auth check.
- Validate at the API boundary; never trust client IDs/ownership.
- Angular escapes template content; avoid `innerHTML` for user text.
- Panache parameter binding; no string-concatenated SQL.
- CORS only if frontend/backend are on different origins; dev proxy avoids it.
- Do not log request bodies or secrets; Problem Details must not leak stack
  traces.
- Add dependency/secret scanning as a separate hardening change.

## Observability

- Quarkus health (`/q/health`) and optional metrics.
- Structured logs with request IDs (later); no PII in logs.
- Frontend surfaces API failures with a retryable error banner.

## Migration plan

1. **`bootstrap-quarkus-angular`** (issue #7)
   - Remove the React/Vite shell.
   - Add `backend/` Quarkus skeleton with health + H2/Flyway + tests.
   - Add `frontend/` Angular shell that calls `/api/health`.
   - Replace CI with backend/frontend/E2E jobs; keep `ci-gate`.
   - No status feed CRUD.
2. **`add-status-feed`** (issue #2)
   - Backend project/status-update API + migrations.
   - Angular feed/composer/edit/delete/filter.
   - Full E2E journey.
3. Auth/OIDC, PostgreSQL deployment, observability, hardening.

## Open questions / assumptions

- Monorepo for v1; split into `pulse-api`/`pulse-web` later only if the workflow
  needs multi-repo.
- Quarkus 3.31 LTS over 4.0 for stability; revisit before production.
- H2 dev/test with PostgreSQL production; no Docker locally.
- Angular 21 with Vitest; no SSR.
- The existing Pulse visual direction carries over; new Figma frames are optional.
