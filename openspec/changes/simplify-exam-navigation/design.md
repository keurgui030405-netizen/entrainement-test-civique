## Context

The exam screen already shows the current question, answered count, timer, and previous/next controls. The 40-cell grid is useful for jumping to a question but is too tall for the primary mobile flow.

## Goals / Non-Goals

**Goals:**

- Keep the question screen compact.
- Preserve direct access to every question.
- Make unanswered and answered states visible when the list is opened.

**Non-Goals:**

- Changing the exam blueprint, scoring, timer, or answer model.
- Adding a new route or modal dependency.

## Decisions

- Use local component state to toggle an inline question navigator. This avoids introducing a new overlay component and keeps keyboard and mobile behavior simple.
- Show `Question {currentQuestion + 1} / {totalQuestions}` near the existing progress bar.
- Keep the navigator below the answer card but collapsed by default.
- Use existing button styles and color semantics: primary for current, success for answered, neutral for unanswered.

## Risks / Trade-offs

- Direct navigation becomes one extra tap away → The compact layout is the default, while the full navigator remains available.
- The inline list can still be tall when opened → This is intentional and only affects users who request direct navigation.
