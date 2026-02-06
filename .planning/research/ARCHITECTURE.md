# Architecture: Mobile Team Operating Pipeline

**Domain:** React Native mobile team release pipeline, quality process, and developer workflow
**Researched:** 2026-02-05
**Overall confidence:** MEDIUM (based on training knowledge through May 2025; web verification tools unavailable)

---

## System Overview

A mobile team operating pipeline has five major subsystems. Each subsystem is a boundary with defined inputs and outputs. They compose into two distinct release paths (store release vs OTA) that share everything upstream and diverge only at the deployment gate.

```
+------------------+     +------------------+     +------------------+
|   1. Developer   | --> |   2. Integration | --> |   3. Quality     |
|      Workflow    |     |      Pipeline    |     |      Process     |
+------------------+     +------------------+     +------------------+
                                                          |
                                                          v
                                                  +------------------+
                                                  |   4. Release     |
                                                  |      Decision    |
                                                  +------------------+
                                                      /          \
                                                     v            v
                                          +-------------+  +-------------+
                                          | 5a. Store   |  | 5b. OTA     |
                                          |   Release   |  |   Release   |
                                          +-------------+  +-------------+
                                                     \            /
                                                      v          v
                                                  +------------------+
                                                  |   6. Monitoring  |
                                                  |   & Feedback     |
                                                  +------------------+
```

---

## Component 1: Developer Workflow

**Boundary:** Everything that happens before code hits the integration branch (trunk/main).

### Subcomponents

| Subcomponent | Responsibility | Inputs | Outputs |
|---|---|---|---|
| **Trunk-based branching** | Short-lived feature branches off main | Jira ticket, main branch | Feature branch (1-2 day lifespan max) |
| **Feature flags** | Decouple deployment from release; hide incomplete work | Flag configuration, code changes | Flagged code safe to merge even when incomplete |
| **PR review process** | Catch defects before merge, enforce standards | Feature branch, PR template | Approved PR ready for merge |
| **Pairing sessions** | Build quality at the source, spread knowledge | Two developers, a problem | Higher-quality code, shared context |
| **Local validation** | Developer runs tests/lint before pushing | Code changes | Green local checks |

### How They Connect

```
Developer picks up ticket
    |
    v
Creates short-lived branch from main (lives < 2 days)
    |
    v
Wraps incomplete work behind feature flag (if multi-day effort)
    |
    v
Runs local checks (lint, unit tests, type checks)
    |
    v
Opens PR against main
    |
    v
PR review (async) + pairing (if flagged as complex or risky)
    |
    v
Approved --> Squash merge to main
```

### Key Design Decisions

**Trunk-based, not Gitflow/RC-based.** The current model of long-lived RC branches is the root cause of merge conflicts, confusion about what's in which release, and the "bug breeds bug" cycle. Trunk-based development means:

- `main` is always the source of truth
- Feature branches live hours to 2 days, never weeks
- No parallel RC branches. Ever.
- Release branches are cut FROM main and are read-only (cherry-pick only for release blockers)

**Feature flags are the enabler, not a nice-to-have.** Without feature flags, trunk-based development is impossible for a team this size. You cannot merge incomplete features to main unless they are invisible to users. Feature flags make this safe. This is the single most important architectural dependency in the entire system.

**PR review is a quality gate, not a ceremony.** Reviews must be structured:
- Checklist in PR template (tests? flag? scope reasonable?)
- Size limit (~300 lines of meaningful diff; larger = must be split)
- Required reviewer count (1 for standard, 2 for architecture-changing)
- Automated checks must pass before human review

### Build Order Implication

Feature flags MUST be in place before trunk-based branching is adopted. Without flags, merging incomplete work to main breaks things. This is the foundational dependency.

---

## Component 2: Integration Pipeline (CI/CD)

**Boundary:** Automated processes triggered by code changes on main and release branches.

### Subcomponents

