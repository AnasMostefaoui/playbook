# Requirements: Mobile Team Operating Playbook

**Defined:** 2026-02-05
**Core Value:** Ship small, ship often, ship with confidence — every change that's ready should be releasable without breaking anything else.

## v1 Requirements

Requirements for the initial playbook release, organized by domain.

### Branching & Release Process

- [ ] **REL-01**: Team uses trunk-based development with main always releasable
- [ ] **REL-02**: Release branches are short-lived (max 2-3 days), cut from main only
- [ ] **REL-03**: Branching conventions defined (naming, commit message format, lifecycle limits)
- [ ] **REL-04**: Biweekly release cadence with release captain rotation
- [ ] **REL-05**: Hotfix fast path defined (JS-only via OTA, native via expedited store submission)
- [ ] **REL-06**: Release train model (time-based, not scope-based) — train leaves on schedule
- [ ] **REL-07**: Definition of releasable criteria documented (crash-free rate, known bugs, test pass rate)

### OTA & Deployment Automation

- [ ] **OTA-01**: Stallion OTA integration for JS-only changes without store release
- [ ] **OTA-02**: Stallion pros/cons assessment documented with decision rationale
- [ ] **OTA-03**: Native vs JS change detection in CI — PRs auto-classified for routing
- [ ] **OTA-04**: Staged rollouts implemented (1% → 10% → 50% → 100%) with monitoring gates
- [ ] **OTA-05**: OTA rollback procedure tested and documented
- [ ] **OTA-06**: One-command release automation via Fastlane (build, sign, upload, submit)
- [ ] **OTA-07**: Build-time (static) vs runtime feature flag strategy documented
- [ ] **OTA-08**: OTA compatibility matrix maintained (JS bundle version ↔ native binary version)

### Quality Engineering & Testing

- [ ] **QE-01**: Risk-based testing methodology replaces full-regression-restart
- [ ] **QE-02**: Smoke test suite runs on every build (critical path coverage)
- [ ] **QE-03**: Test levels defined (unit / integration / E2E / manual exploratory) with ownership
- [ ] **QE-04**: Bug triage framework with severity, blast radius, release impact assessment
- [ ] **QE-05**: Shift-left: developers write tests as part of feature development, not after
- [ ] **QE-06**: Test coverage targets defined and enforced in CI (unit tests)
- [ ] **QE-07**: QE workflow integrated into trunk-based flow (continuous builds, not batch RC)

### Test Automation

- [ ] **TEST-01**: E2E test suite expanded to cover top 10-20 critical user journeys
- [ ] **TEST-02**: E2E framework evaluated and documented (Maestro vs Detox vs current)
- [ ] **TEST-03**: Unit test coverage improved with Jest + React Native Testing Library
- [ ] **TEST-04**: Visual regression testing implemented for UI component changes
- [ ] **TEST-05**: Device matrix testing defined (representative iOS + Android devices)
- [ ] **TEST-06**: System/integration tests cover cross-feature interactions
- [ ] **TEST-07**: Test stability monitored — flaky tests identified and fixed

### Developer Workflow

- [ ] **DEV-01**: PR review process with standards, checklist, and SLA (<4 hours first review)
- [ ] **DEV-02**: Small PR culture guidelines (focused PRs, <400 lines, one concern per PR)
- [ ] **DEV-03**: Pairing practices defined (when to pair, rotation, knowledge transfer)
- [ ] **DEV-04**: Conventional commits enforced for auto-changelog and versioning
- [ ] **DEV-05**: Definition of Done checklist for tickets (tested, reviewed, documented)
- [ ] **DEV-06**: Shift-left culture — quality is developer responsibility, not QE-only

### CI/CD & Tooling

- [ ] **CI-01**: CI pipeline runs lint, type check, unit tests, build on every PR
- [ ] **CI-02**: Pre-commit hooks (Husky + lint-staged) for local quality gates
- [ ] **CI-03**: PR automation via danger.js (size warnings, test reminders, changelog prompts)
- [ ] **CI-04**: Automated build generation on PR for QE preview
- [ ] **CI-05**: Release health monitoring integrated (Sentry or existing Crashlytics/Bugsnag)
- [ ] **CI-06**: CI quality gates block merge on failures (no manual override without approval)

### Feature Flags

- [ ] **FLAG-01**: Feature flag abstraction layer over Firebase Remote Config
- [ ] **FLAG-02**: Flag naming conventions documented and enforced
- [ ] **FLAG-03**: Flag lifecycle rules (expiration date, cleanup cadence, stale alert)
- [ ] **FLAG-04**: Build-time (static) vs runtime flag strategy documented with use cases
- [ ] **FLAG-05**: Multi-file bug fix flagging strategy — how to flag changes spanning many files
- [ ] **FLAG-06**: Flag testing requirements — both flag-on and flag-off paths tested

### Architecture

- [ ] **ARCH-01**: Separation of concerns principles documented for codebase
- [ ] **ARCH-02**: Coupling hotspots identified and documented (areas causing bug cascades)
- [ ] **ARCH-03**: Module boundaries defined between features/domains
- [ ] **ARCH-04**: Architecture Decision Records (ADRs) process established
- [ ] **ARCH-05**: Refactoring roadmap for high-coupling areas prioritized

### Documentation & Process

