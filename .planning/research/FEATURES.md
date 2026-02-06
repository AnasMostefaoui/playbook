# Feature Landscape: Mobile Team Operating Playbook

**Domain:** React Native mobile team release management, quality engineering, developer workflow
**Researched:** 2026-02-05
**Source basis:** Training knowledge (WebSearch/WebFetch unavailable). Confidence levels noted per item. Recommendations draw from established industry patterns (trunk-based development, DORA metrics, mobile release engineering at scale).

---

## Table Stakes

Features/practices the team must have or the operating model fails. Missing any of these means the playbook is incomplete and the current pain points will persist.

### Release Process

| # | Practice | Why Expected | Complexity | Mobile-Specific Notes | Confidence |
|---|----------|-------------|------------|----------------------|------------|
| TS-1 | **Trunk-based development (short-lived branches only)** | Eliminates long-lived RC branch chaos, merge conflicts, and "what's in which release" confusion. Single source of truth. | Medium | Same as web. The key mobile difference is that trunk must always be in a releasable state because app store submissions can't be rolled back easily. | HIGH |
| TS-2 | **Release branches cut from trunk (not from other RC branches)** | Prevents the fork-from-fork problem where rc-9.6.0 forks from rc-9.5.0 and inherits unvalidated changes. Every release branch starts from a known-good state. | Low | Critical for mobile: you must know exactly what native code is in a release because native changes require store review. | HIGH |
| TS-3 | **Feature flags for in-progress work** | Decouples deployment from release. Developers can merge to trunk without exposing incomplete features. Eliminates pre-assigning tickets to future RCs. | Medium-High | Mobile-critical: unlike web, you can't just revert a deployment. Feature flags are your rollback mechanism. Firebase Remote Config is a starting point but lacks targeting, local overrides, and proper lifecycle management. | HIGH |
| TS-4 | **Defined release cadence with clear ownership** | Predictable rhythm eliminates queue buildup. "Release captain" role rotates so everyone understands the process. Biweekly is achievable once the rest of the process is in place. | Low | Mobile addition: must account for app store review time (1-3 days iOS, hours-1 day Android). Build in buffer. Weekly submission cadence is aggressive but achievable for JS-only changes via OTA. | HIGH |
| TS-5 | **PR review process with quality gates** | Catch defects before merge, not during QE regression. The bug-breeds-bug cycle starts here: if low-quality code enters trunk, everything downstream suffers. | Medium | Same as web, but mobile PRs may touch native code which has a higher blast radius. Native-touching PRs need stricter review (platform-specific reviewer required). | HIGH |
| TS-6 | **Risk-based QE (not full regression restart)** | Current: QE restarts full regression on any bug fix = infinite loop. Required: assess blast radius of each change, test proportionally. Full regression only for release candidates, not for individual fixes. | Medium | Mobile-specific: risk assessment must consider whether change is JS-only (lower risk, OTA-revertible) vs native-touching (higher risk, store-only). This distinction should drive QE effort. | HIGH |
| TS-7 | **Automated CI pipeline (build, lint, unit tests on every PR)** | Without automation, PR review quality depends entirely on human diligence. CI catches the mechanical failures so reviewers can focus on logic and design. | Medium | Mobile CI is slower and more expensive than web. Build times for RN can be 10-30 min. Need caching strategies (Gradle cache, CocoaPods cache, Hermes bytecode cache). | HIGH |
| TS-8 | **Clear branching conventions documented and enforced** | Everyone must know: where to branch from, naming conventions, when to merge, who merges. Ambiguity causes the current fork-from-fork chaos. | Low | Convention must distinguish JS-only vs native-touching changes since they have different release paths (OTA vs store). | HIGH |
| TS-9 | **Release notes / changelog generation** | Team and stakeholders need to know what shipped. Developers need to know what's in the current release for debugging. | Low | Mobile addition: separate changelogs for "what shipped via store" vs "what shipped via OTA" once OTA is in place. | MEDIUM |

### Quality Engineering

