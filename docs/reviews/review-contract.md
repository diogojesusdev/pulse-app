# Review contract

Reviews are independent, evidence-based, and separate from implementation.

## Rules

- The author never reviews its own diff in the same session.
- Run each lens in a fresh session/subagent with the diff, the intent issue, the
  store change, the design notes, and the test results.
- Findings cite file:line or command output. No evidence, no finding.
- The human owns waivers. A waiver needs a reason, risk owner, and an issue or
  expiry.
- Copilot PR review is an extra signal, not a substitute for the lenses.

## Lenses

| Lens | Question | Typical evidence |
| --- | --- | --- |
| Spec/intent drift | Does the diff implement exactly the approved behavior, no more, no less? | Requirement ↔ test ↔ code map; scope creep |
| Correctness/bugs | What breaks under real inputs, time, storage, failure? | API validation, transaction boundaries, migrations, edge cases, data loss |
| Architecture/quality | Is it in the right place, with clear boundaries and low complexity? | Package/layer boundaries, DTO/entity separation, dependency direction, duplication |
| Security/privacy | What can be abused or leak? Are inputs/outputs and storage safe? | SQL injection, XSS, validation, CORS, secrets, permissions, deps |
| Tests/E2E/a11y | Do tests prove the behavior and the journey? Is it accessible? | Backend contract tests, Angular/Vitest tests, Playwright, keyboard/axe |

## Finding contract

Every finding has:

- `id` (e.g. `SPEC-001`, `SEC-002`)
- `lens`
- `severity`: **BLOCKER**, **MAJOR**, **MINOR**, **NIT**
- `status`: open / fixed / waived / deferred
- `location` (file:line or URL)
- `requirement` (REQ id or "n/a")
- `evidence` (command, trace, screenshot)
- `recommendation`
- `owner`

**BLOCKER** = correctness, security, data loss, unmet requirement, broken build.
**MAJOR** = fix or waive with a follow-up issue. **MINOR** = fix if cheap.
**NIT** = optional.

## Report template

```markdown
# <Lens> review — <change-id>

- Commit: `<sha>`
- Reviewer/session:
- Inputs: diff, intent, proposal, specs, design, tasks, test results
- Verdict: PASS / PASS WITH WAIVERS / FAIL

## Findings

| ID | Severity | Location | Requirement | Evidence | Recommendation | Status |
| --- | --- | --- | --- | --- | --- | --- |
| SPEC-001 | BLOCKER | `backend/src/main/java/com/pulse/status/api/StatusUpdateResource.java:42` | REQ-status-001 | ... | ... | open |

## Coverage notes

## Commands run
```

Save reports in `.sdlc/reviews/<change>/` and consolidate into `verdict.md`.

## PR thread triage

Every review comment gets a disposition: **accept**, **partial**, **decline**, or
**defer**. Record the rationale, commit SHA or follow-up issue, reply, and
resolved state in `.sdlc/reviews/<change>/pr-triage.md`.

## Useful Copilot commands

```powershell
# Local code review of the branch vs main
copilot -p "/review the changes on this branch compared to main. Focus on bugs, regressions, and missing tests." -s

# Request the hosted Copilot review on the PR
gh pr create --draft --reviewer @copilot
gh pr edit <n> --add-reviewer @copilot
```
