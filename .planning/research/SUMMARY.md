# Project Research Summary

**Project:** Mobile Team Operating Playbook
**Domain:** React Native mobile team release management, quality engineering, and developer workflow transformation
**Researched:** 2026-02-05
**Confidence:** MEDIUM (training data through May 2025, no live verification available; Stallion-specific elements LOW confidence)

## Executive Summary

This playbook transforms a 6-10 person React Native mobile team from chaotic long-lived RC branches to trunk-based development with OTA updates, feature flags, and risk-based testing. Research reveals this is a well-trodden path in the mobile industry, with proven patterns from companies like Spotify, Shopify, and Netflix mobile teams. The critical success factors are: (1) feature flags as the foundation enabling safe trunk-based merging, (2) robust CI as the enforcement mechanism, (3) QE reform through risk-based testing rather than full regression restarts, and (4) OTA (Stallion) as the speed multiplier for JS-only changes.

The recommended approach follows a five-phase build order: Foundation (feature flags, PR review, CI), Core Pipeline (trunk-based adoption, continuous builds), Quality Reform (risk-based testing, change manifest), OTA Integration (Stallion, native/JS classification), and Optimization (monitoring, E2E expansion, architecture decoupling). This sequencing addresses dependencies: trunk-based requires flags; flags require CI enforcement; OTA requires trunk-based to be stable. The transformation must be gradual (2-3 release cycles) with parallel running, not a big-bang cutover.

Key risks center on three mobile-specific constraints absent from web: (1) the native/JS boundary determining OTA eligibility, (2) app store review delays (1-3 days iOS), and (3) multiple binary versions in the wild simultaneously. The most critical pitfall is rushing trunk-based adoption before CI is fast and reliable, or before QE is bought into risk-based testing. Process changes without addressing the underlying architecture coupling will ship bad code faster, not better code.

## Key Findings

### Recommended Stack

**Core Infrastructure:**
- **Fastlane + GitHub Actions:** De facto standard for mobile CI/CD. Fastlane handles signing, building, store submission; GitHub Actions orchestrates. This pairing has the best community support for React Native.
- **Stallion (OTA platform):** Team's chosen CodePush replacement for JS-only updates. CRITICAL VALIDATION NEEDED: verify production maturity, rollback support, staged rollout capabilities, and bundle version compatibility model before committing.
- **Feature Flags:** Start with Firebase Remote Config (already deployed) behind an abstraction layer. Migrate to LaunchDarkly or Unleash (self-hosted) when targeting/lifecycle needs justify the cost. The abstraction layer is non-negotiable for future flexibility.
- **Maestro (E2E testing):** YAML-based mobile E2E testing, dramatically faster authoring than Detox. Less flaky in CI. Better for QE engineers without deep JavaScript expertise.
- **Sentry:** Error monitoring and release health tracking. Provides the data-driven "is this release ready?" answer via crash-free rate, replacing gut feeling.

**Quality Tooling:**
- ESLint + Prettier + TypeScript strict mode (non-negotiable for team size)
- Husky + lint-staged for pre-commit hooks
- Jest + React Native Testing Library for unit/component tests
- danger.js for automated PR checks (size limits, test requirements, changelog)

**What NOT to use:**
- Jenkins (operational overhead too high for team size)
- App Center / CodePush (Microsoft deprecated, shutdown announced)
- Detox (viable but Maestro is better for new adoption)
- Custom-built feature flag system (maintenance black hole)

### Expected Features

**Must Have (Table Stakes):**
- **TS-1: Trunk-based development** — Single source of truth, eliminates RC branch chaos. Main always releasable.
- **TS-2: Release branches from trunk** — No more fork-from-fork inheritance. Every release starts from known-good state.
- **TS-3: Feature flags** — Decouples deployment from release. Enables merging incomplete work safely.
- **TS-4: Release cadence with ownership** — Predictable rhythm (weekly/biweekly), rotating release captain.
- **TS-5: PR review process** — Quality gate before merge. Catch defects at entry point, not in QE.
- **TS-6: Risk-based QE** — Test what changed and its blast radius, NOT full regression restart.
- **TS-7: Automated CI pipeline** — Lint, types, unit tests, build verification on every PR.
- **TS-8: Clear branching conventions** — Everyone knows where to branch from, naming rules, when to merge.