| # | Practice | Why Expected | Complexity | Mobile-Specific Notes | Confidence |
|---|----------|-------------|------------|----------------------|------------|
| TS-10 | **Smoke test suite (automated, runs on every build)** | Fast feedback loop. Catches "did we break the app" in minutes, not days. Blocks broken builds from reaching QE. | Medium | Mobile smoke tests must verify app launch, critical navigation paths, and API connectivity. Detox or Appium for RN. Platform-specific (iOS sim + Android emulator). | HIGH |
| TS-11 | **Defined test levels (unit / integration / E2E / manual exploratory)** | QE must know what to test at each level. Without this, "full regression" is the only mode because there's no confidence in what's already covered. | Medium | Mobile test pyramid is inverted at many teams (too many E2E, not enough unit). Fix the pyramid first. Unit tests are fast and cheap. E2E on mobile is slow and flaky. | HIGH |
| TS-12 | **Bug triage with severity and blast radius assessment** | Not all bugs are equal. A crash affecting 100% of users on launch is different from a cosmetic issue on one screen. Triage drives "do we hold the release?" decisions. | Low | Mobile-specific: crashes have outsized impact because they affect app store ratings. Crash-free rate is the north star metric. Target 99.5%+ crash-free sessions. | HIGH |
| TS-13 | **Regression test suite scoped to release risk** | Replace "test everything every time" with "test what changed and what it could affect." Requires dependency mapping or at least domain knowledge of coupling. | High | In a tightly coupled codebase, this is hard initially. Start with coarse-grained scoping (which screens/flows were touched?) and refine as architecture improves. | HIGH |

### Developer Workflow

| # | Practice | Why Expected | Complexity | Mobile-Specific Notes | Confidence |
|---|----------|-------------|------------|----------------------|------------|
| TS-14 | **Small, focused PRs (< 400 lines changed)** | Large PRs don't get reviewed well. They hide bugs, create merge conflicts, and slow everyone down. This is foundational to quality. | Low (process) | Same as web. RN makes this easier than pure native since most work is JS/TS. | HIGH |
| TS-15 | **Branch naming and commit message conventions** | Enables automation (changelog generation, release notes, CI routing). Reduces cognitive load during standup. | Low | Convention should encode: feature/bugfix/hotfix + ticket ID + whether native code is touched. | MEDIUM |
| TS-16 | **Dev environment setup documentation** | New devs (and existing devs on new machines) must be able to build and run in < 1 hour. RN dev environment is notoriously fragile. | Medium | RN-specific: Xcode version, Android SDK version, Node version, Ruby version (for CocoaPods), JDK version. Recommend using `.tool-versions` (asdf) or Mise for version pinning. | HIGH |
| TS-17 | **Local development testing before PR** | Developers must test on at least one platform before creating a PR. Sounds obvious, but in a rush-to-merge culture it gets skipped. | Low (process) | Must test on both iOS and Android for any UI change. Native changes require platform-specific testing. | HIGH |

---

## Differentiators

Practices that separate high-performing mobile teams from average ones. Not strictly required for a functioning process, but dramatically improve velocity, confidence, and developer experience.

### Release Process (Advanced)

