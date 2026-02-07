---
phase: 02-ci-pipeline
plan: 04
subsystem: infra
tags: [sentry, crash-reporting, source-maps, release-health, documentation]

# Dependency graph
requires:
  - phase: 02-ci-pipeline
    provides: CI workflow patterns from plans 01-03
provides:
  - Sentry integration documentation for React Native
  - CI pipeline phase index and navigation
  - Source map upload instructions for JS debugging
affects: [release-process, test-automation, developer-workflow]

# Tech tracking
tech-stack:
  added: [@sentry/react-native]
  patterns: [release-health-monitoring, source-map-upload]

key-files:
  created:
    - playbook/ci-pipeline/release-health.md
    - playbook/ci-pipeline/index.md
  modified: []

key-decisions:
  - "Sentry recommended over Crashlytics for RN source map support"
  - "20% trace sample rate for production performance monitoring"
  - "Label-triggered preview builds to control costs"

patterns-established:
  - "Release format: {app}@{version}+{build}"
  - "CI source map upload with SENTRY_AUTH_TOKEN secret"
  - "Crash-free session rate 99.5% target metric"

# Metrics
duration: 3min
completed: 2026-02-07
---

# Phase 2 Plan 4: Release Health and Index Summary

**Sentry release health monitoring with source maps for JS debugging, plus complete CI pipeline index navigation**

## Performance

- **Duration:** 3 min
- **Started:** 2026-02-07T15:57:30Z
- **Completed:** 2026-02-07T16:00:00Z
- **Tasks:** 2
- **Files created:** 2

## Accomplishments

- Complete Sentry integration guide with Sentry.init configuration
- Source map upload instructions for both CI and manual workflows
- Comparison table: Sentry vs Crashlytics vs Bugsnag with RN-specific considerations
- CI pipeline index with Quick Links to all 8 phase documents
- Getting Started checklist for CI setup

## Task Commits

Each task was committed atomically:

1. **Task 1: Create Release Health Monitoring Documentation** - `ac3c134` (docs)
2. **Task 2: Create CI Pipeline Index Documentation** - `a01ba3c` (docs)

## Files Created

- `playbook/ci-pipeline/release-health.md` - Sentry integration, source maps, health monitoring (307 lines)
- `playbook/ci-pipeline/index.md` - CI pipeline phase index with navigation (99 lines)

## Decisions Made

- **Sentry over Crashlytics:** Crashlytics lacks React Native source map support, making JS error debugging impossible. Sentry has 538K weekly downloads and full source map support.
- **20% trace sample rate:** Balance between visibility and cost for production apps.
- **Release format:** `{app}@{version}+{build}` pattern ensures source maps match deployed builds.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - documentation only. Actual Sentry integration requires running `npx @sentry/wizard -s -i reactNative` and configuring Sentry project.

## Next Phase Readiness

- Phase 2 (CI Pipeline) documentation complete
- All 8 documents created covering CI-01 through CI-06
- Ready for Phase 3 (Developer Workflow) planning

---
*Phase: 02-ci-pipeline*
*Completed: 2026-02-07*
