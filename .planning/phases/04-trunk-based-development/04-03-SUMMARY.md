---
phase: 04-trunk-based-development
plan: 03
subsystem: process
tags: [release-train, captain-rotation, biweekly-cadence, github-templates]

# Dependency graph
requires:
  - phase: 01-feature-flags
    provides: Feature flag system for incomplete features
  - phase: 04-02
    provides: Release branch protocol for cherry-picks
provides:
  - Release train schedule with biweekly cadence
  - Captain rotation and handoff protocol
  - GitHub issue template for release tracking
affects: [04-04-releasable-criteria, documentation]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Release train model: fixed dates, variable scope"
    - "Captain rotation with shadow period"
    - "Handoff protocol for knowledge transfer"

key-files:
  created:
    - playbook/trunk-based-development/release-train.md
    - .github/ISSUE_TEMPLATE/release-captain.md
  modified: []

key-decisions:
  - "Biweekly cadence with Monday cut, Wednesday submission"
  - "Shadow period required for new captains before solo"
  - "4-8 hours captain time allocation per release"

patterns-established:
  - "Train leaves on schedule: features adapt to timing, not vice versa"
  - "Captain rotation prevents single point of failure"

# Metrics
duration: 10min
completed: 2026-02-08
---

# Phase 4 Plan 3: Release Train Schedule Summary

**Biweekly release train with captain rotation, handoff protocol, and GitHub issue template for tracking duties**

## Performance

- **Duration:** 10 min
- **Started:** 2026-02-07T22:00:47Z
- **Completed:** 2026-02-07T22:10:35Z
- **Tasks:** 2
- **Files created:** 2

## Accomplishments

- Documented release train model with "train leaves on schedule" core principle
- Established biweekly cadence with specific day-by-day milestones
- Created captain rotation system with shadow period for knowledge transfer
- Built actionable GitHub issue template covering all release phases

## Task Commits

Each task was committed atomically:

1. **Task 1: Create release train playbook** - `e1b864c` (feat)
2. **Task 2: Create release captain issue template** - `4edb9a6` (feat)

## Files Created

- `playbook/trunk-based-development/release-train.md` - Complete release train documentation with cadence, captain rotation, and handoff protocol
- `.github/ISSUE_TEMPLATE/release-captain.md` - GitHub issue template for tracking captain duties per release

## Decisions Made

1. **Biweekly cadence with Monday cut, Wednesday submission** - Balances release frequency with QE testing time
2. **Shadow period for new captains** - New captains observe one release before going solo to ensure knowledge transfer
3. **4-8 hours captain time allocation** - Sprint planning should reduce captain's feature work by 1 story point during release week

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Release train documentation complete
- Captain rotation protocol established
- Issue template ready for use
- Ready for 04-04: Releasable Criteria (final plan in Phase 4)

---
*Phase: 04-trunk-based-development*
*Completed: 2026-02-08*
