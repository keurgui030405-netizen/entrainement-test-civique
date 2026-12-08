## 1. Tooling and reproducible startup

- [x] 1.1 Add typecheck, unit-test, dataset-validation, and combined validation scripts.
- [x] 1.2 Add the minimal TypeScript/test configuration required for repeatable checks.
- [x] 1.3 Make Vite HTTPS conditional on the presence of both certificate files and verify HTTP fallback.

## 2. Data and progress validation

- [x] 2.1 Add unit-test infrastructure with an isolated localStorage shim.
- [x] 2.2 Test version 1 migration, invalid storage fallback, objective isolation, session recording, trends, weak areas, and resets.
- [x] 2.3 Add the static dataset validation script and validate all six JSON datasets.

## 3. Assessment reliability

- [x] 3.1 Fix exam timer state capture so automatic timeout records the correct elapsed duration.
- [x] 3.2 Verify that manual completion, automatic timeout, and duplicate completion record exactly one session.
- [x] 3.3 Add focused tests or deterministic helpers for exam completion timing where practical.

## 4. Verification and handoff

- [x] 4.1 Run typecheck, unit tests, dataset validation, and production build.
- [ ] 4.2 Manually smoke-test onboarding, quiz completion, exam completion, progression, reset, and offline startup.
- [x] 4.3 Document the validation commands and any remaining limitations.
