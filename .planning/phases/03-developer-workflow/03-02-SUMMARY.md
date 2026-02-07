---
phase: 03-developer-workflow
plan: 02
subsystem: documentation
tags: [conventional-commits, commitlint, husky, pr-guidelines, git-hooks]

# Dependency graph
requires:
  - phase: 02-ci-pipeline
    provides: Husky pre-commit hooks infrastructure
provides:
  - Small PR guidelines with size limits and splitting strategies
  - Conventional commits documentation and examples
  - commitlint configuration for message validation
  - Husky commit-msg hook for local enforcement
affects: [04-trunk-based, 07-ota-integration]

# Tech tracking
tech-stack:
  added: [@commitlint/cli, @commitlint/config-conventional]
  patterns: [conventional-commits, stacked-prs, husky-hooks]

key-files:
  created:
    - playbook/developer-workflow/small-pr-guidelines.md
    - playbook/developer-workflow/conventional-commits.md
    - commitlint.config.js
    - .husky/commit-msg
  modified: []

key-decisions:
  - "400 lines target maximum for PRs (not hard limit)"
  - "Danger.js warns at 500+ lines (configured in Phase 2)"
  - "Lowercase enforcement for scope and subject in commits"
  - "72-char subject max, 100-char body line max"

patterns-established:
  - "PR size categories: XS (<50), S (50-200), M (200-400), L (400-600), XL (600+)"
  - "Breaking changes marked with ! suffix or BREAKING CHANGE footer"
  - "Stacked PRs for large features using manual branches or Graphite"

# Metrics
duration: 11min
completed: 2026-02-07
---

# Phase 3 Plan 2: Small PRs and Conventional Commits Summary

**Small PR culture documented with size limits and splitting strategies; conventional commits enforced via commitlint + Husky hook**

## Performance

- **Duration:** 11 min
- **Started:** 2026-02-07T18:51:24Z
- **Completed:** 2026-02-07T19:02:20Z
- **Tasks:** 2
- **Files created:** 4

## Accomplishments

- Documented small PR culture with clear size guidelines (XS/S/M/L/XL categories)
- Created four splitting strategies: refactor separately, stacked PRs, feature flags, one concern per PR
- Set up conventional commits enforcement with commitlint and Husky hook
- Invalid commit messages now rejected locally before push

## Task Commits

Each task was committed atomically:

1. **Task 1: Document small PR culture and splitting strategies** - `4d77703` (docs)
2. **Task 2: Document conventional commits and configure commitlint** - `2cd2502` (feat)

## Files Created

- `playbook/developer-workflow/small-pr-guidelines.md` - PR size limits, breaking down strategies, stacked PR guidance
- `playbook/developer-workflow/conventional-commits.md` - Commit format spec, types table, examples for each type
- `commitlint.config.js` - Configuration extending @commitlint/config-conventional with custom rules
- `.husky/commit-msg` - Hook that runs commitlint on every commit

## Decisions Made

1. **400 lines as target maximum** - Soft guidance rather than hard block, with Danger.js warnings at 500+
2. **Lowercase enforcement** - Both scope and subject must be lowercase for consistency
3. **Line length limits** - 72 chars for subject (GitHub UI), 100 chars for body (terminal readability)
4. **Optional Graphite** - Documented as enhancement for stacked PRs, not required

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- DEV-02 (small PR culture) is addressed with documentation and guidelines
- DEV-04 (conventional commits) is addressed with commitlint enforcement
- Auto-changelog integration ready for Phase 4 or later release automation
- Developers can now write properly formatted commits that will feed into automatic release notes

---
*Phase: 03-developer-workflow*
*Completed: 2026-02-07*