| Subcomponent | Responsibility | Inputs | Outputs |
|---|---|---|---|
| **PR checks** | Validate code before merge | PR branch | Pass/fail gate |
| **Main branch CI** | Build, test, validate every merge to main | Merged commit on main | Build artifact, test results |
| **Release branch CI** | Build release candidates | Release branch | Signed app binaries (iOS/Android) |
| **OTA bundle CI** | Build JS bundles for OTA delivery | OTA-eligible commit | JS bundle artifact |
| **Artifact management** | Store and version build outputs | Build artifacts | Retrievable, versioned artifacts |

### Pipeline Flow

```
PR opened against main
    |
    v
[PR Checks - runs automatically]
  - Lint (ESLint, Prettier)
  - TypeScript type check
  - Unit tests (Jest)
  - E2E smoke tests (subset, fast)
  - Build verification (both platforms compile)
  - Bundle size check (detect regressions)
    |
    v
PR merges to main
    |
    v
[Main Branch CI - runs on every merge]
  - Full unit test suite
  - E2E test suite (broader than PR checks)
  - Build both platforms (debug + internal release)
  - Deploy to internal testing distribution (TestFlight / Firebase App Distribution)
    |
    v
[Two paths diverge based on release decision]
    |                           |
    v                           v
[Release Branch]           [OTA Path]
  - Cut release/X.Y.Z       - Tag OTA-eligible commit
    from main                - Build JS bundle
  - Build signed binaries    - Push to Stallion
  - Submit to stores         - Staged rollout
```

### Key Design Decisions

**PR checks must be fast (< 10 minutes).** If CI takes 30 minutes, developers context-switch and PRs pile up. The PR-level checks should be a curated subset: lint, types, unit tests, a small E2E smoke suite, and a build verification (does it compile). Full E2E runs on main-branch CI, not on every PR.

**Every merge to main produces a deployable artifact.** This is the trunk-based contract. If main is always releasable, then cutting a release is trivial: pick the latest green commit on main, cut a branch, ship it. No stabilization phase needed.

**Internal distribution on every main merge.** QE and stakeholders should always have access to the latest build from main via TestFlight (iOS) or Firebase App Distribution (Android). This enables continuous exploratory testing, not batched regression.

### Mobile-Specific Considerations

- **Native module changes** require full app store builds. They cannot go through OTA. CI must detect whether a commit touches native code (`ios/`, `android/`, native dependencies in `package.json`) and flag it.
- **Code signing** is a CI concern, not a developer concern. Certificates, provisioning profiles, and keystores live in CI secrets, managed via Fastlane or similar.
- **Two-platform builds** double CI time. Use build caching aggressively. Consider building iOS and Android in parallel jobs.

### Build Order Implication

CI pipeline (at least PR checks) should be established early. It is the enforcement mechanism for code quality. Feature flags and trunk-based branching lose their value if there is no automated quality gate validating main.

---

## Component 3: Quality Process

**Boundary:** All testing activities -- automated and manual -- that determine release confidence.

### Subcomponents

| Subcomponent | Responsibility | Inputs | Outputs |
|---|---|---|---|
| **Automated unit tests** | Verify business logic | Code changes | Pass/fail, coverage report |
| **Automated E2E tests** | Verify critical user flows | Built app | Pass/fail, visual report |
| **Risk-based manual testing** | Verify risky areas identified by change analysis | Build + change manifest | Risk assessment, bug reports |
| **Exploratory testing** | Find unexpected issues through creative testing | Build + feature context | Bug reports, quality insights |
| **Release confidence scoring** | Aggregate signals into ship/no-ship decision | All test results + metrics | Confidence score |

### Quality Flow

```
Code merges to main
    |
    v
[Automated Layer - runs in CI, no human required]
  Unit tests --> E2E tests --> Performance checks
    |
    v
[Continuous Manual Layer - QE works on latest main build daily]
  Exploratory testing of new/changed features
  Risk-area spot checks
    |
    v
[Release Gate Layer - only when release is being cut]
  Risk-based targeted regression (NOT full regression)
  Change manifest review: "What changed since last release?"
  Affected-area matrix: "Which features could be impacted?"
    |
    v
[Release Confidence Score]
  Automated test pass rate
  + Manual testing coverage of risk areas
  + Days since last P1 bug
  + Change volume since last release
  = Ship / Don't Ship
```

