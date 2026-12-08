## Why

Users can currently see a snapshot of their progress, but they do not have a clear view of how their performance evolves across questionnaires and QCM sessions. Adding evolution tracking will make the app more useful for exam preparation by showing trends, recent activity, weak areas, and improvement over time.

## What Changes

- Add persistent tracking for completed quiz/questionnaire sessions, including score, total questions, date, objective, mode, and covered themes.
- Add evolution metrics derived from session history, such as recent average score, best score, completed sessions, answer volume, and progress trend.
- Extend progress summaries so the Progression screen can show both current mastery and historical evolution.
- Keep existing per-question, per-theme, lesson, and error tracking behavior intact.
- Support local/offline persistence using the existing progress storage approach.

## Capabilities

### New Capabilities
- `user-progress-evolution`: Tracks and summarizes the user's evolution across questionnaires and QCM sessions.

### Modified Capabilities

None.

## Impact

- Affects the progress persistence layer in `src/app/lib/progressStore.ts`.
- Affects quiz and exam completion flows that navigate to results.
- Affects progression and result screens that display user performance.
- May require a storage version migration from the current local progress state.
