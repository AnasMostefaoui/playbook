# Roadmap: Mobile Team Operating Playbook

## Overview

Transform the React Native mobile team from chaotic long-lived RC branches to trunk-based development with feature flags, robust CI, risk-based QE, and OTA updates. The journey follows the dependency chain identified in research: Feature Flags enable safe trunk-based merging, CI enforces quality gates, trunk-based development eliminates branch chaos, risk-based QE unblocks the testing bottleneck, and OTA provides speed for JS-only changes. Architecture decoupling and documentation run in parallel once the core pipeline is stable.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Feature Flags** - Abstraction layer enabling safe incomplete work merges
- [x] **Phase 2: CI Pipeline** - Automated quality gates on every PR
- [x] **Phase 3: Developer Workflow** - PR review, pairing, and quality culture
- [x] **Phase 4: Trunk-Based Development** - Single source of truth branching strategy
- [x] **Phase 5: Risk-Based QE** - Smart testing that unblocks the QE bottleneck
- [x] **Phase 6: Test Automation** - Automated test coverage across all levels
- [x] **Phase 7: OTA Integration** - JS-only changes ship in hours, not weeks
- [x] **Phase 8: Architecture** - Reduce coupling to reduce blast radius
- [x] **Phase 9: Documentation** - Runbooks and guides for sustainable operations

## Phase Details

### Phase 1: Feature Flags
**Goal**: Developers can safely merge incomplete features to main without shipping them to users
**Depends on**: Nothing (first phase - foundation for everything)
**Requirements**: FLAG-01, FLAG-02, FLAG-03, FLAG-04, FLAG-05, FLAG-06
**Success Criteria** (what must be TRUE):
  1. Developers can wrap any feature in a flag and merge to main while flag is off
  2. Flag naming follows documented conventions and is enforced in code review
  3. Every flag has an owner, creation date, and expiration date
  4. Both flag-on and flag-off paths are tested before merge
  5. Multi-file changes spanning many files can be safely flagged
**Plans**: 3 plans in 2 waves

Plans:
- [ ] 01-01-PLAN.md — Abstraction layer and build-time vs runtime decision framework
- [ ] 01-02-PLAN.md — Naming conventions and lifecycle management
- [ ] 01-03-PLAN.md — Testing requirements and multi-file strategy (Branch by Abstraction)

### Phase 2: CI Pipeline
**Goal**: Every PR receives automated quality feedback before human review
**Depends on**: Phase 1 (flags must exist for safe trunk-based adoption later)
**Requirements**: CI-01, CI-02, CI-03, CI-04, CI-05, CI-06
**Success Criteria** (what must be TRUE):
  1. Every PR runs lint, type check, unit tests, and build automatically
  2. Developers cannot push without local quality checks (pre-commit hooks)
  3. PR automation warns on large PRs, missing tests, and missing changelog
  4. QE can access preview builds generated from any PR
  5. Merge is blocked on CI failures without explicit approval override
**Plans**: 4 plans in 1 wave

Plans:
- [ ] 02-01-PLAN.md — Core CI pipeline (GitHub Actions, quality checks)
- [ ] 02-02-PLAN.md — Pre-commit hooks and local quality gates (Husky, lint-staged)
- [ ] 02-03-PLAN.md — PR automation and preview builds (Danger.js, EAS/Fastlane)
- [ ] 02-04-PLAN.md — Release health monitoring (Sentry integration)

### Phase 3: Developer Workflow
**Goal**: Quality is built in at the source through review standards and pairing practices
**Depends on**: Phase 2 (CI provides automated feedback for PR review)
**Requirements**: DEV-01, DEV-02, DEV-03, DEV-04, DEV-05, DEV-06
**Success Criteria** (what must be TRUE):
  1. Every PR receives first review within 4 hours of submission
  2. PRs are focused and small (under 400 lines, one concern per PR)
  3. Developers pair on complex features and for knowledge transfer
  4. Commit messages follow conventional format for auto-changelog
  5. Every ticket has a clear Definition of Done checklist
**Plans**: 3 plans in 1 wave

Plans:
- [ ] 03-01-PLAN.md — GitHub PR infrastructure and review process with SLA
- [ ] 03-02-PLAN.md — Small PR guidelines and conventional commits enforcement
- [ ] 03-03-PLAN.md — Pairing practices, Definition of Done, and shift-left culture