### Key Design Decisions

**Risk-based testing, not full regression restart.** The current model -- QE runs full regression, finds a bug, developers fix the bug, QE restarts full regression from scratch -- is the primary bottleneck. The fix is:

1. QE assesses WHAT CHANGED since last release (change manifest)
2. QE maps changes to AFFECTED FEATURES (blast radius analysis)
3. QE tests the affected features and a curated set of critical paths
4. If a bug fix comes in, QE re-tests ONLY the fix's blast radius, not everything

This changes QE from "prove the entire app works" (impossible, and attempting it is theater) to "prove the changes don't break what they touch" (achievable, and high signal).

**Quality is a pipeline property, not a phase.** Quality is not something QE adds at the end. It is accumulated at every stage:

| Stage | Quality mechanism |
|---|---|
| Development | Pairing, local tests |
| PR | Code review, automated checks |
| Main branch | Full CI suite, continuous exploratory testing |
| Pre-release | Risk-based targeted testing |
| Post-release | Monitoring, crash reporting, user feedback |

**QE is embedded in the flow, not gating the flow.** QE should be testing the latest main build continuously, not waiting for a "QE phase" to begin. When a release is cut, most testing is already done. The release gate is a focused check, not a from-scratch effort.

### Build Order Implication

Risk-based testing requires a change manifest system: the ability to see "what changed since last release" at a feature level, not just a commit level. This means PRs need good titles/descriptions and ideally labels linking to feature areas. This is a process dependency that should be established alongside PR review standards.

---

## Component 4: Release Decision

**Boundary:** The decision point that determines WHEN to release and WHICH path to take.

### Decision Matrix

```
Has the change touched native code (ios/, android/, native deps)?
    |
    YES --> Store Release Path (Component 5a)
    |
    NO --> Is it JS-only changes?
              |
              YES --> OTA Release Path (Component 5b)
              |
              NO --> Evaluate (config changes, asset changes, etc.)
```

### Subcomponents

| Subcomponent | Responsibility | Inputs | Outputs |
|---|---|---|---|
| **Change classifier** | Determine if changes are native or JS-only | Git diff since last release | Classification: NATIVE / JS_ONLY / MIXED |
| **Release cadence** | Regular schedule for store releases | Calendar | Release trigger |
| **Hotfix protocol** | Emergency release process | Critical bug report | Expedited release |
| **Rollback plan** | Undo a bad release | Bad release detection | Previous version restored |

### Release Cadence Architecture

```
Weekly rhythm:
  Monday    - Cut release branch from main (if store release due)
  Mon-Wed   - Risk-based QE on release branch
  Wednesday - Submit to app stores (if green)
  Thursday  - OTA bundle push (if JS-only changes accumulated)
  Friday    - Monitor rollout metrics

Between store releases:
  OTA pushes happen as needed for JS-only bug fixes
  No waiting for next store release cycle
```

**Confidence:** MEDIUM. The exact cadence will need to be tuned to the team's actual throughput. The key principle is: store releases happen on a predictable schedule (weekly or biweekly), OTA releases happen on demand.

### Key Design Decisions

**Two cadences, not one.** The store release path is heavier (review, signing, staged rollout, user must update). The OTA path is lighter (push bundle, staged rollout, automatic on next app open). Having two cadences means JS-only fixes ship in hours, not weeks.

**Release branches are read-only.** Once cut from main, a release branch only receives cherry-picked fixes for release-blocking bugs. No feature work lands on a release branch. If a blocker is found:

1. Fix on main first (always)
2. Cherry-pick the fix to release branch
3. QE re-tests only the fix's blast radius on the release branch

This prevents the current problem where RC branches accumulate ad-hoc changes that diverge from main.

### Build Order Implication

The release decision system requires the change classifier (native vs JS-only detection). This is a CI tooling task. It also requires the OTA infrastructure (Stallion) to be operational before the two-cadence model can work. Without OTA, everything goes through the store path.

---

## Component 5a: Store Release Path

