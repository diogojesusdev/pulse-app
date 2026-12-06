# Design brief — Pulse

This is the design intent for the fixture. It is intentionally small. The first
change is `bootstrap-quarkus-angular`; the status feed follows.

## Product

Pulse is a lightweight team status board. One check-in answers three questions:

- **Today:** what is the one thing moving?
- **Blockers:** what is stuck, and who owns it?
- **Next:** what is the hand-off?

No accounts, no backlog, no notifications in v1. Calm, fast, and server-backed
after the stack bootstrap.

## Tone

Warm editorial, not enterprise grey. Paper, ink, coral, and a deep green. Serif
display type, quiet sans-serif UI. Generous white space. A single strong idea per
screen.

## Current shell (legacy)

The existing React shell established the visual language:

- Header: Pulse mark, "SDLC workflow fixture" badge, week label.
- Hero: "Everyone knows what's moving." with principles and a glance card.
- Feed: empty panel with a "No updates yet" state.
- Footer: product + fixture line.

The bootstrap change removes the React implementation but carries these tokens
and layout decisions into Angular.

## Change 1: bootstrap-quarkus-angular

- Angular shell with the same header/hero/footer and empty feed panel.
- The shell calls `GET /api/health` and shows a small **connected** indicator
  when the Quarkus backend responds.
- States: loading (quiet skeleton), error (non-blocking banner with retry), and
  connected (small teal dot + "API connected").
- No composer or status CRUD yet.
- Keep the layout responsive; compose at mobile width from the start.

## Change 2: add-status-feed

### Screens and states

1. **Feed — empty**
   - Composer + empty feed; "No updates yet" with a short prompt.
2. **Composer**
   - Fields: Today (required), Blockers (optional), Next (optional), Project
     (select; default the first seeded project).
   - Primary action: "Post update". Disabled while submitting; never double-post.
   - Character limit: 280 per field (proposal can adjust).
   - Validation: inline field errors from the API; no toast-only errors.
3. **Feed — populated**
   - Newest first. Card shows author initials/name, relative time, project tag,
     Today, Blockers (if any), Next (if any), edit/delete actions.
   - Empty state for a filtered project.
4. **Loading / error**
   - Initial load skeleton; retryable error banner on network/5xx.
   - Do not blank the feed on a failed refresh; show stale data + error.
5. **Edit**
   - Inline or dialog; preserve validation; Cancel restores server state.
6. **Delete**
   - Confirmation with the update preview; destructive action clearly marked.
7. **Persistence**
   - Reload keeps updates because they are server-side.
   - A failed request never fakes success; surface the error.
8. **Responsive/a11y**
   - Single column under 700px; composer stacks.
   - Focus visible; labels; keyboard submit; reduced motion respected.
   - Contrast: ink on paper, coral only for accents/large text.

### API-shaped data model

```ts
type StatusUpdate = {
  id: string            // UUID
  authorName: string
  project: { id: string; name: string; slug: string }
  today: string
  blockers?: string
  nextStep?: string
  createdAt: string     // ISO instant
  updatedAt: string     // ISO instant
}
```

Server is the source of truth. No `localStorage` persistence key.

### Out of scope

Auth, teams, comments, reactions, notifications, search, export, rich text,
attachments, Figma embedding, multi-repo split. Those are later changes.

## Tokens

The bootstrap ports these from the legacy `src/styles.css` into Angular SCSS.

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#f7f2e8` | page background |
| `--ink` | `#1d1a16` | primary text |
| `--muted` | `#6f675c` | secondary text |
| `--line` | `#d8cebd` | borders/dividers |
| `--coral` | `#d95d39` | accent / destructive accent |
| `--teal` | `#1f6f63` | positive / labels |
| `--card` | `#fbf8f1` | cards |
| serif | Iowan Old Style / Georgia | display |
| sans | Segoe UI / system-ui | UI |

## Figma

Figma is optional. Reuse the existing "Pulse — fixture" direction if it exists;
specific frame/node links go in `clarify.md`. Suggested frames for the feed
change:

- Feed / desktop / empty + populated
- Feed / mobile / populated
- Composer / default + validation
- Edit + delete confirmation
- Loading + API error
- A small style tile (tokens, type, mood)

Do not invent links. If Figma is unavailable, use the brief + wireframes and mark
the limitation; the design gate still applies.

## Design review checklist

- [ ] Every in-scope state represented (empty, populated, loading, error,
      validation, edit, delete, mobile).
- [ ] Tokens match the app; no invented one-off colors.
- [ ] Copy is final or marked draft.
- [ ] Accessibility notes: focus, labels, keyboard, contrast, reduced motion.
- [ ] Human approved the frame(s) before implementation.
