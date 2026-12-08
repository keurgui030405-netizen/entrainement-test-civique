## 1. Progress Data Model

- [x] 1.1 Extend `ProgressState` and `ObjectiveProgress` with a version 2 session history model.
- [x] 1.2 Add types for completed assessment sessions, assessment modes, evolution summaries, trends, and weak-area summaries.
- [x] 1.3 Implement tolerant migration from version 1 progress data to version 2 while preserving questions and lessons.
- [x] 1.4 Ensure `clearObjectiveProgress` removes session history together with the objective's existing progress.

## 2. Session Recording

- [x] 2.1 Add a `recordAssessmentSession` helper that stores objective, mode, score, total, percentage, completion date, question ids, and theme ids.
- [x] 2.2 Update quiz completion flow to record QCM/questionnaire sessions before navigating to the result screen.
- [x] 2.3 Update exam-style completion flow to record exam sessions with a distinct mode.
- [x] 2.4 Prevent duplicate session records when the result screen is revisited or re-rendered.

## 3. Evolution Metrics

- [x] 3.1 Add selectors that return objective-scoped completed sessions sorted by completion date.
- [x] 3.2 Add objective evolution summary calculation for total sessions, best score, recent average, and trend.
- [x] 3.3 Return a neutral trend when fewer than two sessions are available.
- [x] 3.4 Add weak-area summary calculation using unresolved wrong answers and recent low performance by theme.

## 4. User Interface

- [x] 4.1 Extend the Progression screen to show session count, best score, recent average, and trend.
- [x] 4.2 Add weak-area information to the Progression screen without removing existing mastery, lessons, and errors displays.
- [x] 4.3 Extend the Quiz Result screen to show relevant evolution feedback after a completed session.
- [x] 4.4 Keep empty states readable when no completed sessions exist yet.

## 5. Verification

- [ ] 5.1 Add or update tests for version 1 migration, corrupt storage fallback, and objective-scoped session history.
- [ ] 5.2 Add or update tests for evolution summary and weak-area calculations.
- [ ] 5.3 Manually verify quiz, questionnaire, exam, objective switching, and progress reset flows.
- [x] 5.4 Run the project validation commands and fix any type, lint, or build failures.