**Boundary:** The process of getting a signed app binary through app store review and to users.

### Flow

```
Release branch cut from main (e.g., release/9.8.0)
    |
    v
CI builds signed binaries (iOS .ipa, Android .aab)
    |
    v
Automated submission to TestFlight + Google Play internal track
    |
    v
Risk-based QE on release builds (1-2 days, not 1 week)
    |
    v
Release-blocking bugs?
    YES --> Fix on main, cherry-pick to release branch, re-test blast radius
    NO  --> Continue
    |
    v
Submit to App Store Connect + Google Play Console
    |
    v
[Store Review] (1-3 days iOS, hours-1 day Android)
    |
    v
Staged rollout: 5% --> 20% --> 50% --> 100%
    (Monitor crash rates and ANR rates at each stage)
    |
    v
Full rollout
    |
    v
Merge release branch back to main (if any cherry-picks were made)
Tag main with version
```

### Key Design Decisions

**Staged rollout is mandatory.** Never go 0% to 100%. Both App Store Connect and Google Play Console support phased/staged rollout. Use it. If crash rates spike at 5%, halt and investigate. This is your safety net.

**Fastlane automates everything.** Manual signing, manual uploading, manual version bumping -- all of these are error-prone and slow. Fastlane (or a similar tool like Bitrise, Expo EAS) should handle:
- Version bumping (semver: major.minor.patch)
- Code signing (match for iOS, keystore management for Android)
- Building (gym for iOS, gradle for Android)
- Uploading (deliver for iOS, supply for Android)
- Changelog generation

**Version scheme matters.** Recommended: `MAJOR.MINOR.PATCH` where:
- MAJOR: Breaking changes, major redesigns (rare, planned)
- MINOR: Features, regular release cadence (every 1-2 weeks)
- PATCH: Hotfixes (as needed)

And separately, OTA bundle versions track independently (e.g., bundle revision numbers within a native version).

### Mobile-Specific Considerations

- **iOS App Store review** can take 1-3 days (sometimes faster for established apps, sometimes longer for first submissions or policy changes). Plan for this in cadence.
- **Android staged rollout** can be halted and rolled back. iOS phased release can be paused but not truly rolled back (you submit a new version instead).
- **Minimum OS version** changes are native-only and require store releases.

---

## Component 5b: OTA Release Path (Stallion)

**Boundary:** The process of pushing JavaScript bundle updates to users without going through app stores.

### Flow

```
JS-only changes accumulated on main since last OTA push
    |
    v
Change classifier confirms: no native changes
    |
    v
Build JS bundle for target native version
    |
    v
Push bundle to Stallion distribution server
    |
    v
Staged rollout: 5% --> 25% --> 100%
    (Monitor crash rates, JS error rates, user metrics)
    |
    v
Full rollout
    |
    v
Tag commit as OTA-deployed
```

### Key Design Decisions

**OTA is version-bound.** A JS bundle built for native version 9.8.0 can only be served to devices running native version 9.8.0 (or whatever range the OTA platform supports). This is critical: you cannot push a bundle that references a native module that does not exist in the user's installed native shell. The change classifier in Component 4 exists to prevent this.

**Stallion (or any OTA provider) architecture.**

**Confidence:** LOW for Stallion specifically. My training data has limited information on Stallion. The architectural patterns below are based on CodePush (Microsoft, now deprecated) and similar OTA systems. Stallion likely follows similar patterns but its specific API, rollback capabilities, and staged rollout features need verification.

General OTA architecture:

```
+-----------------+       +-------------------+       +-----------------+
| Build System    | ----> | OTA Distribution  | ----> | Client App      |
| (CI builds      |       | Server            |       | (checks for     |
|  JS bundle)     |       | (hosts bundles,   |       |  updates on     |
|                  |       |  serves to apps)  |       |  launch or      |
|                  |       |                   |       |  periodically)  |
+-----------------+       +-------------------+       +-----------------+
```

