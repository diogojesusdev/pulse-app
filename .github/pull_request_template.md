## Summary

<!-- One paragraph: the user-visible outcome. -->

## Traceability

- Intent: #<issue>
- Store change: `<change-id>` (planning PR: <link>, store commit: `<sha>`)
- Design: <Figma link or "no UI">
- Plan: `openspec show <change-id> --store pulse-specs`

## What changed

-

## Spec coverage

| Requirement | Test |
| --- | --- |
| REQ-... | `backend/src/test/...`, `frontend/src/app/...spec.ts` |

## Verification

- [ ] `cd backend && ./mvnw verify`
- [ ] `cd frontend && npm test`
- [ ] `cd frontend && npm run build`
- [ ] `cd frontend && npm run e2e` (or the focused Playwright command)
- [ ] Manual smoke of the changed screens/API
- [ ] Empty / loading / error / validation states checked
- [ ] Accessibility: keyboard + labels + contrast
- [ ] Migrations run on H2 and PostgreSQL (if schema changed)

## Risk / rollback

<!-- What can go wrong? How do we roll back? -->

## Review

- Lens reports: <links>
- Waivers: <none or link>
