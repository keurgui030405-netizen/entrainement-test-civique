## Context

The app already stores progress locally in `src/app/lib/progressStore.ts` under `civicExamProgress:v1`. That state tracks question attempts, mastered questions, viewed lessons, errors, and aggregate progress by objective and theme. Quiz answers are recorded as the user selects answers, while the result screen receives only the final score and total.

This change adds evolution tracking on top of the existing progress model. The feature must work offline, remain local-first, and preserve current question, lesson, and error behavior.

## Goals / Non-Goals

**Goals:**
- Persist completed quiz and questionnaire sessions with enough metadata to reconstruct progress over time.
- Compute evolution summaries from stored sessions, including recent average, best score, session count, trend, and weak themes.
- Keep summaries scoped by objective so different exam paths do not pollute each other.
- Add a storage migration path from the current versioned state.
- Make the data model reusable by Progression, Quiz Result, and future review experiences.

**Non-Goals:**
- User accounts, cloud sync, or multi-device history.
- Server-side analytics or telemetry.
- Replacing the existing per-question mastery and error tracking model.
- Changing the question bank format.

## Decisions

1. Store session history inside the existing progress state.

   Add a `sessions` collection to each objective progress record and increment the storage version to `2`. This keeps all user learning data in one local storage key and avoids a second migration surface.

   Alternative considered: create a separate `civicExamSessions` key. That would reduce migration pressure on the current state but would make objective resets, backups, and summary calculation more error-prone.

2. Record sessions at completion, not on each answer.

   Existing `recordAnswer` remains responsible for per-question mastery. A new session recording function should be called when a quiz, QCM, questionnaire, or exam-like run is completed.

   Alternative considered: update a live session after every answer. That enables resume-later behavior, but this change is about evolution after completed attempts and does not need in-progress session persistence.

3. Derive evolution metrics instead of storing cached summaries.

   Store raw completed sessions and calculate summaries through helper functions such as `getObjectiveEvolutionSummary` and `getThemeEvolutionSummary`. This avoids stale aggregates when storage is migrated, reset, or corrected.

   Alternative considered: store precomputed metrics for faster reads. Current data volume is small enough that derived summaries are simpler and safer.

4. Capture enough metadata for useful filtering.

   Each session should include an id, objective, mode, score, total, percentage, completed timestamp, duration when available, question ids, and theme ids. Theme-level performance can be computed by joining session question ids with question progress and question bank data.

   Alternative considered: store full answer details per session. That would support richer analysis but duplicates data already tracked by question progress and increases local storage size.

## Risks / Trade-offs

- Storage migration can discard progress if parsing is too strict -> Keep migration tolerant, default missing collections to empty objects, and preserve existing objective data.
- Session history can grow over time -> Store compact session records and consider a future retention limit only if local storage size becomes a problem.
- Trend metrics can be misleading with too few sessions -> Return neutral trends until a minimum of two completed sessions exists.
- Result screen may not have enough context today -> Pass completion metadata from quiz/exam flows or reconstruct it from the active question list before navigation.

## Migration Plan

1. Update `ProgressState.version` from `1` to `2`.
2. Add `sessions` to each objective progress object.
3. When reading version `1` data, migrate existing objectives by preserving `questions` and `lessons` and initializing `sessions` to an empty record.
4. Keep corrupt or unknown-version data behavior conservative by falling back to an empty state.
5. Rollback remains possible because the old app ignores unknown code changes only by replacing invalid versioned data with an empty state; this is acceptable for local mockup data but should be revisited before production persistence.

## Open Questions

- Should the UI label the tracked attempts as "questionnaires", "QCM", "sessions", or separate each mode visually?
- Should exam-mode attempts have separate trend calculations from training QCM attempts?