Key concerns:
- **Bundle compatibility:** Bundle must match native shell version
- **Rollback:** Ability to revert to previous bundle if errors detected
- **Staged rollout:** Gradual deployment to catch issues early
- **Mandatory vs optional:** Can force users to pick up an update or let them defer
- **Bundle size:** Differential updates (deltas) vs full bundles

**OTA does not replace store releases.** OTA handles JS-only changes (business logic, UI updates, bug fixes in JS code). Native changes (new native modules, SDK updates, permissions changes, minimum OS version) always require a store release. The architecture must enforce this boundary, not rely on developer judgment.

### Build Order Implication

Stallion integration is a prerequisite for the two-cadence release model. However, the rest of the pipeline (trunk-based dev, CI, PR reviews, quality process) can and should be built first. OTA adds speed; the other components add correctness. Correctness first, speed second.

---

## Component 6: Monitoring and Feedback

**Boundary:** Post-release signals that feed back into the development process.

### Subcomponents

| Subcomponent | Responsibility | Inputs | Outputs |
|---|---|---|---|
| **Crash reporting** | Detect and surface app crashes | Production crashes | Crash reports, trends |
| **Error tracking** | Track JS errors, ANRs, performance regressions | Production telemetry | Error reports, alerts |
| **OTA health monitoring** | Track OTA update adoption and stability | Stallion metrics | Rollout health dashboard |
| **User feedback** | App store reviews, support tickets | User reports | Prioritized bug reports |
| **Release metrics** | Track release health over time | All signals | Release confidence trends |

### Feedback Loop

```
Production monitoring detects issue
    |
    v
Severity assessment:
  P0 (app crash affecting >1% users) --> Hotfix protocol (immediate)
  P1 (feature broken, workaround exists) --> Next OTA push (if JS) or next release
  P2 (minor issue) --> Normal backlog
    |
    v
Fix goes through normal pipeline (feature branch -> PR -> main)
    |
    v
Ships via fastest appropriate path (OTA if JS-only, store if native)
```

### Key Metrics

| Metric | Target | Why |
|---|---|---|
| Crash-free rate | > 99.5% | Industry standard for healthy mobile app |
| ANR rate (Android) | < 0.5% | Google Play Console quality threshold |
| OTA update adoption | > 90% within 24h | Validates OTA delivery is working |
| Time from merge to production | < 48h for JS, < 1 week for native | Validates pipeline speed |
| Release rollback rate | < 5% of releases | Validates quality process |
| PR review turnaround | < 4 hours | Validates developer workflow speed |

### Build Order Implication

Monitoring should be established early, ideally before the new release process is fully in place. You need visibility into production health to have confidence that your new process is working. If crash reporting and error tracking are already in place (Firebase Crashlytics is typical for React Native), leverage what exists.

---

## Feature Flag Architecture (Cross-Cutting Concern)

Feature flags are not a component in the pipeline -- they are a cross-cutting concern that touches every component.

### Architecture

```
+-------------------+
| Flag Management   |  <-- Where flags are defined, toggled, targeted
| (Control Plane)   |
+-------------------+
        |
        v
+-------------------+
| Flag SDK          |  <-- How app code reads flag values
| (In-App Runtime)  |
+-------------------+
        |
        v
+-------------------+
| Flag Evaluation   |  <-- Server-side or client-side evaluation
| (Decision Engine) |
+-------------------+
```

### Current State Assessment

Firebase Remote Config is in use but described as "primitive." Firebase Remote Config is a configuration delivery system, not a full-featured feature flag system. Key limitations:

| Capability | Firebase Remote Config | Proper Feature Flag System |
|---|---|---|
| Boolean toggles | Yes | Yes |
| User targeting (% rollout) | Limited (conditions) | Yes (granular) |
| User targeting (attributes) | Limited | Yes (user ID, traits, cohorts) |
| Kill switch (instant disable) | Minutes (cache TTL) | Seconds-minutes |
| Flag lifecycle management | No | Yes (stale flag detection, cleanup) |
| Audit log | Basic | Comprehensive |
| Local development overrides | Manual | Built-in |
| Integration with CI/CD | Minimal | Webhooks, API |

### Options

