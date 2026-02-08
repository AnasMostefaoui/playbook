---
phase: 05-risk-based-qe
plan: 05
subsystem: testing
tags: [qe, workflow, trunk-based, continuous-testing, smoke-tests]

# Dependency graph
requires:
  - phase: 05-01
    provides: Risk-based testing methodology with blast radius assessment
  - phase: 05-02
    provides: Smoke test suite with critical path definitions
  - phase: 05-03
    provides: Bug triage framework with severity classification
  - phase: 05-04
    provides: Test levels and coverage targets
  - phase: 04
    provides: Trunk-based development with release train and captain rotation
provides:
  - QE daily workflow integrated with trunk-based development
  - Continuous testing model replacing batch RC testing
  - Release week schedule with QE sign-off criteria
  - QE veto power documentation
  - Quick reference card for daily QE activities
affects: [06-test-automation, 09-documentation]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Continuous QE on main vs batch RC testing
    - Risk-based test scoping per merge
    - Release week as sign-off, not testing crunch

key-files:
  created:
    - playbook/quality-engineering/qe-workflow.md
    - playbook/quality-engineering/qe-quick-reference.md
  modified: []

key-decisions:
  - "Continuous testing on main replaces batch RC testing"
  - "QE tests every merge based on blast radius assessment"
  - "Release week is for sign-off, not discovery"
  - "QE has veto power on release with documented criteria"
  - "Target < 8 QE hours per release week (vs 20-40 old model)"

patterns-established:
  - "On-merge workflow: smoke -> blast radius review -> scoped testing"
  - "Release week: T-3 audit, T-2 cut/smoke, T-1 cherry-picks/sign-off, T submit"
  - "QE veto requires documentation and captain acknowledgment"

# Metrics
duration: 2min
completed: 2026-02-08
---

# Phase 5 Plan 05: QE Workflow Summary

**Continuous QE workflow replacing batch RC testing with risk-based per-merge testing and time-boxed release week activities**

## Performance

- **Duration:** 2 min
- **Started:** 2026-02-08T08:49:58Z
- **Completed:** 2026-02-08T08:52:34Z
- **Tasks:** 2
- **Files created:** 2

## Accomplishments

- Comprehensive QE workflow document (511 lines) with old vs new model, daily activities, release week schedule
- Quick reference card (50 lines) for at-a-glance QE guidance
- Complete integration with Phase 4 trunk-based development and Phase 5 risk methodology
- Documented QE veto power with clear criteria and escalation paths

## Task Commits

Each task was committed atomically:

1. **Task 1: Document QE workflow in trunk-based development** - `f38eb7a` (feat)
2. **Task 2: Create QE workflow quick reference card** - `ac4da08` (docs)

## Files Created

- `playbook/quality-engineering/qe-workflow.md` - Complete QE workflow for trunk-based development with daily activities, release week schedule, escalation paths, and metrics
- `playbook/quality-engineering/qe-quick-reference.md` - One-page reference with checklists, severity, risk levels, and escalation

## Decisions Made

1. **Continuous testing model:** QE tests every merge to main based on blast radius, not batch testing on RC branches
2. **Release week time-boxing:** T-3 audit, T-2 branch cut + smoke, T-1 cherry-picks + sign-off, T submission
3. **QE veto criteria:** Smoke 100% pass, zero S0/S1, max 3 S2, crash-free >= 99.95%
4. **Metrics targets:** < 4 hours for low risk, < 24 hours for high risk, < 8 QE hours per release week

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Phase 5 (Risk-Based QE) is now complete. All five plans delivered:
- 05-01: Risk-based testing methodology
- 05-02: Smoke test suite
- 05-03: Bug triage framework
- 05-04: Test levels and coverage
- 05-05: QE workflow integration

Ready for Phase 6 (Test Automation) which will implement the automation infrastructure referenced in these documents.

---
*Phase: 05-risk-based-qe*
*Completed: 2026-02-08*