**Should Have (Differentiators):**
- **D-1: OTA updates (Stallion)** — JS-only changes ship in hours, not days/weeks. This IS the mobile differentiator.
- **D-2: Native vs JS change detection** — Automatic classification in CI. Determines release path.
- **D-3: Release train model** — Time-based, not scope-based. Train leaves on schedule. Requires mature flags.
- **D-4: Canary/staged rollouts** — 1% → 10% → 50% → 100%. Catch issues before full blast.
- **D-7: Automated E2E suite** — Top 10-20 critical paths. QE focuses on exploratory, not repetition.
- **D-8: Crash monitoring** — Real-time alerts. Crash-free rate is the north star metric (target >99.5%).
- **D-16: Release captain rotation** — Shared ownership. Everyone understands the process.

**Defer (v2+ / Optimization Phase):**
- D-9: Performance monitoring (startup time, transitions)
- D-11: Visual regression testing (component-level screenshot comparison)
- D-15: Developer experience metrics (build time tracking, PR cycle time)
- D-18: Flag lifecycle management (monthly cleanup cadence, stale flag detection)

### Architecture Approach

The mobile release pipeline has five major subsystems that compose into two divergent release paths: Store Release (for native-touching changes, 1-3 day review) and OTA Release (for JS-only changes, minutes to deploy). The architecture's central constraint is the **native/JS boundary** — this determines which release path a change takes. Everything upstream (developer workflow, CI, quality process) is shared; only the deployment gate diverges.

**Major Components:**
1. **Developer Workflow** — Trunk-based branching (max 2-day lifespan), feature flags for incomplete work, PR review with automated checks, local validation before push.
2. **Integration Pipeline (CI/CD)** — Two-tier: fast PR checks (<10 min) gate merges; full suite runs post-merge on main. Every main merge produces a deployable artifact.
3. **Quality Process** — Three layers: automated unit/E2E tests, continuous exploratory testing by QE on latest main build, risk-based targeted regression only for release candidates. Quality is accumulated at every stage, not added at the end.
4. **Release Decision** — Change classifier determines native vs JS-only. Two cadences: store releases on predictable schedule (weekly/biweekly), OTA releases on demand for JS-only fixes.
5. **Deployment Paths** — 5a: Store Release (Fastlane automation, staged rollout 5%→20%→50%→100%, merge release branch back to main). 5b: OTA Release (Stallion distribution, version-bound bundles, faster staged rollout).

**Cross-Cutting Concern: Feature Flags** — Not a component but a cross-cutting architecture pattern. Recommendation: build an abstraction layer (`FeatureFlags.isEnabled('key')`) with Firebase Remote Config as initial backend. Migrate to LaunchDarkly/Unleash later without changing app code. Flags must account for native binary versions (JS flag can only control features where native support already exists).

**Build Order Implication:** Feature flags → CI pipeline → Trunk-based branching → Risk-based QE → OTA integration. Each layer is a prerequisite for the next.

### Critical Pitfalls

1. **Big Bang Process Switch [PEOPLE]** — Attempting to switch from RC branches to trunk-based on a cutover date. Team defaults to old ways under pressure. Prevention: Gradual rollout over 2-3 release cycles, pilot with 2-3 devs on non-critical features first, celebrate early wins publicly.

2. **OTA Without Rollback Plan [MOBILE-SPECIFIC]** — Shipping OTA update that causes crash loop with no tested rollback. Users stuck on broken app for hours. Prevention: Test rollback end-to-end BEFORE first OTA push, implement staged rollout (1%→10%→50%→100%), ensure app has fallback bundle for crash recovery, monitor crash-free rate by bundle version.

