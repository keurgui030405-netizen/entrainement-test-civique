## Context

The app is a client-only React/Vite PWA. It loads static JSON question banks, records progress in localStorage, and uses a manually managed screen state. The existing progress-evolution change is implemented, but validation is incomplete and the development server assumes two local certificate files exist.

The consolidation must remain local-first, preserve the current storage format and user flows, and avoid introducing a backend or a routing rewrite.

## Goals / Non-Goals

**Goals:**

- Make `dev`, `typecheck`, `test`, and `build` usable from a clean checkout.
- Keep HTTPS when certificates are available, while allowing HTTP fallback when they are not.
- Test progress migration and derived metrics without requiring a browser.
- Make exam completion record an accurate elapsed duration, including timer expiry.
- Validate the shape and internal consistency of all bundled datasets.

**Non-Goals:**

- Replacing localStorage with a database or cloud sync.
- Adding authentication, analytics, or new learning modes.
- Replacing the manual navigation system.
- Redesigning the UI.

## Decisions

1. Use Vitest for unit tests. It fits the existing Vite toolchain and supports isolated tests for the storage and data modules without adding browser automation complexity.

2. Keep the existing storage key and version migration. Tests will exercise version 1 input and version 2 output rather than introducing a second persistence mechanism.

3. Use a ref for the current remaining exam time. The interval callback must read the latest value when it invokes completion; it must not rely on a stale render closure.

4. Make HTTPS conditional in Vite configuration. Read certificate files only when both exist; otherwise omit the `https` option. This keeps local HTTPS available without making it a repository requirement.

5. Add a dataset validation script that imports the same JSON files as the app and checks required fields, answer indexes, matching lesson/question counts, and non-empty identifiers. It should exit non-zero with actionable errors.

6. Add a typecheck command using the project's TypeScript configuration. If no configuration exists, add a minimal configuration that covers `src` and Vite config while excluding generated output.

## Risks / Trade-offs

- [Test environment and localStorage] → Provide a small in-memory localStorage shim in tests and keep production code unchanged.
- [Vite config behavior differs between HTTP and HTTPS] → Validate both configuration paths through the build and document the fallback.
- [Dataset validation rejects existing content] → First report all violations, then fix only data-contract issues within this change.
- [Timer fix changes completion timing] → Preserve the existing score and navigation behavior; only correct elapsed-duration capture.
- [Additional tooling increases install size] → Keep test tooling dev-only and avoid browser-test dependencies in this first consolidation pass.

## Migration Plan

1. Add scripts and test tooling.
2. Add unit tests and dataset validation before changing runtime behavior where possible.
3. Make Vite HTTPS optional.
4. Fix exam timer state capture.
5. Run typecheck, unit tests, dataset validation, and production build.
6. Manually smoke-test the core quiz, exam, progression, reset, and offline flows.

Rollback is limited to reverting this change. The existing localStorage format remains compatible, so no user-progress migration is required beyond the already-supported version 1 to version 2 path.

## Open Questions

- Whether browser-level PWA testing should be added later with Playwright; it is intentionally outside this consolidation pass.