| # | Practice | Value Proposition | Complexity | Mobile-Specific Notes | Confidence |
|---|----------|-------------------|------------|----------------------|------------|
| D-1 | **OTA updates for JS-only changes (Stallion)** | Decouple JS changes from app store review cycle. Ship bug fixes in hours, not days/weeks. Dramatically reduces the cost of shipping. | High | This is THE mobile differentiator. Web teams deploy anytime; mobile teams are gated by app stores. OTA closes this gap for JS bundle changes. Stallion is the planned tool. Alternatives: CodePush (Microsoft, now less maintained), EAS Update (Expo). **Verify Stallion's current status and maturity.** | MEDIUM (Stallion-specific; HIGH for OTA concept) |
| D-2 | **Native vs JS change detection in CI** | Automatically classify PRs as "JS-only" or "native-touching." JS-only changes can go through OTA fast path. Native changes require store release path. Eliminates human classification errors. | Medium | Implementation: detect changes in `ios/`, `android/`, native module files, `Podfile`, `build.gradle`. Everything else is JS-only. Can be a simple CI script comparing changed file paths. | MEDIUM |
| D-3 | **Release train model (time-based, not scope-based)** | The train leaves on schedule regardless of what's on it. Features not ready get flagged off. Eliminates "just one more thing" scope creep that delays releases. | Low (process), Medium (requires feature flags) | Proven at scale (Spotify, Netflix mobile teams). Requires mature feature flags (TS-3) to work. Without flags, you can't exclude incomplete work from a time-based release. | HIGH |
| D-4 | **Canary / staged rollouts** | Release to 1% of users, then 5%, 10%, 50%, 100%. Catch production issues before full blast. | Medium | Both iOS (phased release) and Android (staged rollout) support this natively in their stores. OTA platforms also support percentage-based rollouts. Use both: store-level for native releases, OTA-level for JS updates. | HIGH |
| D-5 | **Automated release pipeline (build + sign + upload)** | One-command (or zero-command) release. Eliminates "only Bob knows how to release" and manual signing mistakes. | High | Fastlane is the standard for iOS/Android automation. EAS Build (Expo) is an alternative but may not fit non-Expo RN projects. Signing, provisioning profiles, and keystores are the hard parts. | HIGH |
| D-6 | **Hotfix fast path** | Defined process for emergency fixes that bypasses normal cadence. Fix merges to trunk, cherry-picked to release branch, expedited QE (targeted test only), shipped immediately. | Low (process) | Mobile hotfix has two paths: OTA hotfix (JS-only, minutes to deploy) and store hotfix (native, 1-3 days for review). Having both paths defined prevents panic-mode decision making. | HIGH |

### Quality Engineering (Advanced)

| # | Practice | Value Proposition | Complexity | Mobile-Specific Notes | Confidence |
|---|----------|-------------------|------------|----------------------|------------|
| D-7 | **Automated E2E test suite for critical paths** | Replace manual regression for the top 10-20 user flows. QE can then focus on exploratory testing and edge cases rather than repeating the same clicks every release. | High | Detox is the RN-standard for E2E testing. It runs on real simulators/emulators. Flakiness is the enemy — invest heavily in test stability. A flaky E2E suite is worse than no suite because it erodes trust. | HIGH |
| D-8 | **Crash monitoring with real-time alerts** | Know about production crashes within minutes, not when users complain. Crash-free rate is the single most important mobile quality metric. | Medium | Firebase Crashlytics (likely already available given Firebase usage), Sentry, or Bugsnag. Must be configured for both JS exceptions and native crashes. RN crash reporting requires both layers. | HIGH |
| D-9 | **Performance monitoring (startup time, screen transitions)** | Users notice when the app is slow even if it doesn't crash. Performance regression detection catches problems CI misses. | Medium-High | Mobile-specific: cold start time, warm start time, JS bundle load time, screen transition time. Firebase Performance Monitoring or custom instrumentation. Baseline metrics + regression alerts. | MEDIUM |
| D-10 | **QE embedded in development (shift-left)** | QE involved during design/development, not just at the end. QE writes test cases from acceptance criteria before development starts. Catches design-level issues early. | Low (process), High (culture) | This is the single biggest QE efficiency gain. Moving from "QE validates after development" to "QE shapes what gets built" eliminates entire categories of bugs. | HIGH |
| D-11 | **Visual regression testing** | Automated screenshot comparison catches unintended UI changes. Especially valuable in a component-heavy RN codebase where a shared component change ripples across screens. | Medium-High | Tools: Storybook + Chromatic (for component-level), Detox screenshots (for screen-level), or Applitools. Storybook for RN is maturing. Component-level visual testing is more stable than full-screen. | MEDIUM |
| D-12 | **Device/OS matrix testing** | Test on representative device/OS combinations rather than "whatever the developer has." Catches platform-specific rendering issues. | Medium | Define a device matrix: 2-3 iOS devices (oldest supported + newest + most popular), 2-3 Android devices (low-end + mid + high-end). Use cloud device farms (BrowserStack, AWS Device Farm) for CI. | MEDIUM |

### Developer Workflow (Advanced)

