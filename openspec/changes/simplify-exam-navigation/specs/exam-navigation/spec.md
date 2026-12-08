## ADDED Requirements

### Requirement: Exam progress is compact by default
The exam screen SHALL show the current question number and total question count without rendering the full question navigator by default.

#### Scenario: User views an exam question
- **WHEN** an exam question is displayed
- **THEN** the screen shows the current position such as `Question 12 / 40` and keeps the main answer and navigation controls accessible without scrolling through all question cells

### Requirement: Direct question navigation remains available
The exam screen SHALL provide an explicit control to reveal the full question navigator.

#### Scenario: User opens the question list
- **WHEN** the user activates the question-list control
- **THEN** the screen reveals one navigation item per question with distinct current, answered, and unanswered states

### Requirement: Existing exam behavior is preserved
Changing the navigation presentation SHALL NOT change answer selection, scoring, timer behavior, or final submission.

#### Scenario: User jumps to another question
- **WHEN** the user selects a question from the revealed list
- **THEN** the selected question becomes current and previously selected answers remain unchanged

### Requirement: Mobile exam controls remain accessible
On narrow screens, the timer and progress summary SHALL use a compact layout, and the previous/next or submit controls SHALL remain accessible while the user reviews the question and answers.

#### Scenario: User answers on a mobile viewport
- **WHEN** the exam is displayed on a narrow screen
- **THEN** the question and answer choices remain visible without the timer block consuming the main viewport, and the navigation controls remain reachable without scrolling past the full question list
