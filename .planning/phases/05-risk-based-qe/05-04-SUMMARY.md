---
phase: 05-risk-based-qe
plan: 04
subsystem: quality-engineering
tags: [testing, coverage, jest, shift-left, developer-workflow]
dependency-graph:
  requires:
    - 03-03 (Definition of Done - testing requirements)
  provides:
    - Developer testing responsibilities documentation
    - Jest coverage threshold enforcement configuration
  affects:
    - 06-* (Test Automation Framework - will use coverage thresholds)
tech-stack:
  added: []
  patterns:
    - Shift-left testing (test during development, not after)
    - Tiered coverage thresholds (80% global, 90% critical, 60% legacy)
key-files:
  created:
    - playbook/quality-engineering/shift-left-testing.md
    - jest.config.example.js
  modified: []
decisions:
  - "80% global coverage minimum for all new code"
  - "90% coverage for critical modules (auth, payments, feature flags)"
  - "60% legacy exception requires documented improvement plan"
  - "Bug escape rate target: < 10% of bugs reach production"
metrics:
  duration: 3min
  completed: 2026-02-08
---

# Phase 05 Plan 04: Shift-Left Testing Summary

Developer testing responsibilities and CI coverage enforcement through Jest thresholds.

## Completed Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Document shift-left testing practices | 22faf49 | playbook/quality-engineering/shift-left-testing.md |
| 2 | Create example Jest config with coverage thresholds | 456f888 | jest.config.example.js |

## What Was Built

### 1. Shift-Left Testing Documentation (276 lines)

Comprehensive guide establishing developer testing responsibilities:

- **Core Principle**: "Testing starts when coding starts"
- **Developer vs QE Responsibilities**: Clear separation of testing duties
- **Definition of Done Integration**: Testing requirements checklist
- **Coverage Strategy**: Tiered thresholds with rationale
- **Anti-Patterns Section**: Common testing shortcuts that backfire
- **Success Metrics**: Bug escape rate, coverage trend tracking

Key developer responsibilities:
- Write unit tests alongside implementation
- Run full test suite before PR
- Verify coverage meets thresholds before submission

### 2. Example Jest Configuration (176 lines)

Production-ready Jest configuration demonstrating coverage enforcement:

```javascript
coverageThreshold: {
  global: {
    statements: 80, branches: 80, functions: 80, lines: 80
  },
  './src/services/feature-flags/**/*.ts': {
    statements: 90, branches: 90, functions: 90, lines: 90
  },
  // ... critical modules at 90%
  './src/legacy/**/*.js': {
    statements: 60, branches: 60, functions: 60, lines: 60
  }
}
```

Coverage reporters configured for CI: text, lcov, json-summary.

## Key Decisions

1. **80% Global Minimum**: Baseline for all new code - achievable but meaningful
2. **90% Critical Modules**: Feature flags, auth, payments require higher coverage
3. **60% Legacy Exception**: Must document reason and improvement plan
4. **Bug Escape Rate Target**: < 10% of bugs should reach production

## Deviations from Plan

None - plan executed exactly as written.

## Links Established

| From | To | Via |
|------|-----|-----|
| shift-left-testing.md | Definition of Done | References testing requirements |
| shift-left-testing.md | jest.config.example.js | Links to example configuration |
| jest.config.example.js | CI pipeline | Used by `npm test` in CI |

## Verification Results

- [x] shift-left-testing.md: 276 lines (required: 120+)
- [x] Contains: Developer, Before PR, Coverage, 80%
- [x] jest.config.example.js: 176 lines (required: 30+)
- [x] Contains: coverageThreshold, 80, 90, 60

## Next Phase Readiness

**Ready for:** 05-05 (if exists) or Phase 6 Test Automation

**Dependencies satisfied:**
- Coverage thresholds documented and example provided
- Developer testing responsibilities defined
- Links to Definition of Done established

**No blockers identified.**
