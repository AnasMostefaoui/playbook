---
phase: 04-trunk-based-development
plan: 04
subsystem: process
tags: [release-criteria, quality-gates, stability-thresholds, bug-severity, escalation]

# Dependency graph
requires:
  - phase: 02-ci-pipeline
    provides: CI gates for 95% unit test threshold
  - phase: 04-01
    provides: Branching strategy referencing releasable criteria
provides:
  - Objective go/no-go release thresholds
  - Bug severity definitions (P0/P1/P2/P3)
  - Stability metrics (99.95% crash-free sessions)
  - Escalation path for edge cases
  - Anti-gaming rules for severity classification
affects: [05-risk-based-qe, release-train, captain-duties]

# Tech tracking
tech-stack:
  added: []
  patterns: [threshold-based-decisions, severity-classification]

key-files:
  created:
    - playbook/trunk-based-development/releasable-criteria.md
  modified: []

key-decisions:
  - "99.95% crash-free sessions as minimum threshold"
  - "Zero P0/P1 bugs required for release"
  - "Maximum 3 P2 bugs allowed with documentation"
  - "QE has veto power on severity downgrades"
  - "24-hour max delay before re-cut decision"

patterns-established:
  - "Threshold-based release decisions: objective metrics over subjective judgment"
  - "Severity definitions with examples: prevents gaming by providing clear criteria"
  - "Escalation matrix: gap size + time remaining determines action"

# Metrics
duration: 4min
completed: 2026-02-08
---

# Phase 04 Plan 04: Releasable Criteria Summary

**Objective go/no-go release thresholds with 99.95% crash-free sessions, zero P0/P1 bugs, and escalation path for edge cases**

## Performance

- **Duration:** 4 min
- **Started:** 2026-02-07T21:48:02Z
- **Completed:** 2026-02-07T21:52:16Z
- **Tasks:** 2
- **Files created:** 1

## Accomplishments

- Documented stability thresholds (99.95% crash-free sessions, 99.0% crash-free users, <0.47% ANR)
- Defined quality thresholds with zero-tolerance for P0/P1 and documented P2 limit
- Created objective severity definitions with examples to prevent gaming
- Established escalation path with decision matrix for edge cases
- Added anti-gaming rules with QE veto power

## Task Commits

Each task was committed atomically:

1. **Task 1 & 2: Create releasable criteria playbook with severity definitions** - `e168d1c` (docs)
   - Combined both tasks into comprehensive document

**Plan metadata:** pending (docs: complete plan)

## Files Created/Modified

- `playbook/trunk-based-development/releasable-criteria.md` - Complete releasable criteria with stability thresholds, quality gates, testing requirements, process checklist, escalation path, anti-gaming rules, and severity definitions

## Decisions Made

1. **99.95% crash-free sessions threshold** - Industry benchmark from research, aligns with high-performing mobile apps
2. **Zero P0/P1, max 3 P2** - Prevents shipping critical issues while allowing minor known issues with documentation
3. **QE veto on severity** - Prevents developers from gaming thresholds under release pressure
4. **24-hour max delay** - Limits scope creep while giving time to address gaps
5. **Senior override for close calls** - 99.93% vs 99.95% can proceed with approval

## Deviations from Plan

### Optimization

**Tasks merged for coherence**
- **Found during:** Task 1 planning
- **Issue:** Task 2 (severity definitions) would create disjointed document if added as separate section later
- **Fix:** Included severity definitions in initial document creation for logical flow
- **Impact:** More coherent document, no rework needed

---

**Total deviations:** 1 optimization (task merge)
**Impact on plan:** Improved document organization, no scope change

## Issues Encountered

None - plan executed as specified with one optimization for document coherence.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Releasable criteria complete, ready for release train and captain rotation documentation
- Phase 4 complete after this plan
- All trunk-based development documentation in place

---
*Phase: 04-trunk-based-development*
*Completed: 2026-02-08*