- [ ] **DOC-01**: Release runbook (how to release, hotfix, rollback — step by step)
- [ ] **DOC-02**: Developer onboarding guide (new dev builds and runs app in <1 hour)
- [ ] **DOC-03**: QE test strategy document (levels, risk matrix, coverage goals)
- [ ] **DOC-04**: Standup format redesigned for trunk-based flow (trunk health, blocked PRs, risks)
- [ ] **DOC-05**: Definition of Done documented and referenced in ticket process

## v2 Requirements

Deferred to future playbook iterations. Tracked but not in current roadmap.

### Advanced Monitoring

- **MON-01**: Performance monitoring (startup time, screen transitions, bundle load time)
- **MON-02**: Real user monitoring (RUM) with percentile tracking
- **MON-03**: Alerting thresholds and on-call integration

### Advanced Testing

- **TEST-V2-01**: Property-based testing for complex business logic
- **TEST-V2-02**: Chaos testing / fault injection for resilience
- **TEST-V2-03**: Performance regression testing in CI

### Feature Flag Platform

- **FLAG-V2-01**: Migration to LaunchDarkly, Unleash, or Statsig
- **FLAG-V2-02**: A/B testing / experimentation framework
- **FLAG-V2-03**: User segment targeting (beta users, internal, percentage rollout)

### Developer Experience

- **DX-01**: Developer experience metrics dashboard (build time, PR cycle time, merge frequency)
- **DX-02**: Build time optimization (caching, incremental builds, Hermes precompilation)
- **DX-03**: Local development improvements (fast refresh, native rebuild avoidance)

## Out of Scope

Explicitly excluded from this playbook. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Backend/API changes | This playbook is mobile-focused; backend has separate processes |
| Cross-platform (Flutter, web) | React Native only; other platforms have different constraints |
| App store optimization (ASO) | Marketing/product concern, not engineering process |
| Full architecture rewrite | Incremental decoupling, not ground-up rewrite — too risky |
| Automated native dependency updates | Complex and risky; handled case-by-case |
| Multi-app monorepo patterns | Single app focus; monorepo patterns if needed later |

## Traceability

Which phases cover which requirements.

| Requirement | Phase | Status |
|-------------|-------|--------|
| FLAG-01 | Phase 1 | Pending |
| FLAG-02 | Phase 1 | Pending |
| FLAG-03 | Phase 1 | Pending |
| FLAG-04 | Phase 1 | Pending |
| FLAG-05 | Phase 1 | Pending |
| FLAG-06 | Phase 1 | Pending |
| CI-01 | Phase 2 | Pending |
| CI-02 | Phase 2 | Pending |
| CI-03 | Phase 2 | Pending |
| CI-04 | Phase 2 | Pending |
| CI-05 | Phase 2 | Pending |
| CI-06 | Phase 2 | Pending |
| DEV-01 | Phase 3 | Pending |
| DEV-02 | Phase 3 | Pending |
| DEV-03 | Phase 3 | Pending |
| DEV-04 | Phase 3 | Pending |
| DEV-05 | Phase 3 | Pending |
| DEV-06 | Phase 3 | Pending |
| REL-01 | Phase 4 | Pending |
| REL-02 | Phase 4 | Pending |
| REL-03 | Phase 4 | Pending |
| REL-04 | Phase 4 | Pending |
| REL-06 | Phase 4 | Pending |
| REL-07 | Phase 4 | Pending |
| QE-01 | Phase 5 | Complete |
| QE-02 | Phase 5 | Complete |
| QE-03 | Phase 5 | Complete |
| QE-04 | Phase 5 | Complete |
| QE-05 | Phase 5 | Complete |
| QE-06 | Phase 5 | Complete |
| QE-07 | Phase 5 | Complete |
| TEST-01 | Phase 6 | Complete |
| TEST-02 | Phase 6 | Complete |
| TEST-03 | Phase 6 | Complete |
| TEST-04 | Phase 6 | Complete |
| TEST-05 | Phase 6 | Complete |
| TEST-06 | Phase 6 | Complete |
| TEST-07 | Phase 6 | Complete |
| OTA-01 | Phase 7 | Pending |
| OTA-02 | Phase 7 | Pending |
| OTA-03 | Phase 7 | Pending |
| OTA-04 | Phase 7 | Pending |
| OTA-05 | Phase 7 | Pending |
| OTA-06 | Phase 7 | Pending |
| OTA-07 | Phase 7 | Pending |
| OTA-08 | Phase 7 | Pending |
| REL-05 | Phase 7 | Pending |
| ARCH-01 | Phase 8 | Pending |
| ARCH-02 | Phase 8 | Pending |
| ARCH-03 | Phase 8 | Pending |
| ARCH-04 | Phase 8 | Pending |
| ARCH-05 | Phase 8 | Pending |
| DOC-01 | Phase 9 | Pending |
| DOC-02 | Phase 9 | Pending |
| DOC-03 | Phase 9 | Pending |
| DOC-04 | Phase 9 | Pending |
| DOC-05 | Phase 9 | Pending |

**Coverage:**
- v1 requirements: 57 total
- Mapped to phases: 57
- Unmapped: 0

---
*Requirements defined: 2026-02-05*
*Last updated: 2026-02-08 after Phase 6 completion*
