## ADDED Requirements

### Requirement: Project validation commands are available
The project SHALL expose repeatable commands for type-checking, unit testing, dataset validation, and production builds.

#### Scenario: Clean project validation
- **WHEN** a developer installs dependencies and runs the validation commands
- **THEN** type-checking, tests, dataset validation, and the production build complete with explicit success or actionable failure output

### Requirement: Local HTTPS is optional
The development and preview servers SHALL use HTTPS when the configured certificate and key exist, and SHALL remain startable without them.

#### Scenario: Certificates are unavailable
- **WHEN** the local certificate files are absent
- **THEN** Vite starts using its normal HTTP server configuration instead of failing during config loading

#### Scenario: Certificates are available
- **WHEN** both configured certificate files exist
- **THEN** Vite preserves HTTPS behavior for development and preview

### Requirement: Exam duration is accurate at automatic timeout
The system SHALL record the elapsed duration represented by the countdown when an exam completes because the timer reaches zero.

#### Scenario: Timer expires
- **WHEN** the exam countdown reaches zero
- **THEN** the recorded session duration is the configured exam duration, subject to the actual countdown state, and the session is recorded only once

### Requirement: Bundled datasets are structurally valid
The project SHALL validate every bundled quiz and lesson dataset before a production build is considered valid. A lesson explanation MAY be explicitly `null` when the source dataset does not provide one, but all other required lesson fields SHALL be present.

#### Scenario: Valid dataset
- **WHEN** every question has required fields and a valid answer index, and every lesson has required fields
- **THEN** dataset validation exits successfully

#### Scenario: Nullable source explanation
- **WHEN** a lesson has an explicit `null` explanation from the source dataset
- **THEN** validation reports it as a warning and continues successfully

#### Scenario: Invalid answer index
- **WHEN** a question refers to an answer outside its options array
- **THEN** dataset validation exits with a non-zero status and identifies the dataset and question
