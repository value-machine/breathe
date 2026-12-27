# Brief: session polish (no new controls)

Owner request: "Improve this app independently of me. Don't increase complexity for the user." Run with the away switch on (`.claude/rules/agent-behavior.md` § When to ask): true ties are decided and logged here; stop-list items are parked as open rows.

## Problem

- Every visit starts from the default settings, so a regular user re-enters the same rhythm each time.
- On a phone the screen dims and locks during a long hold, which breaks an eyes-closed session (vision goal 1).
- On desktop the session can only be paused or stopped with the mouse.
- The browser tab gives no hint of the session when the user looks at another tab.

## Success check

- Play a session with changed settings, reload: the settings page shows those settings.
- During a session the screen does not sleep (Android Chrome, iOS Safari 16.4+).
- Space pauses and resumes, Escape stops.
- The tab title reads e.g. "Hold · 42 – Breathe" during a session and "Breathe" after it.
- No new buttons, settings or screens.

## Scope

In: the four items above. Out: recording completed sessions, Supabase sync, changing the auto-return to settings on finish (recorded decision), routing `/` to the breathe page.

Size: S.

## Decisions (agent, away switch)

| # | Decision | Options weighed | Why |
|---|----------|-----------------|-----|
| 1 | Save settings at Play, not on every change | on every change; at Play | Play means "this is the rhythm I use"; an abandoned experiment does not overwrite it. One write per session. |
| 2 | Per-device `localStorage`, one JSON key | localStorage; Supabase for logged-in users | No schema, no auth dependency, no cost; Supabase sync would be a data-model change (stop list) and stays open. |
| 3 | Invalid stored data falls back to defaults as a whole | per-field merge; whole fallback | Simpler and safe when bounds change; the only cost is re-entering settings once. |
| 4 | Wake lock and title hooks in `src/shared/hooks/` | feature hooks; shared | Both are generic browser mechanisms, named by role (code-style F1). |
| 5 | Space is ignored when a button or field has focus | always toggle; skip focused controls | A focused Pause button already toggles on Space; acting twice would cancel out. |

## Open (parked for the owner)

- Record completed sessions (a history) — new stored data.
- Sync settings for logged-in users via Supabase — schema and auth change.
- Make `/` open the breathe page instead of the harness home — changes what every visitor sees first.
