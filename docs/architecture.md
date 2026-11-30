# FocusFlow — Architecture

This document explains how FocusFlow fits together: the data model, the state layer, the storage strategy, and the timer engine.

## High-level diagram

```
┌──────────────────────────────────────────────────────────┐
│                       React UI                            │
│  Dashboard · Tasks · Focus · Analytics · Goals · Settings │
└───────────────────────┬──────────────────────────────────┘
                        │ reads + writes via hooks
┌───────────────────────▼──────────────────────────────────┐
│                    Zustand stores                         │
│  taskStore · sessionStore · timerStore · settingsStore · │
│                       goalStore                           │
└───────────────────────┬──────────────────────────────────┘
                        │ persist on every mutation
┌───────────────────────▼──────────────────────────────────┐
│              services/storage.ts                          │
│   Versioned schema (focusflow:v1) → localStorage          │
└──────────────────────────────────────────────────────────┘
```

No HTTP layer. No database. The browser is the only persistence target.

## State management

There are five Zustand stores, each owning one slice of state:

| Store             | Owns                                            | Persists to            |
| ----------------- | ----------------------------------------------- | ---------------------- |
| `taskStore`       | `Task[]`                                        | `focusflow:v1.tasks`   |
| `sessionStore`    | `FocusSession[]`                                | `focusflow:v1.sessions`|
| `timerStore`      | Runtime timer state (mode, deadline, runtime)   | (not persisted)        |
| `settingsStore`   | `Settings`                                      | `focusflow:v1.settings`|
| `goalStore`       | `DailyGoal[]`                                   | `focusflow:v1.goals`   |

Every mutation calls `writeState({ ...readState(), <slice> })` so the entire state is always serialized as one JSON blob. This keeps the schema cohesive and makes backup export a one-liner.

### Why Zustand instead of Redux?

The app has ~12 distinct state slices at most, no async middleware, and no cross-store selectors that need memoization. Zustand's `create` API gives us a typed store with selectors in a handful of lines per store. Redux would be overkill.

### Why not Context + `useReducer`?

Two reasons:

1. The timer store updates every 250ms while running. Context would re-render every consumer on every tick. Zustand's selector subscriptions only re-render components that read the value that changed.
2. Stores need to be callable from outside React (the timer tick callback, the chime player, the test setup). Zustand exposes `useStore.getState()` and `useStore.setState()` for exactly this case.

## Storage strategy

`src/services/storage.ts` defines a versioned schema:

```ts
interface StorageSchema {
  version: number;          // 1 today, 2 after the next migration
  tasks: Task[];
  sessions: FocusSession[];
  goals: DailyGoal[];
  settings: Settings;
}
```

The whole state is stored under one key (`focusflow:v1`) so a backup is a single `JSON.stringify`. The key includes the version so a future v2 can migrate alongside v1 without clobbering it.

### Resilience

`readState()` never throws. If the stored payload is:

- **Missing** → returns an empty state.
- **Not JSON** → stashes the broken payload in `focusflow:v1.backup` for manual recovery, then returns an empty state.
- **JSON but wrong shape** (e.g. `tasks` is a string) → same as above.
- **Missing individual settings keys** → merges stored settings over `DEFAULT_SETTINGS` so a v1.1 release that adds new options doesn't break a v1.0 backup.

### Backup

`services/backup.ts` validates an imported file by checking that `tasks`, `sessions`, `goals` are arrays and `settings` is an object. Anything else throws a clear error that the UI surfaces via a toast.

## Timer engine

The timer is the trickiest part of the app. Three guarantees:

1. **No drift across tab throttling.** Background tabs get throttled to ~1Hz by most browsers, and laptop sleep pauses `setInterval` entirely. If we decremented `remaining--` every tick, the timer would lose minutes after a sleep.

   Solution: the store records `deadlineAt: number` (a wall-clock ms timestamp) on `start`. Every `tick()` recomputes `remaining = max(0, ceil((deadlineAt - Date.now()) / 1000))`. If the browser sleeps for 5 minutes, the next tick sees `remaining = 0` and the session completes — exactly as it should.

2. **No double-recording.** Sessions are recorded exactly once. The store tracks `lastRecordedActual` — the first tick that sees `remaining === 0` flips it from `0` to the planned duration and records the session. Subsequent ticks see the flag set and skip the recording step.

3. **Accurate "actual duration" for interrupted sessions.** When the user clicks **Skip**, we compute `elapsed = now - startedAt` (capped at `plannedDuration`) and record it. The analytics layer only counts `status === "completed"` focus sessions toward focus minutes, so an interrupted session is logged for history but doesn't inflate the stats.

### Cycle advancement

The Pomodoro cycle is `focus → short break → focus → short break → … → long break (every Nth)`. The store tracks `focusCycleIndex` — incremented when leaving a focus session, reset to 0 when leaving a long break.

```
nextModeAfter("focus", idx=0)  → { mode: "short-break", nextIdx: 1 }
nextModeAfter("focus", idx=3)  → { mode: "long-break",  nextIdx: 4 } // assuming interval = 4
nextModeAfter("long-break", 4) → { mode: "focus",       nextIdx: 0 }
nextModeAfter("short-break", 2)→ { mode: "focus",       nextIdx: 2 }
```

### Auto-start

If `autoStartBreaks` is enabled, the Focus page kicks off the next break session ~800ms after the chime finishes. Same for `autoStartPomodoros` on the focus side. Both default to off so the user stays in control.

## Stats computation

`hooks/useStats.ts` derives:

- **Daily stats**: filter sessions by `isSameLocalDay(startedAt, today)` and `mode === "focus"` and `status === "completed"`, sum `actualDuration`.
- **Weekly stats**: build the 7-day key list ending today, compute per-day stats for each, sum.
- **Most productive day**: the day with the highest focus minutes this week.

Tasks completed today are counted by reading `completedAt` and matching the local-day key. Yesterday's completions never leak into today.

## Routing

`react-router-dom` with six routes:

| Path         | Page              |
| ------------ | ----------------- |
| `/`          | Dashboard         |
| `/tasks`     | Tasks             |
| `/focus`     | Pomodoro timer    |
| `/analytics` | Analytics         |
| `/goals`     | Daily goals       |
| `/settings`  | Settings          |

The catch-all `*` redirects to the dashboard.

## Styling

CSS Modules per component, with shared design tokens in `src/styles/global.css`. Tokens are CSS custom properties scoped to `:root` (light) and `[data-theme="dark"]` (dark). The `useTheme` hook flips the `data-theme` attribute on `<html>` and the tokens cascade automatically.

No Tailwind, no CSS-in-JS. The token set is small enough (~25 variables) that hand-rolled CSS reads cleaner than utility classes for this app's visual density.

## Build

Vite produces a single `index.html` plus hashed JS and CSS bundles in `dist/`. The bundle is ~740 KB (220 KB gzipped) before any code-splitting — most of that is Recharts and Lucide. Code-splitting is on the roadmap; for a local-first app that loads once and runs offline, the trade-off wasn't worth the added complexity today.
