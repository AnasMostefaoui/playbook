---
phase: 05-risk-based-qe
plan: 02
subsystem: testing
tags: [smoke-tests, test-pyramid, ownership-matrix, coverage, jest, maestro]

dependency-graph:
  requires:
    - phase: 02-ci-pipeline
      provides: Jest coverage thresholds and SonarQube quality gates
  provides:
    - Critical path identification for smoke testing (P0/P1 journeys)
    - Test pyramid with ownership matrix (developer vs QE)
    - Coverage targets (80% global, 90% critical)
    - Smoke suite runtime and pass rate requirements
  affects: [05-03, 06-test-automation]

tech-stack:
  added: []
  patterns: [test-pyramid-ownership, smoke-suite-constraints, risk-prioritized-testing]

key-files:
  created:
    - playbook/quality-engineering/smoke-test-suite.md
    - playbook/quality-engineering/test-levels.md
  modified: []

key-decisions:
  - "P0 journeys: app launch, authentication, video playback, payment"
  - "Smoke suite: 10-minute runtime cap, 100% pass rate required"
  - "Developers own unit/integration tests, QE owns E2E/exploratory"
  - "Coverage targets: 80% global, 90% for critical modules"
  - "QE has veto power on test level ownership escalation"

patterns-established:
  - "Smoke suite capped at 10 minutes with quarterly pruning"
  - "Ownership matrix: Primary/Contribute/Assist/Review roles"
  - "Anti-patterns documented: inverted pyramid, coverage gaming, smoke bloat"

metrics:
  duration: 20min
  completed: 2026-02-08
---

# Phase 05 Plan 02: Smoke Suite and Test Levels Summary

**P0/P1 critical path smoke suite with 10-minute cap and test pyramid ownership matrix assigning developers to unit/integration, QE to E2E/exploratory**

## Performance

- **Duration:** 20 min
- **Started:** 2026-02-08T08:26:19Z
- **Completed:** 2026-02-08T08:46:00Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- Defined P0/P1 critical paths with clear identification criteria and pass criteria
- Established non-negotiable smoke suite constraints (10 min, 100% pass)
- Created ownership matrix with unambiguous developer vs QE responsibilities
- Documented anti-patterns: inverted pyramid, coverage gaming, smoke suite bloat

## Task Commits

Each task was committed atomically:

1. **Task 1: Document smoke test suite requirements** - `22faf49` (docs)
2. **Task 2: Document test levels with ownership matrix** - `581e73c` (docs)

**Plan metadata:** Committed with Task 2

## Files Created/Modified

- `playbook/quality-engineering/smoke-test-suite.md` (264 lines) - Critical path identification, smoke suite requirements, failure escalation
- `playbook/quality-engineering/test-levels.md` (476 lines) - Test pyramid, level definitions, ownership matrix, coverage targets

## Decisions Made

### P0 Critical Paths
**Choice:** App launch, authentication, video playback, and payment as P0 (release blockers)

**Rationale:** These journeys would cause significant user/revenue impact if broken. All other journeys can ship with known issues documented.

### 10-Minute Smoke Cap
**Choice:** Non-negotiable 10-minute runtime limit for smoke suite

**Rationale:** Developers won't wait longer than 10 minutes. Exceeding this leads to ignored results. Cap forces prioritization over accumulation.

### Ownership Matrix Structure
**Choice:** Primary/Contribute/Assist/Review role definitions instead of binary ownership

**Rationale:** Pure "developer" or "QE" ownership leaves gaps. Integration tests benefit from shared ownership; E2E benefits from developer assist on hooks/setup.

### Coverage Alignment with Phase 2
**Choice:** Reference 80% global coverage from Phase 2 CI pipeline, add 90% for critical modules

**Rationale:** Consistency with existing CI gates. Higher bar for feature flags, auth, payments where bugs have outsized impact.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

**Ready for 05-03 (Bug Triage Framework):**
- Smoke suite defines what "smoke failure" means for bug severity
- Test levels clarify who triages which test failures

**Ready for Phase 6 (Test Automation):**
- Critical paths identified for E2E automation
- Tools recommended (Maestro, Sauce Labs, Jest)
- Ownership clear: QE owns E2E suite implementation

**No blockers identified.**

---
*Phase: 05-risk-based-qe*
*Completed: 2026-02-08*
