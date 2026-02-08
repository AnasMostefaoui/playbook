---
phase: 07-ota-integration
plan: 03
subsystem: ci
tags: [github-actions, paths-filter, ota, native-change-detection, pr-classification]

# Dependency graph
requires:
  - phase: 02-ci-pipeline
    provides: GitHub Actions CI infrastructure
provides:
  - Automatic PR classification as native-change or js-only
  - Native change indicators documentation
  - Override process for edge cases
affects: [07-ota-integration, release-automation]

# Tech tracking
tech-stack:
  added: [dorny/paths-filter@v3, actions/github-script@v7]
  patterns: [path-based-change-detection, conservative-classification, label-based-routing]

key-files:
  created:
    - .github/workflows/pr-classify.yml
    - playbook/ota-integration/native-change-guide.md
  modified: []

key-decisions:
  - "Package.json changes treated as native (conservative - may include native modules)"
  - "Dependency changes take precedence - classified as native even with JS source changes"
  - "*.native.* files excluded from JS-only classification"
  - "Override process requires developer explanation and reviewer verification"

patterns-established:
  - "Path-based PR classification: dorny/paths-filter for file pattern detection"
  - "Conservative classification: Ambiguous changes default to native for safety"
  - "Label-based routing: native-change vs js-only labels determine deployment path"

# Metrics
duration: 2min
completed: 2026-02-08
---

# Phase 7 Plan 03: Native vs JS Change Detection Summary

**GitHub Actions PR classification with dorny/paths-filter for automatic native vs JS routing and comprehensive native change indicators documentation**

## Performance

- **Duration:** 2 min
- **Started:** 2026-02-08T12:01:18Z
- **Completed:** 2026-02-08T12:03:35Z
- **Tasks:** 2
- **Files created:** 2

## Accomplishments

- PR classification workflow automatically labels PRs as `native-change` or `js-only`
- Native change indicators documented for iOS, Android, and cross-platform changes
- Override process defined for edge cases with developer explanation and reviewer verification
- Conservative default ensures bundle/binary mismatches never reach production

## Task Commits

Each task was committed atomically:

1. **Task 1: Create PR classification GitHub Action** - `818b440` (feat)
2. **Task 2: Create native change guide** - `484ef41` (docs)

## Files Created/Modified

- `.github/workflows/pr-classify.yml` - PR classification workflow using dorny/paths-filter
- `playbook/ota-integration/native-change-guide.md` - Developer guide for native vs JS classification

## Decisions Made

1. **Package.json as native:** All dependency changes treated as native (conservative approach). Pure JS dependencies can be manually overridden.

2. **Dependency changes take precedence:** If both dependencies and JS files change, classified as native.

3. **Native file exclusion:** `*.native.*` files excluded from JS-only classification since they may depend on native module interfaces.

4. **Override requires verification:** Manual label changes require developer explanation comment and reviewer approval.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required. The workflow will run automatically on PR creation.

**Note:** The repository should have the following labels created in GitHub:
- `native-change`
- `js-only`

These can be created manually in GitHub Settings > Labels if they don't exist.

## Next Phase Readiness

- PR classification is ready for use immediately
- Developers can reference the native change guide for classification questions
- Ready for 07-04: Staged rollouts and monitoring gates
- Ready for 07-05: OTA rollback procedure

---
*Phase: 07-ota-integration*
*Completed: 2026-02-08*
