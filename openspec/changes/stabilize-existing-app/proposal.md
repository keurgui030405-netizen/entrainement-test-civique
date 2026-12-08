## Why

The current application is feature-complete as a mockup, but its local development setup, assessment timing, and progress persistence are not yet protected by repeatable validation. Stabilizing these foundations now will reduce the risk of losing user progress or shipping inconsistent quiz and exam results before adding new features.

## What Changes

- Make development and production builds independent of locally present HTTPS certificate files.
- Add explicit type-checking and test commands for the project.
- Add automated coverage for progress migration, session recording, trends, weak areas, and objective resets.
- Correct exam duration recording when the timer expires automatically.
- Add lightweight validation for the static question and lesson datasets.
- Preserve the existing offline-first architecture and user-facing flows.

## Capabilities

### New Capabilities

- `app-reliability`: Defines repeatable project validation, safe local startup, assessment timing, and dataset integrity checks.

### Modified Capabilities

- `user-progress-evolution`: The existing progress capability must remain correct under migration, reset, session recording, and exam completion validation.

## Impact

- Affects `vite.config.ts` and `package.json` development scripts.
- Affects `src/app/components/screens/ExamModeScreen.tsx`.
- Adds tests around `src/app/lib/progressStore.ts` and `src/app/lib/questionBank.ts`.
- Adds validation for the JSON files under `src/data/raw/`.
- Adds test tooling as a development dependency if not already available.
- Does not introduce a backend, user accounts, cloud synchronization, or new learning features.
