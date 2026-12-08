## Why

The exam screen currently renders all 40 question-navigation cells below the answer area. On mobile, users must scroll down to reach the navigation controls and then scroll again to submit, which makes the core assessment flow unnecessarily difficult.

## What Changes

- Replace the always-visible 40-question grid with a compact `Question X / 40` presentation and progress indicator.
- Keep direct question navigation available through an explicit expandable question list.
- Keep previous, next, answer status, and final submission behavior unchanged.

## Capabilities

### New Capabilities

- `exam-navigation`: Provides compact progress feedback and optional direct navigation during an exam.

### Modified Capabilities

None.

## Impact

- Affects `src/app/components/screens/ExamModeScreen.tsx` only.
- No changes to scoring, random selection, persistence, or exam timing.
