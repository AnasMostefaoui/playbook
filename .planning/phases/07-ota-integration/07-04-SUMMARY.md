---
phase: 07-ota-integration
plan: 04
subsystem: ota
tags: [github-actions, stallion, staged-rollout, monitoring-gates, ota-deployment]

# Dependency graph
requires:
  - phase: 07-02
    provides: Stallion integration guide and SDK setup
  - phase: 07-03
    provides: PR classification for native vs JS changes
provides:
  - Automated OTA deployment workflow for JS-only changes
  - Staged rollout procedure with monitoring gates
  - Manual advancement commands and decision tree
affects: [07-05, 07-06]

# Tech tracking
tech-stack:
  added: []
  patterns: [staged-rollout, monitoring-gates, canary-deployment]

key-files:
  created:
    - .github/workflows/ota-deploy.yml
    - playbook/ota-integration/staged-rollout.md
  modified: []

key-decisions:
  - "Automatic canary at 5%, manual advancement for 25%/50%/100%"
  - "Crash-free rate thresholds: 99.9% canary, 99.95% for advancement"
  - "Compressed rollout for hotfixes: 1-hour canary then 100%"
  - "Environment variables for commit message to prevent command injection"

patterns-established:
  - "5% -> 25% -> 50% -> 100% staged rollout progression"
  - "Monitoring gates validate metrics before each advancement"
  - "Hold vs rollback decision tree for issue response"

# Metrics
duration: 3min
completed: 2026-02-08
---

# Phase 7 Plan 04: Staged Rollouts and Monitoring Gates Summary

**GitHub Actions OTA deployment workflow with automatic 5% canary, monitoring gates for staged rollout advancement, and hold/rollback decision tree**

## Performance

- **Duration:** 3 min
- **Started:** 2026-02-08T12:06:42Z
- **Completed:** 2026-02-08T12:09:16Z
- **Tasks:** 2/2
- **Files created:** 2

## Accomplishments

- OTA deployment workflow that automatically deploys JS-only changes to 5% canary
- Native change detection using dorny/paths-filter to skip OTA for native changes
- Staged rollout procedure with 5% -> 25% -> 50% -> 100% progression
- Monitoring gates with crash-free rate thresholds at each stage
- Manual advancement commands documented with Stallion CLI
- Hold vs rollback decision tree for incident response
- Compressed rollout timeline for hotfixes (1-hour canary)
- Slack notifications for deployment status

## Task Commits

Each task was committed atomically:

1. **Task 1: Create OTA deployment GitHub Action** - `0db1a0c` (feat)
2. **Task 2: Create staged rollout procedure** - `2c2de5a` (docs)

## Files Created

- `.github/workflows/ota-deploy.yml` - GitHub Actions workflow for automatic OTA deployment to 5% canary on main branch merge
- `playbook/ota-integration/staged-rollout.md` - Staged rollout procedure with monitoring gates, advancement commands, and decision tree

## Decisions Made

1. **Automatic canary, manual advancement:** CI deploys to 5% automatically. Advancement to 25%/50%/100% is manual to ensure monitoring validation. This balances automation with safety.

2. **Crash-free rate thresholds:** 99.9% minimum for canary (detect obvious issues), 99.95% for advancement (higher bar for broader rollout). Based on industry standards.

3. **Compressed hotfix rollout:** 1-hour canary instead of 4 hours for hotfixes. Single-focus changes with active monitoring. Requires release captain approval.

4. **Environment variables for security:** Commit messages passed via environment variables rather than direct interpolation to prevent command injection in GitHub Actions.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] Added command injection protection**

- **Found during:** Task 1
- **Issue:** Plan used direct `${{ github.event.head_commit.message }}` interpolation in run commands, which is vulnerable to command injection
- **Fix:** Moved commit message to environment variable and escaped for JSON
- **Files modified:** `.github/workflows/ota-deploy.yml`
- **Commit:** `0db1a0c`

**2. [Rule 2 - Missing Critical] Added failure notification**

- **Found during:** Task 1
- **Issue:** Plan only included success notification, no failure path
- **Fix:** Added "Notify Slack - Deployment Failed" step with workflow URL
- **Files modified:** `.github/workflows/ota-deploy.yml`
- **Commit:** `0db1a0c`

## Issues Encountered

None.

## User Setup Required

The following secrets must be configured in GitHub repository settings:

1. **STALLION_API_KEY** - API key from Stallion console
2. **SLACK_WEBHOOK_RELEASES** - Slack incoming webhook URL for #mobile-releases channel

## Next Phase Readiness

**Ready for:**
- 07-05: OTA rollback procedure (references staged-rollout.md)
- 07-06: Hotfix fast path (uses compressed rollout)

**Prerequisites met:**
- OTA deployment workflow ready for integration
- Staged rollout protocol documented for team reference
- Monitoring gates defined for release captain guidance

---
*Phase: 07-ota-integration*
*Completed: 2026-02-08*