| # | Practice | Value Proposition | Complexity | Mobile-Specific Notes | Confidence |
|---|----------|-------------------|------------|----------------------|------------|
| D-13 | **Structured pairing practices** | Knowledge transfer, code quality, reduced bus factor. Especially valuable for a team with mixed seniority. Pairing on complex changes catches bugs the author is blind to. | Low (process) | EM has proven this works on web team. Mobile-specific pairing scenarios: native bridge work (pair RN dev with native expert), complex animations, platform-specific debugging. | HIGH |
| D-14 | **Architecture Decision Records (ADRs)** | Document why decisions were made. Prevents re-litigating settled decisions. Crucial during a transformation period where many decisions are being made rapidly. | Low | Not mobile-specific, but especially valuable when transitioning from one operating model to another. Every "why did we choose X over Y?" should be an ADR. | HIGH |
| D-15 | **Developer experience metrics (build time, PR cycle time, time-to-merge)** | What gets measured gets improved. If builds take 25 minutes, that's killing velocity but nobody notices because it's "just how it is." | Medium | Mobile-specific: track iOS build time and Android build time separately. RN builds are often the team's biggest time sink. Hermes precompilation, build caching, and incremental builds are levers. | MEDIUM |
| D-16 | **On-call / release captain rotation** | Shared ownership of release health. Everyone understands the release process. No single point of failure. | Low (process) | Release captain handles: cutting the release branch, monitoring CI, coordinating QE, managing store submission, monitoring post-release metrics. Rotate weekly or per-release. | HIGH |
| D-17 | **Runbook for common operational tasks** | How to: cut a release, submit to stores, trigger OTA, rollback OTA, handle a P0 crash, etc. Reduces dependency on tribal knowledge. | Medium | Mobile runbooks are more complex than web because of store submission steps, signing/provisioning, OTA deployment, and platform-specific debugging. | HIGH |
| D-18 | **Feature flag lifecycle management** | Flags have an owner, a planned removal date, and are cleaned up after full rollout. Prevents flag debt (hundreds of stale flags in the codebase). | Medium | Flag debt in mobile is worse than web because stale flags increase bundle size and create dead code paths that are hard to reason about. Monthly flag cleanup cadence. | MEDIUM |

---

## Anti-Features / Anti-Patterns

Practices to deliberately NOT do. These are common in struggling mobile teams and directly cause the pain points described in the project context. Including them would be harmful.

### Release Process Anti-Patterns

| # | Anti-Pattern | Why Avoid | What to Do Instead |
|---|-------------|-----------|-------------------|
| AF-1 | **Long-lived release candidate branches** | This IS the current pain. Parallel RC branches cause merge conflicts, confusion about what's in which release, fork-from-fork inheritance of bugs, and "standup detective work." Every week an RC branch lives, it diverges further from trunk. | Short-lived release branches cut from trunk. Branch lives max 1-2 days for final QE smoke test before store submission. All development happens on trunk behind feature flags. |
| AF-2 | **Pre-assigning work to future release branches** | Creates artificial dependencies and queuing. "This fix goes in 9.7.0" when the fix is ready now means it sits idle while 9.5.0 and 9.6.0 are still being validated. | Merge to trunk when ready. The next release train picks up whatever is on trunk. No pre-assignment. Feature flags control what's active, not which branch the code is on. |
| AF-3 | **Scope-based releases ("ship when everything is done")** | Leads to ever-expanding scope, delayed releases, and the "just one more thing" problem. The biweekly target slips to monthly, then longer. | Time-based release train. The train leaves on schedule. What's ready ships. What's not ready stays flagged off until next train. |
| AF-4 | **Manual release process (no automation)** | Single point of failure, error-prone, slow. "Only one person knows how to release" is a bus factor problem and a bottleneck. | Fastlane + CI automation. Any developer should be able to trigger a release by pushing a tag or clicking a button. |
| AF-5 | **Treating all changes as equal risk** | A typo fix and a core navigation rewrite should not go through the same release process. Treating everything as high-risk slows down safe changes. Treating everything as low-risk lets dangerous changes slip through. | Risk classification: JS-only/cosmetic (low risk, OTA-eligible, minimal QE), logic changes (medium risk, targeted QE), native/architectural changes (high risk, full QE cycle, store release only). |

### Quality Engineering Anti-Patterns