**Option A: Extend Firebase Remote Config.** Continue using it, add conventions for naming, lifecycle, targeting. Lowest effort, limited ceiling.

**Option B: Adopt a dedicated feature flag platform.** LaunchDarkly, Unleash (self-hosted), Flagsmith, Statsig, or similar. Higher effort upfront, much higher capability ceiling.

**Option C: Build a thin abstraction layer.** Create an in-app `FeatureFlags` module that abstracts the provider. Start with Firebase Remote Config behind the abstraction. Migrate to a dedicated platform later without changing app code.

**Recommendation: Option C.** Build the abstraction now, keep Firebase Remote Config as the initial backend. This gets you:
- Consistent API in app code (`FeatureFlags.isEnabled('new-checkout')`)
- Local development overrides (developers can force flags without touching Firebase)
- Flag lifecycle tracking (when was this flag created, is it stale?)
- Migration path to a dedicated platform later when the need justifies the cost

**Confidence:** MEDIUM. The abstraction layer pattern is well-established. The specific recommendation of "start with Firebase, migrate later" depends on the team's flag volume and targeting needs, which I do not have data on.

### Build Order Implication

The feature flag abstraction layer is the FIRST thing to build. Everything else (trunk-based branching, OTA releases, risk-based testing) depends on the ability to safely merge incomplete or untested features to main.

---

## Native vs JS Boundary (Mobile-Specific Architecture)

This is the central architectural constraint that makes mobile different from web. It determines which release path a change takes.

### The Boundary

```
+--------------------------------------------------+
|                    JS Layer                        |
|  (React components, business logic, navigation,   |
|   styling, API calls, state management)            |
|                                                    |
|  --> CAN be OTA'd                                  |
|  --> Changes ship in hours                         |
+--------------------------------------------------+
|               Bridge / New Architecture            |
+--------------------------------------------------+
|                  Native Layer                      |
|  (Native modules, native UI components,            |
|   SDKs, permissions, app configuration,            |
|   build settings, native dependencies)             |
|                                                    |
|  --> CANNOT be OTA'd                               |
|  --> Changes require store release (days-weeks)    |
+--------------------------------------------------+
```

### Change Classification Rules

| Change Type | Layer | Release Path | Example |
|---|---|---|---|
| React component update | JS | OTA | Fix button styling |
| Business logic fix | JS | OTA | Correct price calculation |
| Navigation change | JS | OTA | Add new screen to tab navigator |
| API endpoint change | JS | OTA | Point to new API version |
| New native module | Native | Store | Add camera access |
| SDK version bump | Native | Store | Update analytics SDK |
| Permission addition | Native | Store | Add location permission |
| App icon/splash change | Native | Store | Rebrand launch screen |
| Minimum OS version change | Native | Store | Drop iOS 14 support |
| New npm package (JS-only) | JS | OTA | Add date formatting library |
| New npm package (with native) | Native | Store | Add maps library with native code |

### Enforcement

Do not rely on developers remembering this classification. Automate it:

1. **CI check on PR:** Scan diff for changes to `ios/`, `android/`, `Podfile`, `build.gradle`, and native-linked npm packages. Label the PR accordingly (`native-change` vs `js-only`).
2. **OTA build gate:** Before pushing an OTA bundle, verify that no native changes have been introduced since the target native version was released.
3. **PR template question:** "Does this change touch native code? Yes/No" as a human checkpoint alongside automation.

### Build Order Implication

The change classifier (automated native vs JS detection) should be part of CI setup. It does not need to be built from scratch -- a shell script that checks for changes in native directories is a reasonable starting point. Sophistication can be added later.

---

## Complete System Flow: Developer to User

Putting all components together for the two release paths.

### Store Release Flow (Complete)

