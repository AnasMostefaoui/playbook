---
phase: 05-risk-based-qe
plan: 01
subsystem: quality-engineering
tags: [risk-assessment, blast-radius, testing-methodology, pr-template]

dependency-graph:
  requires:
    - 04-04 (releasable-criteria for severity thresholds)
  provides:
    - risk-based-testing-methodology
    - pr-risk-assessment-template
  affects:
    - 05-02 (smoke-test-suite uses risk levels)
    - 05-03 (test-levels builds on ownership)
    - 05-04 (bug-triage references severity)
    - 05-05 (shift-left references developer role)

tech-stack:
  added: []
  patterns:
    - risk-based-testing
    - blast-radius-analysis
    - 4-step-process

key-files:
  created:
    - playbook/quality-engineering/risk-based-testing.md
  modified:
    - .github/PULL_REQUEST_TEMPLATE.md

decisions:
  - id: risk-matrix-factors
    choice: "5 factors: files changed, modules affected, shared components, user journeys, data layer"
    rationale: "Comprehensive coverage of impact dimensions without being overwhelming"
  - id: risk-level-thresholds
    choice: "Low (1-5 files/1 module), Medium (6-20 files/2-3 modules), High (20+ files/4+ modules)"
    rationale: "Aligned with industry standards and research findings"
  - id: automatic-high-risk-indicators
    choice: "Core components, auth, payment, schema changes always escalate to High"
    rationale: "These areas have outsized impact and should never be undertested"
  - id: qe-time-targets
    choice: "Low: 15min, Medium: 1-2hrs, High: 5-8hrs"
    rationale: "Concrete time allocations help QE plan and measure efficiency"

metrics:
  duration: 18min
  completed: 2026-02-08
---

# Phase 5 Plan 01: Risk-Based Testing Methodology Summary

**One-liner:** 4-step blast radius methodology replacing full regression restart with scoped testing on affected areas.

## What Was Built

### 1. Risk-Based Testing Methodology Document (436 lines)

Created comprehensive playbook at `playbook/quality-engineering/risk-based-testing.md`:

**4-Step Blast Radius Process:**
1. **Step 1: Identify Change** - Document files, modules, feature areas, user journeys
2. **Step 2: Assess Blast Radius** - Use risk matrix to determine Low/Medium/High
3. **Step 3: Define Test Scope** - Map risk level to specific testing activities
4. **Step 4: Document Scope** - Record decision and rationale for every PR

**Risk Matrix (5 factors):**

| Factor | Low Risk | Medium Risk | High Risk |
|--------|----------|-------------|-----------|
| Files changed | 1-5 | 6-20 | 20+ |
| Modules affected | 1 | 2-3 | 4+ |
| Shared components | None | Some | Core/common |
| User journeys | 1 | 2-5 | 5+ |
| Data layer | None | Read | Write/Schema |

**Test Scope Mapping:**
- **Low:** Unit tests + smoke suite (15 min QE time)
- **Medium:** + Integration + affected journey E2E + exploratory (1-2 hours)
- **High:** + Full E2E suite + extended exploratory (5-8 hours)

**Additional Sections:**
- Automatic high-risk indicators (core components, auth, payment, schema)
- Risk modifiers (increase/decrease based on context)
- Anti-patterns to avoid (6 common mistakes documented)
- Success metrics (50% cycle time reduction target)
- Cross-reference to Phase 4 releasable criteria

### 2. PR Template Risk Assessment Section

Updated `.github/PULL_REQUEST_TEMPLATE.md` with mandatory risk assessment:

```markdown
## Risk Assessment

### Files Changed
- [ ] 1-5 files (Low)
- [ ] 6-20 files (Medium)
- [ ] 20+ files (High)

### Blast Radius
**Modules affected:**
**User journeys impacted:**
**Shared components touched:**
**Data layer changes:**

### Risk Level
- [ ] Low - Unit tests + smoke suite sufficient
- [ ] Medium - Need integration tests + affected journey E2E
- [ ] High - Full E2E suite + exploratory testing needed

### QE Notes
```

## Decisions Made

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Risk factor count | 5 factors | Comprehensive without overwhelming |
| File thresholds | 1-5/6-20/20+ | Standard breakpoints for change scope |
| Module thresholds | 1/2-3/4+ | Reflects isolated vs cross-cutting changes |
| Automatic escalation | Core/auth/payment/schema | These areas have outsized blast radius |
| QE time targets | 15min/1-2hr/5-8hr | Concrete allocations for planning |
| PR template placement | After Related Issues | Drives test scope before testing section |

## Commits

| Hash | Message |
|------|---------|
| 22faf49 | feat(05-01): create risk-based testing methodology document |
| e0c7c9f | feat(05-01): add risk assessment section to PR template |

## Deviations from Plan

None - plan executed exactly as written.

## Verification Checklist

- [x] playbook/quality-engineering/risk-based-testing.md exists (436 lines)
- [x] Document contains all 4 steps of methodology
- [x] Risk matrix table complete with 5 factors
- [x] Test scope mapping covers Low/Medium/High
- [x] .github/PULL_REQUEST_TEMPLATE.md contains Risk Assessment section
- [x] Cross-reference to Phase 4 releasable criteria exists

## Next Phase Readiness

**Ready for 05-02:** Smoke Test Suite plan can proceed, will reference risk levels from this document.

**Dependencies satisfied:**
- Risk matrix provides input for smoke suite scope definition
- Test scope mapping defines where smoke fits in each risk level

**No blockers identified.**
