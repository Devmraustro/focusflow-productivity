# Security policy

## Reporting a vulnerability

FocusFlow is a client-only application with no backend, no telemetry, and no third-party API calls. The attack surface is therefore limited to the browser itself and to the dependencies bundled into the production build.

If you believe you've found a security issue — for example, a malicious backup file that escapes validation, an XSS vector in task titles, or a vulnerable dependency — **please do not open a public issue**. Instead, use GitHub's private vulnerability reporting:

1. Go to https://github.com/Devmraustro/focusflow-productivity/security/advisories/new
2. Fill in the template with reproduction steps and affected versions.
3. Submit. You'll get a private advisory thread.

I'll acknowledge within 72 hours and aim to ship a fix or mitigation within 14 days, depending on severity.

## Supported versions

Only the latest release on the `main` branch receives security updates. If you're running an older checkout, please update before reporting.

## What's in scope

- XSS through task titles, descriptions, or backup import.
- Backup file parsing that crashes the app or escapes the JSON sandbox.
- Storage corruption that could leak data across origins.
- Vulnerable production dependencies (run `npm audit` for a quick check).

## What's out of scope

- Issues in the browser itself (e.g. a Chrome `localStorage` bug).
- Attacks that require physical access to the user's machine.
- Social engineering.

## Data handling reminder

FocusFlow stores all data in `localStorage` under the `focusflow:v1` key. Clearing your browser storage erases it. Exporting a backup writes a JSON file to your downloads folder — that file contains every task, session, goal, and setting you've logged, so treat it as sensitive.

No data ever leaves the browser. There are no analytics SDKs, no error reporting services, no fetch calls to external hosts.