```
1. Developer creates feature branch from main
2. Developer wraps incomplete work behind feature flag
3. Developer opens PR against main
4. CI runs PR checks (lint, types, unit tests, E2E smoke, build verify)
5. Reviewer approves (or requests changes)
6. Squash merge to main
7. Main CI runs full suite, builds internal distribution
8. QE picks up latest main build, does continuous exploratory testing
9. [On release day] Cut release/X.Y.Z from main
10. CI builds signed binaries for both platforms
11. QE runs risk-based targeted regression on release build (1-2 days)
12. Any blockers: fix on main, cherry-pick to release branch
13. Submit to app stores
14. Store review passes
15. Staged rollout: 5% -> 20% -> 50% -> 100%
16. Monitor crash rates, ANR, user feedback at each stage
17. Full rollout
18. Merge release branch back to main (if cherry-picks were made), tag
```

### OTA Release Flow (Complete)

```
1. Developer creates feature branch from main
2. Developer opens PR against main (JS-only change)
3. CI runs PR checks, confirms no native changes
4. Reviewer approves
5. Squash merge to main
6. Main CI runs full suite, confirms green
7. [When ready] Trigger OTA build for target native version
8. CI builds JS bundle, verifies compatibility with native shell
9. Push bundle to Stallion
10. Staged rollout: 5% -> 25% -> 100%
11. Monitor JS error rates, crash rates
12. Full rollout
13. Tag commit as OTA-deployed
```

### Hotfix Flow (Emergency)

```
1. P0 detected in production
2. Developer creates fix on main (fast-tracked PR review, 1 reviewer)
3. CI validates
4. Merge to main
5. Is it JS-only?
   YES --> OTA push immediately (skip regular cadence)
   NO  --> Cherry-pick to current release branch, expedited store submission
6. Monitor fix effectiveness
7. Post-mortem (what let this through? how to prevent?)
```

---

## Suggested Build Order

Based on dependency analysis across all components, here is the recommended order for establishing the pipeline.

### Phase 1: Foundations (Must Be First)

| Item | Why First | Enables |
|---|---|---|
| Feature flag abstraction layer | Everything depends on safe-to-merge-incomplete-work | Trunk-based branching |
| PR review process + templates | Quality gate at the entry point | Confidence in main branch |
| Basic CI pipeline (PR checks) | Automated enforcement of quality | Reliable main branch |

**Rationale:** Without flags, you cannot do trunk-based. Without PR review, main branch quality degrades. Without CI, review standards cannot be enforced automatically. These three are the foundation.

### Phase 2: Core Pipeline

| Item | Why Now | Depends On |
|---|---|---|
| Trunk-based branching adoption | Eliminates RC branch chaos | Phase 1 (flags, CI, PR review) |
| Main branch CI (full suite) | Validates trunk is always releasable | Phase 1 (basic CI) |
| Internal distribution on every merge | QE gets continuous builds | Main branch CI |
| Release branch protocol (read-only, cherry-pick only) | Clean store release path | Trunk-based branching |

**Rationale:** With the foundation in place, switch branching strategy. This is the biggest process change and the highest-impact one.

### Phase 3: Quality Reform