3. **Feature Flags Without Lifecycle Management** — Flags accumulate (80+ flags in 6 months). Nobody knows which are active. Testing matrix explodes (2^N combinations). Prevention: Every flag gets creation date, owner, and expiration date. Monthly cleanup. Limit total active flags to 2x team size. Distinguish release flags (temporary) from ops flags (permanent).

4. **Trunk-Based Without CI That Catches Breakage** — CI takes 45 minutes, is flaky, or doesn't cover critical paths. Trunk breaks frequently, team reverts to branching. Prevention: Two-tier CI (fast <10 min PR checks, full suite post-merge), fix or quarantine flaky tests BEFORE trunk-based adoption, "revert first, investigate second" culture, separate CI for JS-only vs native changes.

5. **QE Reform Without QE Buy-In** — EM announces risk-based testing, QE hears "we're cutting testing," they resist passively. Prevention: Include QE leads in DESIGNING the new approach, frame as "smarter testing" not "less testing," give QE ownership of risk assessment matrix, pair QE with devs on PR reviews, first releases keep buffer time to build confidence gradually.

6. **Ignoring the Native/JS Boundary [MOBILE-SPECIFIC]** — Treating all changes the same. OTA crashes because it calls native module that doesn't exist in store-shipped binary. Prevention: Every PR tagged as JS-only or native-touching, OTA bundles must be compatible with OLDEST live native binary, feature flags with native components need TWO gates (flag on AND native version check), maintain compatibility matrix.

## Implications for Roadmap

Based on research, suggested five-phase structure:

### Phase 1: Foundation (Weeks 1-3)
**Rationale:** Everything depends on safe-to-merge-incomplete-work (feature flags), automated quality gates (CI), and review standards (PR process). Without these, trunk-based development is "merge and pray."

**Delivers:**
- Feature flag abstraction layer (Firebase Remote Config backend initially)
- PR review process with templates, checklists, size limits (~300 lines)
- Basic CI pipeline: lint + types + unit tests + build verification on every PR (<10 min)
- Developer environment documentation (Xcode/Android SDK/Node/Ruby versions)

**Addresses:** TS-3 (feature flags), TS-5 (PR review), TS-7 (CI), TS-14 (small PRs)

**Avoids:** C4 (trunk-based without reliable CI), M2 (feature flags as excuse for low quality)

**Research flag:** LOW — well-established patterns, extensive documentation available. No research-phase needed.

### Phase 2: Core Pipeline (Weeks 4-6)
**Rationale:** With foundation in place, switch branching strategy. This is the highest-impact change and biggest process shift. Must be gradual with parallel running period.

**Delivers:**
- Trunk-based branching adoption (pilot with 2-3 devs first, then expand)
- Main branch CI (full test suite + internal distribution on every merge)
- Release branch protocol (read-only, cherry-pick only for blockers)
- Branching conventions documented and enforced

**Addresses:** TS-1 (trunk-based), TS-2 (release branches from trunk), TS-8 (branching conventions), TS-4 (initial release cadence)

**Avoids:** C1 (big bang switch), AF-1 (long-lived RC branches), AF-3 (scope-based releases)

**Research flag:** LOW — trunk-based development is well-documented (trunkbaseddevelopment.com, DORA research). No research-phase needed.

### Phase 3: Quality Reform (Weeks 7-9)
**Rationale:** Once trunk-based is working and QE has continuous builds, unblock the QE bottleneck. This is the second-biggest pain point. Requires QE co-design.

**Delivers:**
- Risk-based testing methodology (test what changed + blast radius, not full regression restart)
- Change manifest tooling (what changed since last release, affected features)
- Release confidence scoring (crash-free rate, test pass rate, days since P1 bug)
- Bug triage with severity and blast radius assessment
- Pairing guidelines (complex features, knowledge transfer, not all-day default)

**Addresses:** TS-6 (risk-based QE), TS-11 (defined test levels), TS-12 (bug triage), D-13 (pairing practices)

**Avoids:** C5 (QE reform without buy-in), AF-6 (full regression restart on every fix), AF-7 (QE as only quality gate)

