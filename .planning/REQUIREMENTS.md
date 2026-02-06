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

Which phases cover which requirements. Populated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| REL-01 | TBD | Pending |
| REL-02 | TBD | Pending |
| REL-03 | TBD | Pending |
| REL-04 | TBD | Pending |
| REL-05 | TBD | Pending |
| REL-06 | TBD | Pending |
| REL-07 | TBD | Pending |
| OTA-01 | TBD | Pending |
| OTA-02 | TBD | Pending |
| OTA-03 | TBD | Pending |
| OTA-04 | TBD | Pending |
| OTA-05 | TBD | Pending |
| OTA-06 | TBD | Pending |
| OTA-07 | TBD | Pending |
| OTA-08 | TBD | Pending |
| QE-01 | TBD | Pending |
| QE-02 | TBD | Pending |
| QE-03 | TBD | Pending |
| QE-04 | TBD | Pending |
| QE-05 | TBD | Pending |
| QE-06 | TBD | Pending |
| QE-07 | TBD | Pending |
| TEST-01 | TBD | Pending |
| TEST-02 | TBD | Pending |
| TEST-03 | TBD | Pending |
| TEST-04 | TBD | Pending |
| TEST-05 | TBD | Pending |
| TEST-06 | TBD | Pending |
| TEST-07 | TBD | Pending |
| DEV-01 | TBD | Pending |
| DEV-02 | TBD | Pending |
| DEV-03 | TBD | Pending |
| DEV-04 | TBD | Pending |
| DEV-05 | TBD | Pending |
| DEV-06 | TBD | Pending |
| CI-01 | TBD | Pending |
| CI-02 | TBD | Pending |
| CI-03 | TBD | Pending |
| CI-04 | TBD | Pending |
| CI-05 | TBD | Pending |
| CI-06 | TBD | Pending |
| FLAG-01 | TBD | Pending |
| FLAG-02 | TBD | Pending |
| FLAG-03 | TBD | Pending |
| FLAG-04 | TBD | Pending |
| FLAG-05 | TBD | Pending |
| FLAG-06 | TBD | Pending |
| ARCH-01 | TBD | Pending |
| ARCH-02 | TBD | Pending |
| ARCH-03 | TBD | Pending |
| ARCH-04 | TBD | Pending |
| ARCH-05 | TBD | Pending |
| DOC-01 | TBD | Pending |
| DOC-02 | TBD | Pending |
| DOC-03 | TBD | Pending |
| DOC-04 | TBD | Pending |
| DOC-05 | TBD | Pending |

**Coverage:**
- v1 requirements: 51 total
- Mapped to phases: 0 (pending roadmap)
- Unmapped: 51

---
*Requirements defined: 2026-02-05*
*Last updated: 2026-02-05 after initial definition*