| Item | Why Now | Depends On |
|---|---|---|
| Risk-based testing methodology | Unblocks QE bottleneck | Trunk-based (gives QE continuous builds) |
| Change manifest / blast radius tooling | Enables risk-based testing | PR review process (good PR descriptions) |
| Release confidence scoring | Data-driven ship/no-ship | Risk-based testing, monitoring |
| Pairing guidelines | Builds quality upstream | PR review process (identifies what's complex) |

**Rationale:** Once trunk-based is working and QE has continuous builds, reform the QE process. This is the second-biggest bottleneck.

### Phase 4: OTA and Speed

| Item | Why Now | Depends On |
|---|---|---|
| Stallion integration | Enables JS-only fast path | Core pipeline working (Phase 2) |
| Native vs JS change classifier | Safe OTA decisions | CI pipeline (Phase 1-2) |
| Two-cadence release model | Full pipeline realized | Stallion + store release both working |
| OTA monitoring | Validate OTA releases | Monitoring baseline (should exist from Phase 2) |

**Rationale:** OTA adds speed to an already-correct pipeline. It should not be built into a pipeline that lacks quality gates, or you will ship bad OTA updates fast.

### Phase 5: Optimization

| Item | Why Last | Depends On |
|---|---|---|
| Advanced feature flag targeting | Not needed initially | Basic flag system proven in production |
| E2E test expansion | Incremental improvement | Risk-based testing identifies gaps |
| CI performance optimization | Nice to have once pipeline works | Pipeline in use, bottlenecks visible |
| Architecture decoupling guidelines | Reduce blast radius over time | Blast radius tooling shows coupling |

**Rationale:** Optimization only makes sense once the system is running and you can measure what to optimize.

---

## Anti-Patterns to Avoid

### Anti-Pattern: "OTA Everything"

**What:** Treating OTA as the primary release mechanism and letting store releases atrophy.

**Why bad:** Creates a fragile system where any native change is a crisis because the team has lost the muscle for store releases. Also, app store reviewers may reject apps that appear to be using OTA to circumvent review policies (both Apple and Google have policies about this).

**Instead:** Maintain a regular store release cadence. OTA supplements, does not replace.

### Anti-Pattern: "Flag Cemetery"

**What:** Feature flags created but never cleaned up. App accumulates hundreds of permanent flags.

**Why bad:** Each flag is a code branch. Hundreds of flags create combinatorial complexity that's impossible to test. Performance degrades. Code becomes unreadable.

**Instead:** Every flag has an expiration date. After a feature is fully rolled out and stable (2 release cycles), the flag is removed and the code path is made permanent. Track flag age in your flag management system. Alert on stale flags.

### Anti-Pattern: "Trunk-Based in Name Only"

**What:** Calling it trunk-based but feature branches still live for a week. Or merging to main but then cutting an RC branch that lives for weeks and accumulates changes.

**Why bad:** You get all the ceremony of trunk-based development (flags, small PRs) without the benefit (always-releasable main).

**Instead:** Enforce branch lifespan limits. If a branch is older than 2 days, it needs to be broken into smaller pieces. Release branches live max 3 days (cut Monday, submit Wednesday).

### Anti-Pattern: "QE as Gatekeeper"

**What:** QE team is the sole arbiter of release quality. No release ships without QE sign-off on a full regression pass.

**Why bad:** Creates a bottleneck, makes QE adversarial to development, and is false security (QE cannot catch everything).

**Instead:** Quality is everyone's job. Developers write tests. PR reviewers catch issues. CI enforces standards. QE provides risk-based verification and exploratory testing. Release confidence is a metric, not a person's opinion.

---

## Sources and Confidence

| Topic | Confidence | Basis |
|---|---|---|
| Trunk-based development patterns | HIGH | Well-established methodology, extensively documented (trunkbaseddevelopment.com, Accelerate book by Forsgren/Humble/Kim) |
| Feature flag architecture | HIGH | Industry-standard pattern, widely documented |
| CI/CD pipeline for React Native | MEDIUM | Based on common patterns (Fastlane, GitHub Actions/Bitrise); specific tooling depends on team's infrastructure |
| Risk-based testing | HIGH | Established QE methodology, documented in testing literature |
| Store release process (iOS/Android) | HIGH | Well-documented by Apple and Google |
| OTA architecture (general) | MEDIUM | Based on CodePush patterns and general OTA principles |
| Stallion specifically | LOW | Limited training data on Stallion; need to verify its specific API, rollback capabilities, staged rollout features, and bundle compatibility model |
| Release confidence scoring | MEDIUM | Based on DORA metrics and industry practices; specific formulas need tuning to this team |
| Firebase Remote Config limitations | MEDIUM | Based on training data through May 2025; current capabilities may differ |

### Gaps Requiring Further Research

1. **Stallion-specific capabilities:** Rollback support? Staged rollout? Bundle versioning scheme? Compatibility checking? This is LOW confidence and needs hands-on investigation.
2. **Current CI infrastructure:** What CI provider does the team use? What's already automated? This determines Phase 1 effort.
3. **Current test coverage:** What unit and E2E tests exist? This determines how much test infrastructure needs to be built vs leveraged.
4. **Firebase Remote Config current usage:** How many flags? What targeting rules? This determines migration effort for feature flag reform.
5. **Team's current Fastlane/build automation:** What's already scripted vs manual?