**Research flag:** MEDIUM — Risk-based testing principles are established, but mapping them to this team's specific coupling hotspots needs investigation. Consider `/gsd:research-phase` if QE process design reveals gaps.

### Phase 4: OTA and Speed (Weeks 10-13)
**Rationale:** OTA adds speed to an already-correct pipeline. Should NOT be built before quality gates exist. Stallion integration is the highest-risk technical component.

**Delivers:**
- Stallion integration (setup, bundle build, distribution server)
- Native vs JS change classifier (CI detects changes to ios/, android/, native deps)
- Two-cadence release model (store: biweekly scheduled; OTA: on-demand for JS)
- OTA rollback procedure tested end-to-end
- OTA monitoring (crash-free rate by bundle version)
- Hotfix fast path defined (OTA for JS, expedited store for native)

**Addresses:** D-1 (OTA updates), D-2 (native/JS detection), D-3 (release train model), D-6 (hotfix fast path)

**Avoids:** C2 (OTA without rollback), C6 (ignoring native/JS boundary), M4 (OTA overreliance)

**Research flag:** HIGH — Stallion is LOW confidence in research. Its production maturity, rollback capabilities, staged rollout API, and bundle compatibility model are unverified. **CRITICAL: Run `/gsd:research-phase` at start of Phase 4 specifically for Stallion integration patterns, alternatives evaluation (EAS Update, custom S3+expo-updates), and rollback testing strategy.**

### Phase 5: Optimization (Weeks 14+)
**Rationale:** Optimization only makes sense once the system is running and bottlenecks are measurable. These are incremental improvements, not blockers.

**Delivers:**
- Maestro E2E test suite (top 10-20 critical paths automated)
- Advanced feature flag platform evaluation and migration (LaunchDarkly/Unleash)
- Crash monitoring integration (Sentry) with real-time alerts
- Device matrix testing (cloud device farms for representative iOS/Android coverage)
- Flag lifecycle management (stale flag alerts, monthly cleanup)
- Architecture decoupling guidelines (reduce blast radius over time)
- Developer experience metrics (build time, PR cycle time tracking)

**Addresses:** D-7 (E2E automation), D-8 (crash monitoring), D-11 (visual regression), D-12 (device matrix), D-18 (flag lifecycle)

**Avoids:** AF-2 (flag cemetery), M3 (process without architecture fixes)

**Research flag:** MEDIUM — Maestro-specific CI stability and Sentry React Native integration need verification. Consider lightweight research at phase start if current E2E/monitoring setup is unclear.

### Phase Ordering Rationale

**Dependency Chain 1: Trunk-based → Feature Flags → OTA → Release Train**
You cannot do trunk-based without feature flags (incomplete work would ship). You cannot do OTA effectively without trunk-based (which branch do you OTA from?). You cannot do release trains without OTA (need ability to quickly ship what's ready, hold back what's not).

**Dependency Chain 2: PR Review → CI → Smoke Tests → E2E Automation**
Quality gates build on each other. PR review is process (start immediately). CI automates mechanical checks. Smoke tests give fast confidence. E2E automation replaces manual regression for critical paths (comes later when patterns are stable).

**Dependency Chain 3: Risk-Based QE → Native/JS Detection → Hotfix Fast Path**
Risk classification starts as human judgment, then gets automated (CI detects native vs JS), then drives different release paths (OTA hotfix vs store hotfix).

**Critical Path:** The longest dependency chain is: Feature Flags (Phase 1) → CI (Phase 1) → Trunk-Based (Phase 2) → Risk-Based QE (Phase 3) → OTA (Phase 4). This is approximately 13 weeks. Phases 1-3 can have some overlap, but Phase 4 must wait for Phases 1-3 to stabilize.

**Mobile-Specific Sequencing:** The native/JS boundary (C6 pitfall) must be addressed in BOTH Phase 1 (feature flags considering native version compatibility) AND Phase 4 (OTA classification). This is a cross-cutting concern that cannot be deferred.

### Research Flags

