# Design brief — Pulse

This is the design intent for the fixture. It is intentionally small. The first
change is `add-status-feed`.

## Product

Pulse is a lightweight team status board. One check-in answers three questions:

- **Today:** what is the one thing moving?
- **Blockers:** what is stuck, and who owns it?
- **Next:** what is the hand-off?

No accounts, no backlog, no notifications in v1. Local-first and calm.

## Tone

Warm editorial, not enterprise grey. Paper, ink, coral, and a deep green. Serif
display type, quiet sans-serif UI. Generous white space. A single strong idea per
screen.

## Current shell (already built)

- Header: Pulse mark, "SDLC workflow fixture" badge, week label.
- Hero: "Everyone knows what's moving." with principles and a glance card.
- Feed: empty panel with a "No updates yet" state.
- Footer: product + fixture line.

The shell establishes tokens and layout. The first change adds the real feed.

## First change: add-status-feed

### Screens and states

1. **Feed — empty**
   - Existing empty state; no composer yet in the shell.
   - After the change: composer + empty feed.
2. **Composer**
   - Fields: Today (required), Blockers (optional), Next (optional), Project
     (select; default "General").
   - Primary action: "Post update". Disabled until Today has content.
   - Character limit: 280 per field (proposal can adjust).
   - Validation: inline message if Today is empty; no toast-only errors.
3. **Feed — populated**
   - Newest first. Card shows author initials/name, relative time, project tag,
     Today, Blockers (if any), Next (if any), edit/delete actions.
   - Empty states for a filtered project.
4. **Edit**
   - Inline or dialog; preserve the same validation. Cancel restores.
5. **Delete**
   - Confirmation with the update preview; destructive action clearly marked.
6. **Persistence**
   - Reload keeps updates. Corrupt/invalid storage falls back to empty with a
     non-blocking warning (do not crash).
7. **Responsive/a11y**
   - Single column under 700px; composer stacks.
   - Focus visible; labels; keyboard submit; reduced motion respected.
   - Contrast: ink on paper, coral only for accents/large text.

### Data model (proposal can refine)

```ts
type StatusUpdate = {
  id: string
  author: string
  project: string
  today: string
  blockers?: string
  next?: string
  createdAt: string // ISO
  updatedAt?: string
}
```

Storage key is versioned, e.g. `pulse.updates.v1`.

### Out of scope for the first change

Auth, teams, comments, reactions, notifications, backend sync, search, export,
rich text, attachments, Figma embedding. Those are later changes.

## Tokens (from `src/styles.css`)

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

Create or use a file named **Pulse — fixture**. Frames:

- Feed / desktop / empty + populated
- Feed / mobile / populated
- Composer / default + validation
- Edit + delete confirmation
- A small style tile (tokens, type, mood)

Use the Figma MCP server with targeted frame links. Save design notes and exports
under `docs/design/add-status-feed/`; treat Figma as the source and the notes as
the durable reference.

If Figma is unavailable, commit wireframes/screenshots and mark the limitation;
the design gate still applies.

## Design review checklist

- [ ] Every in-scope state represented (empty, populated, validation, edit,
      delete, mobile).
- [ ] Tokens match the app; no invented one-off colors.
- [ ] Copy is final or marked draft.
- [ ] Accessibility notes: focus, labels, keyboard, contrast, reduced motion.
- [ ] Human approved the frame(s) before implementation.
