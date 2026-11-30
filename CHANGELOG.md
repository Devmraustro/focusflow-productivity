# Changelog

All notable changes to FocusFlow are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] — 2026-11-29

### Added
- Dashboard with daily overview: completed tasks, focus time, open tasks,
  daily completion rate, and live goal progress.
- Task manager: create, edit, delete, prioritize (low/medium/high), categorize
  (study/programming/personal/business/health), filter, and search.
- Pomodoro timer with focus / short break / long break modes, pause / resume /
  reset / skip controls, optional chime, per-task session binding, and a
  deadline-based engine that survives background-tab throttling.
- Daily goals with target focus minutes and target completed tasks, plus live
  progress bars.
- Analytics page with a 7-day focus chart (Recharts), weekly breakdown table,
  and a "most productive day" highlight.
- Settings: light / dark theme, Pomodoro durations, long-break interval,
  sound toggle, auto-start breaks / Pomodoros, backup export / import,
  settings reset, and full data wipe.
- Versioned `localStorage` schema with corruption recovery and automatic
  backup of broken payloads.
- Strict TypeScript across the codebase.
- 60+ Vitest unit and component tests covering stores, storage I/O, backup
  parsing, date/format helpers, and key component interactions.
- GitHub Actions CI workflow that runs the build and tests on every push
  and pull request.
- MIT license, contributing guide, and security policy.

[1.0.0]: https://github.com/Devmraustro/focusflow-productivity/releases/tag/v1.0.0
