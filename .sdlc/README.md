# .sdlc — workflow ledger

This folder connects the app to the planning store and holds review/validation
evidence.

| Path | Committed | Purpose |
| --- | --- | --- |
| `config.json` | yes | Project/store/command configuration |
| `store.lock.json` | yes | Pinned store commit + active change |
| `reviews/<change>/` | yes | Lens reports, verdict, PR triage, waivers |
| `validation/<change>.md` | yes | Post-merge regression report |
| `evidence/<change>/` | no | Raw red/green logs, traces, temporary artifacts |
| `state/` | no | Local cache; safe to delete |
| `logs/` | no | Command logs |

The derived truth is always GitHub + the store. These files are links and
evidence, not a second source of truth.

## Store lock

Before implementation, `.sdlc/store.lock.json` must point at the merged planning
commit and the change id. If the plan changes, merge the store update first and
bump the lock in the same app branch.

The OpenSpec lifecycle action `planning-gate` checks this before `apply`.