**Needs research during planning:**
- **Phase 4 (OTA Integration):** HIGH priority — Stallion production readiness, API documentation, rollback procedure, staged rollout implementation, bundle version compatibility checking. Alternatives (EAS Update, custom solution) if Stallion falls short. Run `/gsd:research-phase` at phase start.
- **Phase 3 (Quality Reform):** MEDIUM priority — If QE process design reveals coupling hotspots that need architecture investigation, run targeted research on decoupling patterns for React Native. Optional based on findings.
- **Phase 5 (E2E Automation):** LOW priority — Maestro CI stability on GitHub Actions macOS runners. Only if current E2E setup is unknown. Most patterns are well-documented.

**Standard patterns (skip research-phase):**
- **Phase 1 (Foundation):** Feature flags, PR review, CI patterns are extensively documented in React Native community. High confidence, no research needed.
- **Phase 2 (Core Pipeline):** Trunk-based development has canonical resources (trunkbaseddevelopment.com, DORA State of DevOps). Fastlane + GitHub Actions pairing is standard. No research needed.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | MEDIUM | Fastlane + GitHub Actions HIGH confidence (de facto standard). Stallion LOW confidence (newer tool, no live verification, needs production maturity assessment). Maestro MEDIUM (community adoption trend clear but version/CI specifics need validation). Feature flags HIGH (architectural pattern well-established). |
| Features | HIGH | Table stakes (trunk-based, feature flags, CI, risk-based QE) are industry-standard practices validated by DORA research. Differentiators (OTA, staged rollout, E2E automation) are proven at scale (Spotify, Shopify, Netflix mobile teams). Anti-patterns align exactly with documented pain points. |
| Architecture | HIGH | Component structure (Developer Workflow → CI → Quality → Release Decision → Deployment Paths) is standard mobile pipeline architecture. Native/JS boundary as central constraint is fundamental to React Native. Build order dependencies verified through industry patterns. |
| Pitfalls | HIGH | Critical pitfalls (C1-C6) are consistently documented failure modes in mobile team transformations. Mobile-specific pitfalls (OTA rollback, native/JS boundary, app store review) are platform fundamentals. Change management pitfalls (QE buy-in, big bang switch) are universal to organizational change. |

**Overall confidence:** MEDIUM

Confidence is constrained by LOW confidence in Stallion specifically and MEDIUM confidence in Maestro version/CI details. The process transformation patterns (trunk-based, risk-based QE, feature flags) are HIGH confidence. The mobile-specific constraints (native/JS split, app store review, OTA architecture) are HIGH confidence as architectural principles.

### Gaps to Address

**Critical gaps (must resolve before Phase 4):**
1. **Stallion production readiness:** Is it actively maintained? Does it support staged rollouts, rollback, and native binary version pinning? What's the bundle size/performance overhead? Does it comply with Apple App Store OTA guidelines? **Action:** Hands-on spike (1-2 days) at Phase 4 start. Include alternatives evaluation (EAS Update if willing to adopt Expo, hot-updater as another CodePush replacement, custom S3/CloudFront + expo-updates library).

2. **Native/JS boundary enforcement:** How to detect native changes in CI reliably? Simple approach: script checking file paths (ios/, android/, Podfile, build.gradle). Sophisticated approach: dependency analysis of native modules. **Action:** Design during Phase 1 (CI setup), implement during Phase 2 (trunk-based adoption), validate during Phase 4 (OTA integration).

**Important gaps (address during execution):**
3. **Current CI infrastructure:** What CI provider is in use? What's already automated? Build times? This determines Phase 1 effort level. **Action:** Audit at project start.

4. **Existing test coverage:** What unit/E2E tests exist? Framework? Coverage level? Flakiness rate? This determines whether to build on existing or start fresh. **Action:** Audit during Phase 1.

5. **Firebase Remote Config current usage:** How many flags? What targeting rules? How deeply integrated? This determines migration effort for feature flag platform upgrade in Phase 5. **Action:** Audit during Phase 1 (feature flag abstraction design).

