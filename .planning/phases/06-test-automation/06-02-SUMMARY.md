---
phase: 06-test-automation
plan: 02
subsystem: testing
tags: [maestro, e2e, smoke-tests, ci, github-actions, user-journeys]

# Dependency graph
requires:
  - phase: 05-risk-based-qe
    provides: P0 journey definitions and 10-minute smoke suite cap
  - phase: 06-01
    provides: Maestro proof-of-concept flows for login, video, payment
provides:
  - Critical user journeys document with 16 prioritized journeys
  - Smoke suite configuration orchestrating P0 flows
  - CI workflow for automated E2E execution on every merge
affects: [06-04, 06-05]

# Tech tracking
tech-stack:
  added: []
  patterns: [smoke suite orchestration, CI-integrated E2E, journey prioritization]

key-files:
  created:
    - playbook/test-automation/critical-user-journeys.md
    - .maestro/flows/smoke/smoke-suite.yaml
    - .github/workflows/e2e-smoke.yml
  modified: []

key-decisions:
  - "16 user journeys identified: 4 P0, 7 P1, 5 P2"
  - "P0 journeys match Phase 5 definitions (launch, auth, video, payment)"
  - "Smoke suite targets 3-minute test execution within 10-minute CI budget"
  - "CI workflow supports both local and Maestro Cloud execution"
  - "Android and Detox alternatives included as comments for flexibility"

patterns-established:
  - "Smoke suite pattern: .maestro/flows/smoke/smoke-suite.yaml orchestrates P0 flows"
  - "Journey prioritization framework: P0/P1/P2 with clear criteria"
  - "Test expansion roadmap: Phase 1 (P0), Phase 2 (P1 nightly), Phase 3 (P2 release)"

# Metrics
duration: 4min
completed: 2026-02-08
---

# Phase 6 Plan 02: Critical User Journeys and E2E Smoke Suite Summary

**16 user journeys prioritized (P0/P1/P2) with Maestro smoke suite and GitHub Actions CI workflow for 10-minute automated validation on every merge**

## Performance

- **Duration:** 4 min
- **Started:** 2026-02-08T10:06:15Z
- **Completed:** 2026-02-08T10:10:24Z
- **Tasks:** 3
- **Files created:** 3

## Accomplishments

- Documented 16 critical user journeys with P0/P1/P2 prioritization framework
- Created smoke suite configuration orchestrating all 4 P0 flows (launch, auth, video, payment)
- Built GitHub Actions workflow with Maestro integration, 10-minute timeout, artifact upload
- Established test expansion roadmap for phased automation (P0 -> P1 nightly -> P2 release)

## Task Commits

Each task was committed atomically:

1. **Task 1: Document critical user journeys** - `b19a970` (feat)
2. **Task 2: Create smoke suite configuration** - `8cfb148` (feat)
3. **Task 3: Create E2E CI workflow** - `c9aa284` (feat)

## Files Created/Modified

### Documentation
- `playbook/test-automation/critical-user-journeys.md` - 508 lines, 16 journeys with priority matrix, automation roadmap

### Smoke Suite
- `.maestro/flows/smoke/smoke-suite.yaml` - 193 lines, orchestrates P0 flows with runFlow composition

### CI Workflow
- `.github/workflows/e2e-smoke.yml` - 296 lines, iOS job with Maestro, commented Android/Detox alternatives

## Decisions Made

1. **16 journeys total:** Balanced coverage (4 P0, 7 P1, 5 P2) matching app feature importance
2. **3-minute test budget:** Leaves room for build and setup within 10-minute cap
3. **Dual execution modes:** Local (no API key) and Cloud (Maestro Cloud) for flexibility
4. **Commented alternatives:** Android job and Detox workflow for team to enable as needed
5. **Artifact retention:** 14 days for test results and failure screenshots

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

**Note:** For Maestro Cloud execution, team needs to:
1. Create Maestro Cloud account at https://console.mobile.dev
2. Add `MAESTRO_API_KEY` to GitHub repository secrets
3. Add `E2E_TEST_USER` and `E2E_TEST_PASS` secrets for test credentials

## Next Phase Readiness

- Smoke suite ready for testID mapping to actual app elements
- CI workflow ready after app build commands are configured
- P0 flows from 06-01 integrated into smoke suite
- Test expansion roadmap provides clear path for P1/P2 automation
- Next step: 06-04 (QA Automation Infrastructure) can proceed

---
*Phase: 06-test-automation*
*Completed: 2026-02-08*
