---
phase: 05-risk-based-qe
plan: 03
subsystem: quality-engineering
tags: [triage, severity, priority, bug-classification]

dependency-graph:
  requires:
    - 04-04-releasable-criteria
  provides:
    - bug-triage-framework
    - bug-report-template
  affects:
    - 05-01-risk-based-testing
    - release-captain-workflow

tech-stack:
  added: []
  patterns:
    - two-dimensional-bug-classification
    - qe-veto-authority
    - anti-gaming-rules

key-files:
  created:
    - playbook/quality-engineering/bug-triage-framework.md
    - .github/ISSUE_TEMPLATE/bug_report.md
  modified: []

decisions:
  - id: two-dimensional-classification
    choice: Separate Severity (S0-S3) from Priority (P0-P3)
    rationale: Technical impact and business urgency are independent dimensions
  - id: qe-veto-power
    choice: QE has final authority on severity classification
    rationale: Prevents developers from gaming classifications under release pressure
  - id: release-blocking-thresholds
    choice: Zero S0/S1, max 3 S2 for release
    rationale: Aligns with Phase 4 releasable criteria

metrics:
  duration: 3min
  completed: 2026-02-08
---

# Phase 5 Plan 3: Bug Triage Framework Summary

**One-liner:** Objective bug classification with S0-S3 severity, P0-P3 priority, QE veto power, and release-blocking integration.

## What Was Built

### 1. Bug Triage Framework Document (444 lines)

Comprehensive documentation at `playbook/quality-engineering/bug-triage-framework.md`:

- **Severity Levels (S0-S3):** Technical impact definitions with mobile video app examples
  - S0: Crash on launch, data loss, security issues
  - S1: Core feature degraded, >10% users affected
  - S2: Non-critical issues, UX problems
  - S3: Cosmetic, minor annoyances

- **Priority Levels (P0-P3):** Business urgency with response times
  - P0: 4-hour response, hotfix if needed
  - P1: 48-hour response, include in next release
  - P2: 1-2 week response, next sprint
  - P3: Backlog, fix when convenient

- **Release-Blocking Criteria:** Integration with Phase 4 releasable criteria
  - Zero S0/S1 bugs allowed
  - Maximum 3 S2 bugs with documentation

- **Anti-Gaming Rules:**
  - QE veto power on severity classification
  - Documented downgrade requirements
  - Post-release audit for gaming patterns
  - Time-boxed dispute resolution (2 hours max)

- **Triage Process:** Daily (15 min), weekly (30 min), pre-release workflows

### 2. Bug Report Issue Template

GitHub issue template at `.github/ISSUE_TEMPLATE/bug_report.md`:

- Standard fields: Description, steps to reproduce, expected/actual behavior
- Environment: Device, OS version, app version, network type
- Triage classification: Severity dropdown (S0-S3), priority dropdown (P0-P3)
- Release impact: Affected journeys, workaround availability, regression status
- QE tracking section for triage decisions

## Key Decisions Made

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Two-dimensional classification | Severity + Priority as independent axes | A bug can be S0 (critical) but P2 (not urgent) or S3 (minor) but P0 (customer escalation) |
| QE veto power | QE has final authority on severity | Developers face release pressure; QE maintains objectivity |
| Downgrade documentation | Written justification + QE approval required | Prevents gaming through undocumented downgrades |
| Dispute time-boxing | 2-hour max for severity disputes | Prevents analysis paralysis; apply criteria and move on |

## Deviations from Plan

None - plan executed exactly as written.

## Files Created

| File | Lines | Purpose |
|------|-------|---------|
| `playbook/quality-engineering/bug-triage-framework.md` | 444 | Severity/priority definitions and triage process |
| `.github/ISSUE_TEMPLATE/bug_report.md` | 120 | Bug report template with triage fields |

## Commits

| Hash | Message |
|------|---------|
| 7024ae4 | docs(05-03): create bug triage framework with severity/priority definitions |
| 95cdd90 | docs(05-03): create bug report issue template with triage fields |

## Integration Points

### With Phase 4 (Releasable Criteria)

The bug triage framework integrates with `playbook/trunk-based-development/releasable-criteria.md`:
- Same thresholds: Zero S0/S1, max 3 S2
- Same veto power for QE
- Aligned severity definitions

### With Phase 5 (Risk-Based QE)

- 05-01 Risk-Based Testing: Uses severity to focus testing on high-risk areas
- Bug severity helps prioritize test coverage

### With Release Captain Workflow

Release captain template already references releasable criteria; bug triage framework provides the classification definitions.

## Next Phase Readiness

Ready for Phase 5 continuation. No blockers.

## Verification

- [x] File contains S0-S3 severity definitions
- [x] File contains P0-P3 priority definitions
- [x] File contains QE veto power documentation
- [x] File contains release-blocking criteria
- [x] File exceeds 150 lines (444 lines)
- [x] Bug report template has severity field
- [x] Bug report template has steps to reproduce
- [x] Bug report template has device/environment info