6. **Architecture coupling hotspots:** PROJECT.md mentions "tightly coupled codebase" but specifics unknown. Which modules are coupled? What's the dependency graph? This drives QE risk model and architecture improvement roadmap. **Action:** Collaborative mapping with senior devs during Phase 3 (QE reform co-design).

**Nice-to-have validation (not blockers):**
7. **ESLint version:** Team may be on ESLint 8.x; ESLint 9.x flat config is a breaking change. Verify and plan migration if needed. **Action:** Check during Phase 1 setup.

8. **React Native version:** Recommendations assume modern RN (0.70+). New Architecture (Fabric/TurboModules) may affect OTA compatibility. **Action:** Check at project start, inform Phase 4 design.

9. **Sentry vs Crashlytics:** If Firebase Crashlytics is already deployed and working, the case for Sentry migration is weaker. **Action:** Evaluate during Phase 5 (monitoring setup).

## Sources

### Primary (HIGH Confidence)

**Process Patterns:**
- Trunk-based development methodology: trunkbaseddevelopment.com (Paul Hammant)
- DORA State of DevOps reports (Accelerate research by Forsgren/Humble/Kim)
- Mobile release engineering patterns: public engineering blogs from Spotify, Shopify, Meta, Google (training data)

**Technical Stack:**
- Fastlane: De facto standard for mobile CI/CD, massive plugin ecosystem (training data)
- React Native Testing Library + Jest: Community standard for RN component/unit testing (training data)
- Feature flag architecture: Industry patterns from LaunchDarkly, Unleash documentation (training data)

**Mobile Constraints:**
- App Store review guidelines (Apple), Google Play review process (Google developer docs)
- React Native architecture documentation (native bridge/JSI, OTA constraints)

### Secondary (MEDIUM Confidence)

**Tooling Trends:**
- Maestro vs Detox: Community adoption trends through mid-2025 (training data). Maestro gaining momentum but specific version/CI stability needs verification.
- GitHub Actions for mobile: Native matrix builds, community consensus as replacement for CircleCI (training data).
- Sentry React Native SDK: Well-established in RN ecosystem, release health tracking (training data).

**Process Migration:**
- Risk-based testing methodology: Testing literature, mobile QE patterns (training data). Specifics need tuning to this team's context.
- Change management for QE reform: Organizational change research, shift-left testing literature (training data).

### Tertiary (LOW Confidence — Needs Validation)

**Stallion OTA Platform:**
- Identified as CodePush replacement filling Microsoft deprecation vacuum (project context).
- Could NOT verify current version, production maturity, community size, API documentation, rollback support, staged rollout capabilities, or bundle compatibility model during research.
- **All Stallion claims must be independently verified before Phase 4 commitment.**

**Alternatives if Stallion Falls Short:**
- EAS Update (Expo): HIGH confidence platform, but requires Expo adoption (may not fit bare RN project)
- hot-updater: Another open-source CodePush replacement (mentioned in community, maturity unknown)
- Custom solution (S3/CloudFront + expo-updates library): More control, more work

### Research Limitations

**No live verification was possible for this research session:**
- WebSearch, WebFetch, and Context7 tools were unavailable
- All findings based on training data with cutoff of approximately May 2025
- Version numbers for Maestro, ESLint 9.x, Stallion, React Native SDK specifics should be verified against official documentation before adoption

**Confidence levels are assigned conservatively:**
- HIGH = well-established patterns unlikely to have changed
- MEDIUM = community consensus as of training cutoff, verify current state
- LOW = newer tools or team-specific context, requires hands-on investigation

---

**Research completed:** 2026-02-05

**Ready for roadmap:** Yes — Phase structure suggested, dependencies mapped, research flags identified. Roadmapper should use Phase 1-5 as starting point, adapt based on team capacity and risk tolerance. Critical path is 13 weeks (Phases 1-4); Phase 5 is ongoing optimization.

**Next steps:**
1. Validate Stallion at Phase 4 start via `/gsd:research-phase` (HIGH priority)
2. Audit current CI/testing/flags during Phase 1 execution to refine estimates
3. Involve QE leads in Phase 3 design to prevent C5 pitfall (QE reform without buy-in)
