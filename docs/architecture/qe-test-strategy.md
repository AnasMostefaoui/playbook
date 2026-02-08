# QE Test Strategy

## Executive Summary

Our QE strategy is built on **risk-based testing** and **shift-left culture**. Rather than running full regression suites that bottleneck releases, we scope testing effort to the blast radius of each change. The goal: release week becomes sign-off time, not testing crunch.

**Key principles:**
- Developers own unit and integration tests; QE owns E2E and exploratory
- Testing scope determined by change risk level, not fixed regression suite
- 80% coverage minimum; 90% for critical modules (auth, payments, feature flags)
- Continuous testing on main replaces batch RC testing

**Outcome:** QE release week time reduced to <8 hours (from multi-day cycles).

## Test Levels

| Level | Owner | Tools | Target | When Run |
|-------|-------|-------|--------|----------|
| Unit | Developer | Jest, React Native Testing Library | Functions, hooks, pure logic | Every commit |
| Integration | Developer | MSW, Jest | API contracts, data flows | Every PR |
| E2E | QE | Maestro, Sauce Labs | User journeys | Nightly + release |
| Exploratory | QE | Manual | Edge cases, UX issues | Release testing |

**Coverage Targets:**

| Module Type | Target | Enforcement |
|-------------|--------|-------------|
| Global minimum | 80% | CI blocks merge |
| Critical modules (auth, payments, feature flags) | 90% | CI blocks merge |
| Legacy exception | 60% | Requires documented improvement plan + QE approval |

See: [Test Levels and Ownership](../../playbook/quality-engineering/test-levels.md) for complete ownership matrix, test pyramid rationale, and detailed examples.

## Risk-Based Testing

Testing scope is determined by change blast radius, not fixed regression suite.

| Risk Level | Criteria | QE Time | Test Scope |
|------------|----------|---------|------------|
| Low | 1-5 files, 1 module | 15 min | Unit tests + smoke suite |
| Medium | 6-20 files, 2-3 modules | 1-2 hours | + Integration + affected journey E2E |
| High | 20+ files, 4+ modules | 5-8 hours | + Full E2E suite + exploratory |

**Automatic High Risk escalation triggers:**
- Core/common component modification
- Authentication or authorization changes
- Payment or subscription logic
- Data schema migrations
- Shared API client modifications

See: [Risk-Based Testing Methodology](../../playbook/quality-engineering/risk-based-testing.md) for blast radius assessment process and risk matrix details.

## Coverage Goals

| Area | Target | Enforcement |
|------|--------|-------------|
| Unit test coverage | 80% global | CI blocks merge |
| Critical module coverage | 90% | CI blocks merge |
| Smoke test pass rate | 100% | Release blocked |
| E2E critical journeys | P0 all pass | Release blocked |
| Test flake rate | <5% | Quarantine policy |

## Critical User Journeys

| Priority | Count | Journeys | When Tested |
|----------|-------|----------|-------------|
| P0 (Smoke) | 4 | App launch, Authentication, Video playback, Payment | Every merge (smoke suite) |
| P1 (Nightly) | 7 | Registration, Search, Browsing, Profile, Settings, Notifications, Offline | Nightly CI |
| P2 (Release) | 5 | Social sharing, Downloads, Parental controls, Accessibility, Deep linking | Release candidate |

**Smoke suite constraints:**
- Runtime cap: 10 minutes total (3 minutes test execution)
- Pass rate: 100% required
- Failure action: Blocks merge/release

See: [Critical User Journeys](../../playbook/test-automation/critical-user-journeys.md) for full journey definitions and automation status.

## Metrics and Reporting

| Metric | Target | Dashboard | Action if Missed |
|--------|--------|-----------|------------------|
| Crash-free sessions | >= 99.95% | Sentry | Block release |
| Test pass rate | >= 95% | CI Analytics | Fix within sprint |
| Flaky test rate | < 5% | CI Analytics | 24-hour quarantine SLA |
| QE release week time | < 8 hours | Sprint tracking | Review process |
| Bug escape rate | < 5% | Production monitoring | Calibrate risk matrix |

## Release Thresholds

| Criteria | Threshold | Action if Failed |
|----------|-----------|------------------|
| S0 (Critical) bugs | Zero | Release blocked |
| S1 (Major) bugs | Zero | Release blocked |
| S2 (Minor) bugs | Max 3 | Document as known issues |
| Smoke suite | 100% pass | Release blocked |
| Crash-free rate | >= 99.95% | Release blocked |

## Related Documents

- [Test Levels and Ownership](../../playbook/quality-engineering/test-levels.md) - Test pyramid, ownership matrix, coverage enforcement
- [Risk-Based Testing](../../playbook/quality-engineering/risk-based-testing.md) - Blast radius methodology, risk matrix, PR template
- [Critical User Journeys](../../playbook/test-automation/critical-user-journeys.md) - P0/P1/P2 journey definitions, automation roadmap
- [Smoke Test Suite](../../playbook/quality-engineering/smoke-test-suite.md) - Smoke definitions and runtime constraints
- [Device Matrix](../../playbook/test-automation/device-matrix.md) - Device coverage requirements
- [QE Quick Reference](../../playbook/quality-engineering/qe-quick-reference.md) - Checklists and escalation paths
- [Definition of Done](../../playbook/developer-workflow/definition-of-done.md) - Quality gate checklist