| # | Anti-Pattern | Why Avoid | What to Do Instead |
|---|-------------|-----------|-------------------|
| AF-6 | **Full regression restart on every bug fix** | This IS the current QE bottleneck. If QE restarts 5-day regression every time a bug is fixed, the regression never completes. It's Sisyphean. | Risk-based incremental testing. Bug fix lands? QE tests the fix + immediate blast radius. Does not restart the full cycle. Full regression runs once per release candidate, not per fix. |
| AF-7 | **QE as the only quality gate (no PR-level review)** | Bugs found in QE regression are 10-50x more expensive to fix than bugs caught in PR review. The "throw it over the wall to QE" model means QE is always overwhelmed and quality is always low. | Quality is everyone's job. PR review catches logic errors. CI catches mechanical failures. QE does targeted regression and exploratory testing. Each layer catches what the previous missed. |
| AF-8 | **Testing in production without monitoring** | "We'll see if users complain" is not a QE strategy. But equally, testing everything pre-production is impossible. You need both. | Staged rollout + crash monitoring + error rate alerting. Ship to small percentage, watch metrics, expand or rollback. Production is a test environment, but an instrumented one. |
| AF-9 | **QE regression suite that tests implementation details** | Tests that verify "button is 16px from the left edge" break on every design change and provide no confidence about user-facing behavior. | Test user outcomes: "user can complete checkout," "user can search and find a product." Implementation-agnostic tests survive refactoring. |
| AF-10 | **No test automation, 100% manual regression** | Manual regression for a growing app is a losing game. As features grow, regression time grows linearly (or worse). Eventually QE becomes the permanent bottleneck. | Automate the top 20 critical user flows. Manual exploratory testing for new features and edge cases. Automation handles repetition; humans handle creativity. |

### Developer Workflow Anti-Patterns

| # | Anti-Pattern | Why Avoid | What to Do Instead |
|---|-------------|-----------|-------------------|
| AF-11 | **Large, multi-concern PRs** | A PR that fixes a bug, refactors a module, and adds a feature cannot be reviewed effectively. Reviewers skim it, approve it, and bugs enter trunk. | One concern per PR. If you discover a refactoring need while fixing a bug, make it a separate PR. Stack PRs if needed. |
| AF-12 | **Rubber-stamp PR reviews** | "LGTM" with no meaningful review creates false confidence. The team thinks quality is being checked, but it's not. | PR review checklist: correctness, edge cases, error handling, test coverage, performance implications. Minimum meaningful review time enforced by culture, not tooling. |
| AF-13 | **Standup as status theater** | Going around the room saying "I worked on ticket X-1234 yesterday, will continue today" provides no value and wastes time. | Standup focuses on: blockers, risks, and coordination needs. "I need a review on PR #456" and "This change might affect the checkout flow, QE heads up" are useful. Status is visible in the board. |
| AF-14 | **Fixing bugs by adding workarounds** | In a tightly coupled codebase, the temptation is to work around the root cause rather than fix it. This is how "fixing 20 bugs produces 15 more." Each workaround adds coupling and makes the next bug more likely. | Root cause analysis for every non-trivial bug. "Why did this bug exist?" not just "What line do I change?" If the answer is "coupling between X and Y," the fix should address the coupling, not paper over the symptom. |
| AF-15 | **Hero culture / knowledge silos** | "Only Alice knows the native bridge code" or "Only Bob can release" means the team is fragile. One person's vacation blocks the entire team. | Pairing rotation ensures at least 2 people understand every critical area. Runbooks document operational knowledge. Release captain rotation shares release skills. |

---

## Feature Dependencies

Understanding the dependency order is critical for phased adoption. You cannot adopt D-1 (OTA) without first having TS-3 (feature flags) and TS-8 (branching conventions).

```
LAYER 1 — Foundation (must come first)
  TS-1  Trunk-based development
  TS-2  Release branches from trunk
  TS-8  Branching conventions
  TS-14 Small PRs
  TS-5  PR review process
    |
    v
LAYER 2 — Quality Infrastructure
  TS-7  Automated CI pipeline
  TS-10 Smoke test suite
  TS-11 Defined test levels
  TS-3  Feature flags ---------> D-18 Flag lifecycle management
    |
    v
LAYER 3 — Release Maturity
  TS-4  Release cadence + ownership
  TS-6  Risk-based QE ------------> D-7  Automated E2E suite
  TS-12 Bug triage
  D-16  Release captain rotation
  D-6   Hotfix fast path
    |
    v
LAYER 4 — Acceleration
  D-1   OTA updates (Stallion) --> D-2  Native vs JS detection in CI
  D-3   Release train model
  D-4   Canary / staged rollouts
  D-5   Automated release pipeline (Fastlane)
    |
    v
LAYER 5 — Optimization
  D-8   Crash monitoring
  D-9   Performance monitoring
  D-10  QE shift-left
  D-11  Visual regression testing
  D-12  Device matrix testing
  D-13  Pairing practices (can start earlier, but matures here)
  D-15  Developer experience metrics
```