### Phase 4: Trunk-Based Development
**Goal**: Main branch is always releasable with short-lived release branches
**Depends on**: Phase 1 (feature flags), Phase 2 (CI gates), Phase 3 (review process)
**Requirements**: REL-01, REL-02, REL-03, REL-04, REL-06, REL-07
**Success Criteria** (what must be TRUE):
  1. All development happens on main or short-lived feature branches (max 2 days)
  2. Release branches are cut from main only and live max 2-3 days
  3. Release train leaves on schedule (biweekly) regardless of scope
  4. Release captain rotation is established with clear ownership
  5. Definition of releasable is documented (crash-free rate, known bugs, test pass rate)
**Plans**: 4 plans in 3 waves

Plans:
- [ ] 04-01-PLAN.md — Trunk-based branching strategy and feature branch conventions
- [ ] 04-02-PLAN.md — Release branch protocol with cherry-pick workflow
- [ ] 04-03-PLAN.md — Release train schedule and captain rotation
- [ ] 04-04-PLAN.md — Definition of releasable criteria

### Phase 5: Risk-Based QE
**Goal**: QE tests what changed and its blast radius, not full regression restart
**Depends on**: Phase 4 (trunk-based provides continuous builds for QE)
**Requirements**: QE-01, QE-02, QE-03, QE-04, QE-05, QE-06, QE-07
**Success Criteria** (what must be TRUE):
  1. QE uses risk-based methodology to scope testing (change + blast radius)
  2. Smoke tests run on every build covering critical paths
  3. Test levels are defined (unit/integration/E2E/exploratory) with clear ownership
  4. Bugs are triaged with severity, blast radius, and release impact
  5. Developers write tests as part of feature development (shift-left)
**Plans**: 5 plans in 2 waves

Plans:
- [ ] 05-01-PLAN.md — Risk-based testing methodology and blast radius assessment
- [ ] 05-02-PLAN.md — Smoke test suite and test levels with ownership matrix
- [ ] 05-03-PLAN.md — Bug triage framework with severity/priority definitions
- [ ] 05-04-PLAN.md — Shift-left testing and Jest coverage enforcement
- [ ] 05-05-PLAN.md — QE workflow integration with trunk-based development

### Phase 6: Test Automation
**Goal**: Automated tests cover critical paths so QE focuses on exploratory testing
**Depends on**: Phase 5 (risk-based methodology defines what to automate)
**Requirements**: TEST-01, TEST-02, TEST-03, TEST-04, TEST-05, TEST-06, TEST-07
**Success Criteria** (what must be TRUE):
  1. E2E tests cover top 10-20 critical user journeys
  2. E2E framework is evaluated and documented (Maestro vs Detox)
  3. Unit test coverage targets are defined and enforced
  4. Visual regression testing catches UI component changes
  5. Device matrix testing covers representative iOS and Android devices
**Plans**: 5 plans in 2 waves

Plans:
- [ ] 06-01-PLAN.md — E2E framework evaluation (Maestro vs Detox proof-of-concept)
- [ ] 06-02-PLAN.md — Critical user journey E2E tests and smoke suite
- [ ] 06-03-PLAN.md — Unit test guide and Jest coverage enforcement
- [ ] 06-04-PLAN.md — Visual regression and integration testing patterns
- [ ] 06-05-PLAN.md — Device matrix and flaky test management

### Phase 7: OTA Integration
**Goal**: JS-only changes ship in hours via OTA; native changes follow store release path
**Depends on**: Phase 4 (stable trunk-based), Phase 5 (risk-based QE), Phase 6 (test automation)
**Requirements**: OTA-01, OTA-02, OTA-03, OTA-04, OTA-05, OTA-06, OTA-07, OTA-08, REL-05
**Research**: Complete (07-RESEARCH.md) - Stallion validated as production-ready
**Success Criteria** (what must be TRUE):
  1. JS-only changes deploy via Stallion OTA without store release
  2. CI automatically classifies PRs as native-touching or JS-only
  3. Staged rollouts (5% -> 25% -> 50% -> 100%) with monitoring gates
  4. OTA rollback procedure is tested and documented
  5. Hotfix fast path works: JS via OTA, native via expedited store
**Plans**: 7 plans in 2 waves

