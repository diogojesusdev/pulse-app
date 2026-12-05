# Reviews

Lens reports live here, one folder per change:

```text
.sdlc/reviews/<change>/
├── spec.md
├── bugs.md
├── quality.md
├── security.md
├── tests.md
├── verdict.md
└── pr-triage.md
```

Use the contract in `docs/reviews/review-contract.md`. Reports are evidence, not
a substitute for the PR review. Every finding needs a disposition; waivers need
a human, a reason, and a follow-up issue.
