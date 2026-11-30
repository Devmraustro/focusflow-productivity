# Contributing to FocusFlow

Thanks for taking the time to contribute — it genuinely makes the project better.

This document is short on purpose. The TL;DR: be kind, be specific, write tests for new behavior, and keep the local-first spirit of the app.

## Before you start

FocusFlow is intentionally a small app. Before opening a PR for a new feature, please open an issue first to discuss whether it fits the scope. Bug fixes and documentation improvements can go straight to a PR.

## Setup

```bash
git clone https://github.com/Devmraustro/focusflow-productivity.git
cd focusflow-productivity
npm install
npm run dev
```

Node 20+ and npm 10+ are required.

## Development workflow

1. Create a branch off `main`:

   ```bash
   git checkout -b fix/short-descriptive-name
   ```

2. Make your changes. Keep commits focused — one logical change per commit is ideal.

3. Add tests for any new behavior. The existing suite lives under `tests/unit` and `tests/components`. Run them with:

   ```bash
   npm test
   ```

4. Make sure the production build still works:

   ```bash
   npm run build
   ```

5. Push your branch and open a pull request against `main`. Reference the issue number if there is one (e.g. `Closes #12`).

## Code style

- TypeScript strict mode is on. Don't disable it locally.
- Prefer named exports. The only default export is the App root.
- Use the `@/` alias for imports from `src/`.
- CSS is organized per-component with CSS Modules (`.module.css`). Shared design tokens live in `src/styles/global.css`.
- Keep components small. If a feature page grows past ~250 lines, extract subcomponents into the same feature folder.
- Don't add a dependency without justifying it in the PR description. The current stack is intentionally lean.

## Commit messages

Write commit messages the way you'd describe the change to a colleague:

- Imperative mood: "Add long-break cycle indicator" (not "Added").
- Lowercase first word is fine.
- Optional body explaining *why*, not *what*.

Examples of good messages:

- `Fix timer double-recording when tick fires after zero`
- `Add most-productive-day callout to analytics`
- `Tighten backup validation to reject missing goals array`

## Pull request checks

CI runs on every PR:

- `npm run build` — TypeScript + Vite production build
- `npm test` — the full Vitest suite

Both must pass before merge.

## Project layout

See the [README](README.md#project-structure) for the directory map. The short version: one folder per feature under `src/features/`, shared UI primitives in `src/components/`, state in `src/store/`, and side-effecting helpers in `src/services/`.

## Areas that especially need help

- **i18n**: The app is English-only today; an Arabic translation pass would be a great first contribution.
- **Accessibility audit**: Components are keyboard-reachable, but a full a11y review with axe would be valuable.
- **E2E tests**: We have unit and component coverage; Playwright smoke tests for the core flows (create task → start focus → see analytics) are the next gap.

## Questions?

Open a discussion on GitHub or comment on the relevant issue. Thanks again for helping out.
