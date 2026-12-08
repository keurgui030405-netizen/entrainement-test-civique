## MODIFIED Requirements

### Requirement: Existing progress data is migrated safely
The system SHALL migrate existing local progress data to the session-capable format without losing question or lesson progress, and the migration SHALL be covered by automated tests.

#### Scenario: Version 1 progress exists
- **WHEN** the app reads existing version 1 progress data
- **THEN** the system preserves existing objectives, questions, and lessons while initializing empty session history

#### Scenario: Progress data is missing or invalid
- **WHEN** the app reads missing, corrupt, or unsupported progress data
- **THEN** the system falls back to an empty progress state without crashing

#### Scenario: Session metrics are calculated from isolated objective data
- **WHEN** automated tests calculate evolution for one objective while another objective has sessions
- **THEN** only sessions belonging to the requested objective affect the result
