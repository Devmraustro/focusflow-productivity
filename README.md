<div align="center">

<img src="brand/banner.svg" alt="FocusFlow" width="100%" />

# FocusFlow

**Focus on what matters. Make every day count.**

A minimalist, local-first productivity application combining task management, Pomodoro focus sessions, daily goals, and productivity analytics.

[![MIT License](https://img.shields.io/badge/license-MIT-22c55e?style=flat-square)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-3b82f6?style=flat-square)](CHANGELOG.md)
[![React 19](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tests](https://img.shields.io/badge/tests-61%20passing-22c55e?style=flat-square)](tests/)

[Features](#-features) · [Screenshots](#-screenshots) · [Getting Started](#-getting-started) · [Architecture](#-architecture) · [Roadmap](#-roadmap) · [Contributing](#-contributing)

</div>

---

Every number you see in FocusFlow — focus time, completion rates, weekly stats — comes from real tasks and sessions you logged. No synthetic data, no random charts.

## ✨ Features

<img src="docs/diagrams/features-overview.svg" alt="Six modules overview" width="100%" />

FocusFlow ships with six modules, each self-contained but reading from the same local state:

- **Dashboard** — A daily overview with completed tasks, focus time, open tasks, completion rate, and live goal progress.
- **Task Manager** — Create, edit, delete, prioritize (low/medium/high), and filter tasks across five categories (Study, Programming, Personal, Business, Health).
- **Pomodoro Timer** — Focus, short break, and long break cycles with pause/resume/skip, optional chime, and per-task session binding.
- **Daily Goals** — Set a daily focus-minute and task-completion target, then watch live progress fill up as you work.
- **Analytics** — A 7-day focus chart, weekly breakdown table, and "most productive day" callout, all computed from real sessions.
- **Settings** — Light/dark theme, custom Pomodoro durations, auto-start toggles, backup export/import, and full data wipe.

## 🖼 Screenshots

<table>
  <tr>
    <td width="50%" align="center"><b>Dashboard</b></td>
    <td width="50%" align="center"><b>Tasks</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/hero.svg" alt="Dashboard" /></td>
    <td><img src="docs/screenshots/tasks.svg" alt="Tasks" /></td>
  </tr>
  <tr>
    <td align="center"><b>Focus Timer</b></td>
    <td align="center"><b>Analytics</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/focus.svg" alt="Focus" /></td>
    <td><img src="docs/screenshots/analytics.svg" alt="Analytics" /></td>
  </tr>
  <tr>
    <td align="center"><b>Daily Goals</b></td>
    <td align="center"><b>Settings</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/goals.svg" alt="Goals" /></td>
    <td><img src="docs/screenshots/settings.svg" alt="Settings" /></td>
  </tr>
</table>

## 🚀 Getting Started

### Prerequisites

- Node.js 20+ (tested on Node 22 and 24)
- npm 10+

### Install and run

```bash
git clone https://github.com/Devmraustro/focusflow-productivity.git
cd focusflow-productivity
npm install
npm run dev
```

The dev server starts on http://localhost:5173.

### Available scripts

| Script                  | What it does                              |
| ----------------------- | ----------------------------------------- |
| `npm run dev`           | Start the Vite dev server with HMR        |
| `npm run build`         | Type-check and produce a production build |
| `npm run preview`       | Preview the production build locally      |
| `npm test`              | Run the full Vitest suite once            |
| `npm run test:watch`    | Run tests in watch mode                   |
| `npm run test:ui`       | Open the Vitest UI dashboard              |
| `npm run lint`          | Run oxlint                                |

## 🧭 User Flow

<img src="docs/diagrams/user-flow.svg" alt="User flow diagram" width="100%" />

A typical FocusFlow session goes: **plan tasks → set a goal → start a focus block → record the session automatically → review analytics**. The cycle repeats tomorrow, with yesterday's stats already on the chart.

## 🏗 Architecture

<img src="docs/diagrams/architecture.svg" alt="Architecture diagram" width="100%" />

No HTTP layer. No database. The browser is the only persistence target.

| Layer            | Choice                                   |
| ---------------- | ---------------------------------------- |
| UI               | React 19                                 |
| Language         | TypeScript (strict)                      |
| Build tool       | Vite                                     |
| State management | Zustand                                  |
| Routing          | React Router                             |
| Charts           | Recharts                                 |
| Icons            | Lucide                                   |
| Testing          | Vitest + Testing Library + jsdom         |

### Data flow

<img src="docs/diagrams/data-flow.svg" alt="Data flow diagram" width="100%" />

Every mutation flows in one direction: **input → store action → writeState → localStorage → next render**. No async, no side effects, no race conditions. The store is the single source of truth.

### Timer engine

<img src="docs/diagrams/timer-engine.svg" alt="Timer engine diagram" width="100%" />

The timer records a wall-clock `deadlineAt` timestamp instead of decrementing seconds. The UI ticks every 250ms and recomputes the remaining time from the deadline, so background-tab throttling or laptop sleep can't drift the timer. Sessions are recorded exactly once, the first time `tick` observes zero.

See [`docs/architecture.md`](docs/architecture.md) for the full write-up.

## 📁 Project Structure

```
focusflow-productivity/
├── brand/                  # Logo + banner assets
├── docs/
│   ├── architecture.md     # Full architecture write-up
│   ├── diagrams/           # SVG + PNG diagrams
│   └── screenshots/        # App screenshots
├── public/                 # favicon + static assets
├── src/
│   ├── app/                # App shell + routes
│   ├── components/         # Reusable UI primitives
│   ├── features/           # One folder per page
│   ├── store/              # Zustand stores
│   ├── services/           # storage + backup
│   ├── hooks/              # useTimerTick, useTheme, useStats
│   ├── types/              # Shared TypeScript types
│   ├── utils/              # date / format / id / sound helpers
│   └── styles/             # Global CSS with theme tokens
├── tests/
│   ├── unit/               # store, storage, date, format tests
│   └── components/         # TaskCard, TasksPage, StatCard tests
├── .github/workflows/      # CI
├── README.md
├── LICENSE
├── CONTRIBUTING.md
├── SECURITY.md
└── CHANGELOG.md
```

## 🧪 Testing

```bash
npm test
```

The suite covers store logic, storage I/O, backup parsing, date/format helpers, and key component interactions. **61 tests across 10 files**, all passing.

Key behaviors verified:

- Task CRUD, status transitions, pomodoro increment, whitespace trimming.
- Timer start/pause/resume/reset/skip and the "record exactly once" guarantee.
- Long-break interval cycle advancement.
- Storage corruption recovery and settings normalization.
- Backup validation rejecting non-JSON or shape-mismatched files.
- Stats bucketing only counts today's focus sessions and ignores yesterday's.

## 🗺 Roadmap

<img src="docs/diagrams/roadmap.svg" alt="Project roadmap" width="100%" />

### Shipped

- **v0.1.0** — Project scaffold, types, storage, Zustand stores.
- **v0.5.0** — All six features, theme system, backup/restore.
- **v1.0.0** — 60+ tests, CI workflow, full documentation, screenshots.

### Planned

- **v1.1.0** — Keyboard shortcuts (j/k navigation, `n` for new task, `f` to start focus), Arabic + English i18n, tag system.
- **v1.2.0** — Playwright E2E tests, monthly analytics view, optional IndexedDB backend.

Have an idea? Open a discussion or pick up an issue labeled `good first issue`.

## 🎯 Why FocusFlow?

Three principles shape every decision:

1. **Focus-first design** — Instead of a crowded task board, you can drop into a focus mode where only the current task and timer are visible.
2. **Honest analytics** — No synthetic numbers, no random charts. Every metric comes from real tasks and sessions you logged.
3. **Local-first privacy** — No accounts, no servers, no telemetry. Your data lives in your browser and can be exported any time as a JSON backup.

## 🔒 Privacy

FocusFlow stores all data in `localStorage` under the `focusflow:v1` key. No data ever leaves the browser — there are no analytics SDKs, no error reporting services, no fetch calls to external hosts. Clearing your browser storage erases everything; export a backup first if you want to keep your history.

See [SECURITY.md](SECURITY.md) for the full policy.

## 🤝 Contributing

Pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

By contributing you agree to abide by the code of conduct: **be kind, be specific, be patient**.

### Areas that especially need help

- **i18n** — The app is English-only today; an Arabic translation pass would be a great first contribution.
- **Accessibility audit** — Components are keyboard-reachable, but a full a11y review with axe would be valuable.
- **E2E tests** — We have unit and component coverage; Playwright smoke tests for the core flows are the next gap.

## 📜 License

[MIT](LICENSE) — © FocusFlow contributors.

## 🙏 Acknowledgements

Built with these excellent open-source projects:

- [React](https://react.dev) — UI framework
- [Vite](https://vitejs.dev) — Build tool
- [Zustand](https://github.com/pmndrs/zustand) — State management
- [Recharts](https://recharts.org) — Charts
- [Lucide](https://lucide.dev) — Icons
- [Vitest](https://vitest.dev) — Testing
- [Testing Library](https://testing-library.com) — Component tests

---

<div align="center">

<img src="brand/logo.svg" alt="FocusFlow logo" width="80" />

**FocusFlow** — Focus on what matters. Make every day count.

Made with care. Released under MIT.

</div>