Plans:
- [ ] 07-01-PLAN.md — Stallion evaluation and OTA strategy (OTA-02, OTA-07)
- [ ] 07-02-PLAN.md — Stallion integration and compatibility matrix (OTA-01, OTA-08)
- [ ] 07-03-PLAN.md — Native vs JS change detection in CI (OTA-03)
- [ ] 07-04-PLAN.md — Staged rollouts and monitoring gates (OTA-04)
- [ ] 07-05-PLAN.md — OTA rollback procedure (OTA-05)
- [ ] 07-06-PLAN.md — Hotfix fast path (REL-05)
- [ ] 07-07-PLAN.md — Fastlane release automation (OTA-06)

### Phase 8: Architecture
**Goal**: Reduced coupling means changes have smaller blast radius
**Depends on**: Phase 5 (QE identifies coupling hotspots during risk assessment)
**Requirements**: ARCH-01, ARCH-02, ARCH-03, ARCH-04, ARCH-05
**Research**: Complete (08-RESEARCH.md) - Feature-based modular architecture, dependency-cruiser, ADR process
**Success Criteria** (what must be TRUE):
  1. Separation of concerns principles are documented and followed
  2. Coupling hotspots are identified and documented
  3. Module boundaries between features/domains are defined
  4. ADR process is established for architecture decisions
  5. Refactoring roadmap prioritizes high-coupling areas
**Plans**: 4 plans in 2 waves

Plans:
- [ ] 08-01-PLAN.md — Separation of concerns principles and dependency rules (ARCH-01)
- [ ] 08-02-PLAN.md — Coupling hotspot identification and analysis script (ARCH-02)
- [ ] 08-03-PLAN.md — Module boundaries with dependency-cruiser and ADR process (ARCH-03, ARCH-04)
- [ ] 08-04-PLAN.md — Refactoring roadmap prioritizing high-coupling areas (ARCH-05)

### Phase 9: Documentation
**Goal**: Process knowledge is captured in runbooks for sustainable operations
**Depends on**: Phases 1-8 (documents the processes established)
**Requirements**: DOC-01, DOC-02, DOC-03, DOC-04, DOC-05
**Research**: Complete (09-RESEARCH.md) - Thin runbooks linking to existing playbook content
**Success Criteria** (what must be TRUE):
  1. Release runbook exists (how to release, hotfix, rollback step by step)
  2. New developer builds and runs app in under 1 hour
  3. QE test strategy document covers levels, risk matrix, coverage goals
  4. Standup format is redesigned for trunk-based flow
  5. Definition of Done is documented and referenced in ticket process
**Plans**: 4 plans in 1 wave

Plans:
- [ ] 09-01-PLAN.md — Release runbook (standard release, hotfix, rollback)
- [ ] 09-02-PLAN.md — Developer onboarding guide (< 1 hour setup)
- [ ] 09-03-PLAN.md — QE test strategy and standup format redesign
- [ ] 09-04-PLAN.md — Definition of Done integration into templates

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 -> 8 -> 9

Note: Phases 8 (Architecture) and 9 (Documentation) can run in parallel with later phases once their dependencies are met.

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Feature Flags | 3/3 | Complete | 2026-02-07 |
| 2. CI Pipeline | 4/4 | Complete | 2026-02-07 |
| 3. Developer Workflow | 3/3 | Complete | 2026-02-07 |
| 4. Trunk-Based Development | 4/4 | Complete | 2026-02-08 |
| 5. Risk-Based QE | 5/5 | Complete | 2026-02-08 |
| 6. Test Automation | 5/5 | Complete | 2026-02-08 |
| 7. OTA Integration | 7/7 | Complete | 2026-02-08 |
| 8. Architecture | 4/4 | Complete | 2026-02-08 |
| 9. Documentation | 4/4 | Complete | 2026-02-08 |

**Total Plans:** 43
**Coverage:** 57/57 requirements mapped

---
*Roadmap created: 2026-02-06*
*Phase 1 complete: 2026-02-07*
*Phase 2 complete: 2026-02-07*
*Phase 3 complete: 2026-02-07*
*Phase 4 complete: 2026-02-08*
*Phase 5 complete: 2026-02-08*
*Phase 6 complete: 2026-02-08*
*Phase 7 complete: 2026-02-08*
*Phase 8 complete: 2026-02-08*
*Phase 9 complete: 2026-02-08*
*Milestone complete: 2026-02-08*
*Depth: Comprehensive (9 phases, 39 plans)*
