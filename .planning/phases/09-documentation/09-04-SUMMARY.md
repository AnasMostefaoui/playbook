---
phase: 09-documentation
plan: 04
subsystem: developer-workflow
tags: [github-templates, definition-of-done, pr-template, issue-template]

# Dependency graph
requires:
  - phase: 09-documentation
    provides: definition-of-done.md document (09-03)
provides:
  - PR template with embedded DoD checklist
  - Feature request template with DoD reference
  - DoD visible where work happens (in GitHub UI)
affects: [developer-onboarding, code-review-process]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - GitHub issue/PR template with embedded checklists
    - Cross-reference pattern from templates to playbook

key-files:
  created:
    - .github/ISSUE_TEMPLATE/feature_request.md
  modified:
    - .github/PULL_REQUEST_TEMPLATE.md

key-decisions:
  - "DoD embedded in PR template, not just linked - ensures visibility"
  - "Original PR Checklist preserved alongside DoD - covers complementary concerns"
  - "Feature template includes Out of Scope section - prevents scope creep"

patterns-established:
  - "Template cross-reference: Issue/PR templates link to playbook docs"
  - "Additive enhancement: New sections added without removing existing content"

# Metrics
duration: 1min
completed: 2026-02-08
---

# Phase 9 Plan 4: DoD Workflow Integration Summary

**Definition of Done integrated into PR and issue templates, making DoD visible in GitHub UI when creating PRs and feature requests**

## Performance

- **Duration:** 1 min
- **Started:** 2026-02-08T18:32:39Z
- **Completed:** 2026-02-08T18:33:53Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- PR template now includes dedicated Definition of Done section with 11 checkbox items
- Feature request template created with DoD section linking to full document
- DoD checklist visible in GitHub UI at point of use (not buried in playbook)
- Original PR template content preserved (DoD is additive enhancement)

## Task Commits

Each task was committed atomically:

1. **Task 1: Update PR template with DoD section** - `a3d7fbd` (feat)
2. **Task 2: Create feature request template with DoD reference** - `2aa8ab4` (feat)

## Files Created/Modified
- `.github/PULL_REQUEST_TEMPLATE.md` - Added DoD section with Code Quality, Testing, Review Ready categories; renamed Checklist to PR Checklist
- `.github/ISSUE_TEMPLATE/feature_request.md` - New template with Acceptance Criteria, DoD reference, Out of Scope, Estimated Effort sections

## Decisions Made
- **DoD embedded, not just linked:** Embedding the checklist directly in templates ensures developers see it without navigating away
- **Preserve original checklist:** Renamed to "PR Checklist" to distinguish from DoD - covers style, documentation, warnings which complement DoD items
- **Out of Scope in feature template:** Explicit section prevents scope creep by requiring explicit scoping decisions upfront

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- DoD integration complete for PR and issue workflows
- Developers will see DoD checklist when creating PRs in GitHub UI
- Feature requests now reference DoD ensuring acceptance criteria alignment

---
*Phase: 09-documentation*
*Completed: 2026-02-08*