**Key dependency chains:**

1. **Trunk-based (TS-1) -> Feature flags (TS-3) -> OTA (D-1) -> Release train (D-3)**
   This is the critical path. You cannot do trunk-based without feature flags (incomplete work would ship). You cannot do OTA effectively without trunk-based (which branch do you OTA from?). You cannot do release trains without OTA (you need the ability to quickly ship what's ready and hold back what's not).

2. **PR review (TS-5) -> CI automation (TS-7) -> Smoke tests (TS-10) -> E2E automation (D-7)**
   Quality gates build on each other. PR review is process (can start immediately). CI automates the mechanical checks. Smoke tests give fast confidence. E2E automation replaces manual regression for critical paths.

3. **Risk-based QE (TS-6) -> Native/JS detection (D-2) -> Hotfix fast path (D-6)**
   Risk classification starts as a human judgment call, then gets automated (CI detects native vs JS), then drives different release paths (OTA hotfix vs store hotfix).

---

## MVP Recommendation

For the immediate transformation (first 2-4 weeks), prioritize these table stakes:

**Must ship first (blocks everything else):**
1. **TS-1: Trunk-based development** + **TS-2: Release branches from trunk** + **TS-8: Branching conventions** -- This is the single biggest unlock. Kill the parallel RC branches.
2. **TS-5: PR review process** -- Start catching bugs before they enter trunk.
3. **TS-14: Small PRs** -- Enable effective PR review (large PRs can't be reviewed well).

**Ship immediately after (weeks 3-6):**
4. **TS-3: Feature flags** -- Required for trunk-based to work with in-progress features. Can start with enhanced Firebase Remote Config while evaluating a proper solution.
5. **TS-6: Risk-based QE** -- Unblock the QE bottleneck. Define risk levels for changes.
6. **TS-7: CI pipeline** -- If not already in place, get lint + unit tests + build running on every PR.
7. **TS-4: Release cadence** -- Establish the biweekly heartbeat.

**Defer to post-MVP (months 2-3):**
- **D-1: OTA / Stallion** -- High value but high complexity. Get the basics right first.
- **D-5: Automated release pipeline** -- Manual release with a runbook is fine initially.
- **D-7: Automated E2E suite** -- Takes time to build and stabilize. Manual QE with risk-based scoping is sufficient initially.
- **D-11: Visual regression** -- Nice to have, but not a bottleneck right now.
- **D-12: Device matrix** -- Developer devices + one CI run is sufficient initially.

**Defer to maturity phase (months 3-6):**
- **D-9: Performance monitoring** -- Important but not urgent relative to release process.
- **D-15: DX metrics** -- Measure once the process stabilizes so you have a baseline to improve from.
- **D-18: Flag lifecycle management** -- Only needed once you have enough flags to need lifecycle management.

---

## Mobile-Specific Considerations (vs Web)

These are the key differences that make a mobile operating playbook different from a web one. The EM's web team experience is directly applicable, but these areas need adaptation.

| Concern | Web Reality | Mobile Reality | Playbook Implication |
|---------|-------------|---------------|---------------------|
| **Deployment speed** | Deploy in minutes, rollback in seconds | Store review: 1-3 days iOS, hours Android. Native rollback = new submission. | OTA for JS changes is critical. Feature flags are your rollback for native. Budget store review time into cadence. |
| **Rollback** | Instant. Revert commit, redeploy. | OTA: rollback is a new OTA push (minutes). Store: rollback is a new submission (days). | Make rollback plans explicit for every release. "If this breaks, here's what we do." |
| **Build time** | Seconds to low minutes | 10-30 minutes for full iOS/Android build | Invest in build caching, incremental builds, Hermes precompilation. Dev iteration must stay fast (Metro bundler is fast, but CI builds are not). |
| **Testing environment** | Browser. Consistent, fast, well-tooled. | iOS simulator + Android emulator. Slower, flakier, platform-specific issues. | Accept that mobile E2E will be slower and flakier. Invest in test stability. Don't let flaky tests erode trust. |
| **Crash impact** | User refreshes. No lasting harm. | Crash affects app store rating. Repeated crashes get the app flagged. Users uninstall. | Crash-free rate is the north star. 99.5%+ is the target. Crash monitoring is not optional. |
| **Update adoption** | Instant (user gets new code on next page load) | Store updates: users update over days/weeks. OTA: faster but still async. | You will always have multiple versions in the wild. APIs must be backward compatible. Feature flags must account for old app versions. |
| **Code signing** | HTTPS certificate (automated, free) | Apple provisioning profiles, Android keystores. Expire, are tied to developer accounts, easy to misconfigure. | Automate signing with Fastlane. Document signing setup. Have backup access to signing credentials. |
| **Binary size** | Not a concern (CDN + caching) | App size affects download rates. Each MB matters on slow connections. | Monitor bundle size. Feature flags that leave dead code increase binary size. Flag cleanup matters for mobile. |

---

## Confidence Assessment

| Area | Confidence | Rationale |
|------|------------|-----------|
| Table stakes practices (TS-1 through TS-17) | HIGH | These are well-established industry patterns (trunk-based dev, CI/CD, PR review, risk-based testing). Validated by DORA research and widely adopted at companies like Google, Spotify, Shopify mobile. |
| Anti-patterns (AF-1 through AF-15) | HIGH | These are the documented pain points from PROJECT.md plus universally recognized anti-patterns in software delivery. |
| Feature flag tooling specifics | MEDIUM | Recommend validating Stallion's current maturity, pricing, and API before committing. The concept is HIGH confidence; the specific tool choice needs verification. |
| Detox for E2E testing | MEDIUM | Detox is the RN community standard as of training data. Verify current status, especially compatibility with the team's RN version. Maestro is an emerging alternative worth evaluating. |
| OTA platform comparison (Stallion vs alternatives) | LOW | Team has already decided on Stallion per PROJECT.md. Alternatives mentioned (CodePush, EAS Update) for context. Verify Stallion's production readiness independently. |
| Build time and CI optimization specifics | MEDIUM | Strategies mentioned (Gradle cache, CocoaPods cache, Hermes) are well-known but specific time savings depend on the team's setup. Profile before optimizing. |

---

## Gaps to Address in Later Research Phases

1. **Stallion OTA maturity assessment** -- Need to verify: production stability, rollback capabilities, percentage-based rollout support, monitoring/analytics, RN version compatibility, self-hosted vs cloud options.
2. **Feature flag platform evaluation** -- Firebase Remote Config limitations vs. a proper feature flag platform (LaunchDarkly, Flagsmith, Unleash, or custom). Need cost/benefit analysis for team size.
3. **Existing E2E automation assessment** -- PROJECT.md mentions "some E2E test automation exists." Need to audit what's there, what framework it uses, coverage level, and flakiness rate before deciding what to build on vs replace.
4. **Current CI setup audit** -- What CI system? What runs today? Build times? This drives the automation roadmap.
5. **Architecture coupling assessment** -- The "tightly coupled codebase" claim needs specifics. Which modules are coupled? What's the dependency graph? This drives both the QE risk model and the architecture improvement roadmap.
6. **QE team capacity model** -- Mixed embedded + shared QE. How many QEs? What's their current allocation? Risk-based QE frees capacity, but how much capacity exists today?

---

## Sources

- Training knowledge based on: DORA State of DevOps reports, trunk-based development literature (Paul Hammant), mobile release engineering practices at scale (public engineering blogs from Spotify, Shopify, Meta, Google), React Native community patterns
- **All findings should be cross-referenced with current documentation when WebSearch/WebFetch become available**
- PROJECT.md for current state and team context
- No live verification was possible for this research session (WebSearch and WebFetch were unavailable)
