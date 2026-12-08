## Purpose

Track and summarize the user's evolution across completed questionnaires, QCM, quiz, and exam-style assessment sessions.

## Requirements

### Requirement: Completed assessment sessions are recorded
The system SHALL persist a compact record whenever a user completes a questionnaire, QCM, quiz, or exam-style assessment.

#### Scenario: User completes a QCM
- **WHEN** the user reaches the end of a QCM session
- **THEN** the system stores a completed session with objective, mode, score, total questions, percentage, completed timestamp, question ids, and covered theme ids

#### Scenario: User completes an exam-style assessment
- **WHEN** the user reaches the result screen for an exam-style assessment
- **THEN** the system stores the completed session separately from regular QCM attempts while preserving the same score and coverage metadata

### Requirement: Session history is scoped by objective
The system SHALL keep session history separated by user objective.

#### Scenario: User switches objective
- **WHEN** the user views progress for a different objective
- **THEN** the system shows only the completed sessions and evolution metrics for that objective

#### Scenario: Objective progress is cleared
- **WHEN** the user clears progress for an objective
- **THEN** the system removes that objective's question progress, lesson progress, errors, and completed session history

### Requirement: Evolution metrics are available
The system SHALL derive evolution metrics from completed session history.

#### Scenario: User has completed multiple sessions
- **WHEN** the user opens the progression view
- **THEN** the system provides total completed sessions, best score percentage, recent average percentage, and a trend compared with earlier sessions

#### Scenario: User has fewer than two completed sessions
- **WHEN** the system calculates trend
- **THEN** the system returns a neutral trend instead of implying improvement or decline

### Requirement: Weak areas are identified from progress data
The system SHALL identify weak themes using current question progress and completed session history.

#### Scenario: Theme contains unresolved wrong answers
- **WHEN** a theme has wrong answers that are not mastered
- **THEN** the system includes that theme in weak-area summaries with the unresolved error count

#### Scenario: Theme has repeated low session performance
- **WHEN** recent completed sessions covering a theme have low score percentages
- **THEN** the system includes that theme in weak-area summaries even if the theme has not been fully completed

### Requirement: Existing progress data is migrated safely
The system SHALL migrate existing local progress data to the session-capable format without losing question or lesson progress.

#### Scenario: Version 1 progress exists
- **WHEN** the app reads existing version 1 progress data
- **THEN** the system preserves existing objectives, questions, and lessons while initializing empty session history

#### Scenario: Progress data is missing or invalid
- **WHEN** the app reads missing, corrupt, or unsupported progress data
- **THEN** the system falls back to an empty progress state without crashing
