# Technology Stack: Mobile Release Process & Quality Engineering

**Project:** Mobile Team Operating Playbook
**Researched:** 2026-02-05
**Overall Confidence:** MEDIUM (training data only -- WebSearch/WebFetch/Context7 unavailable during this research session; all version numbers and tool claims should be validated before adoption)

---

## Confidence Disclaimer

All recommendations below are based on training data with a cutoff of approximately May 2025. No live verification against official documentation, Context7, or current package registries was possible. Confidence levels are assigned conservatively. **Before adopting any tool, verify the current version and feature set against official docs.**

---

## Recommended Stack

The stack is organized by the six pillars of a healthy mobile release pipeline: CI/CD, OTA Updates, Feature Flags, Test Automation, Code Quality, and Release Orchestration.

---

### 1. CI/CD Pipeline

| Technology | Version (verify) | Purpose | Why | Confidence |
|------------|-------------------|---------|-----|------------|
| **Fastlane** | ~2.222+ | Build automation, signing, store submission | De facto standard for mobile CI/CD. Handles code signing (match), build (gym), screenshots (snapshot), and store deployment (deliver/supply). Massive plugin ecosystem. Nothing else comes close for iOS/Android automation in one tool. | HIGH |
| **GitHub Actions** | N/A (hosted) | CI orchestration | If already on GitHub (likely given the repo structure). Native matrix builds for iOS/Android. Self-hosted runners available for macOS builds. Lower operational overhead than Jenkins. | MEDIUM |
| **Bitrise** (alternative) | N/A (hosted) | CI orchestration (mobile-first) | Purpose-built for mobile CI/CD. Better out-of-box caching for Xcode/Gradle. Consider if GitHub Actions macOS runners are too slow or expensive. | MEDIUM |

**Recommendation:** Use **Fastlane + GitHub Actions**. Fastlane handles the mobile-specific automation (signing, building, deploying). GitHub Actions handles the CI orchestration (triggering, parallelism, caching). This is the most common pairing in the React Native ecosystem and has the best community support.

**What NOT to use:**
- **Jenkins** -- High operational overhead for a 6-10 dev team. You'd spend more time maintaining Jenkins than it saves. Only justified if you already have a dedicated DevOps team managing it.
- **Expo EAS Build** (alone) -- Only if you're on Expo managed workflow. For a bare React Native project with native modules, EAS is limited. However, if the team uses Expo, EAS Build + EAS Submit is worth evaluating.
- **CircleCI** -- Viable but GitHub Actions has largely overtaken it for GitHub-hosted projects. One less vendor.
- **App Center** -- Microsoft deprecated App Center (shutdown announced for March 2025). Do NOT adopt it for anything new.

#### Fastlane Configuration Shape

```ruby
# Fastfile (simplified structure)
platform :ios do
  lane :beta do
    increment_build_number
    match(type: "appstore")
    gym(scheme: "MyApp")
    pilot(skip_waiting_for_build_processing: true)
  end

  lane :release do
    match(type: "appstore")
    gym(scheme: "MyApp")
    deliver(submit_for_review: true)
  end
end

platform :android do
  lane :beta do
    gradle(task: "bundleRelease")
    supply(track: "internal")
  end

  lane :release do
    gradle(task: "bundleRelease")
    supply(track: "production", rollout: "0.1") # 10% staged rollout
  end
end
```

---

### 2. OTA Updates

| Technology | Version (verify) | Purpose | Why | Confidence |
|------------|-------------------|---------|-----|------------|
| **Stallion** | Verify current | JS bundle OTA delivery | Team already planning to adopt. Open-source CodePush alternative that emerged after Microsoft deprecated App Center/CodePush. Self-hostable. | LOW |
| **EAS Update** (Expo) | N/A (hosted) | JS bundle OTA delivery (Expo) | If using Expo: this is the official, supported OTA path. Rollback support, channel-based targeting. | MEDIUM |
| **CodePush (legacy)** | N/A (deprecated) | -- | Microsoft shut down App Center. Do NOT use. | HIGH (do not use) |

**Recommendation:** The team has already chosen **Stallion**. This is a reasonable choice if the app is bare React Native (not Expo managed). However, I have LOW confidence in Stallion's maturity and ecosystem support because:

1. It's a newer entrant filling the CodePush vacuum
2. I could not verify its current version, stability track record, or community size during this research
3. The CodePush-to-Stallion migration path may have undocumented gotchas

**Critical validation needed before committing to Stallion:**
- [ ] Is Stallion actively maintained? (Check GitHub: last commit date, open issues, release cadence)
- [ ] Does it support staged rollouts (canary -> percentage -> full)?
- [ ] Does it support rollback?
- [ ] Does it handle native binary version pinning (i.e., OTA bundle X only works with native binary Y)?
- [ ] What's the bundle size/performance overhead?
- [ ] Does it comply with Apple's App Store guidelines for OTA updates (JS-only, no native code changes)?

**Alternatives to evaluate if Stallion falls short:**
- **hot-updater** -- Another open-source CodePush replacement. Verify maturity.
- **EAS Update** -- If team is willing to adopt Expo (even partially via expo-updates in bare workflow)
- **Custom solution** -- S3/CloudFront + expo-updates library. More control, more work.

**What OTA can and cannot do (critical for the team to understand):**
| Can OTA | Cannot OTA |
|---------|------------|
| JavaScript bundle changes | Native module additions/changes |
| Asset updates (images, fonts) | Linking new native libraries |
| JS-side configuration | Info.plist / AndroidManifest changes |
| Bug fixes in JS layer | Changes requiring new native binary |

This distinction is **foundational** to the branching strategy. It determines which changes can skip the store release pipeline.

---

### 3. Feature Flags

| Technology | Version (verify) | Purpose | Why | Confidence |
|------------|-------------------|---------|-----|------------|
| **LaunchDarkly** | React Native SDK | Full-featured feature flag platform | Industry standard. Real-time flag updates, targeting rules, percentage rollouts, A/B testing, audit trail. React Native SDK available. | HIGH |
| **Unleash** (open-source) | Verify current | Self-hosted feature flags | Open-source alternative to LaunchDarkly. React Native client available. Self-hostable (cost control). Feature-complete for most use cases. | MEDIUM |
| **Statsig** | Verify current | Feature flags + experimentation | Combines feature flags with analytics/experimentation. Growing fast. Free tier is generous. | MEDIUM |
| **Firebase Remote Config** | Already in use | Primitive key-value flags | Already in the stack. Adequate for simple on/off flags. Inadequate for: targeting rules, percentage rollouts, flag dependencies, audit trails, kill switches with instant propagation. | HIGH |

**Recommendation:** **Keep Firebase Remote Config short-term; migrate to LaunchDarkly or Unleash medium-term.**

Rationale:
1. Firebase Remote Config is already deployed and working for simple flags. Ripping it out Day 1 adds risk for zero immediate value.
2. The team's immediate pain is the release process, not feature flags. Fix the pipeline first.
3. When the team is ready (Phase 2-3 of the playbook), migrate to a proper platform:
   - **LaunchDarkly** if budget allows (~$10/seat/mo at startup tier). Best-in-class DX, instant propagation, targeting, audit.
   - **Unleash** if self-hosting is preferred or budget is constrained. 80% of LaunchDarkly's features at 0% of the cost (self-hosted).
   - **Statsig** if experimentation/A/B testing is a priority alongside flags.

**What NOT to use:**
- **Custom-built flag system** -- Tempting but a maintenance black hole. You'll reinvent targeting, caching, propagation, and audit. Not worth it for a 6-10 person team.
- **Firebase Remote Config as the "final" solution** -- It lacks: real-time propagation (polling-based with cache), user targeting beyond basic audiences, percentage rollouts, flag dependencies, proper audit trail, and kill-switch speed.
- **Flagsmith** -- Viable but smaller community than Unleash. Less ecosystem support.

#### Feature Flag Integration Pattern

```typescript
// Wrapper abstraction (critical: never couple app code directly to flag provider)
interface FeatureFlagProvider {
  isEnabled(flagKey: string, context?: UserContext): boolean;
  getVariant(flagKey: string, context?: UserContext): string | null;
}

// Start with Firebase, swap implementation later without touching feature code
class FirebaseFeatureFlags implements FeatureFlagProvider { ... }
class LaunchDarklyFeatureFlags implements FeatureFlagProvider { ... }
```

This abstraction is **essential**. It lets you migrate flag providers without touching feature code. Build this wrapper from Day 1, even while still using Firebase.

---

### 4. Test Automation

| Technology | Version (verify) | Purpose | Why | Confidence |
|------------|-------------------|---------|-----|------------|
| **Maestro** | Verify (1.36+?) | E2E UI testing | YAML-based, no flake-prone XPath selectors. Built for mobile-first. Extremely fast test authoring (10x faster than Detox/Appium). Handles animations, network delays gracefully. Growing fast in the RN community. | HIGH |
| **Detox** | Verify (20.x+?) | E2E UI testing (alternative) | Wix's gray-box testing framework. Deep React Native integration. Synchronizes with RN bridge (waits for idle). More mature than Maestro but harder to write/maintain tests. More flaky in CI. | HIGH |
| **Jest** | 29.x+ | Unit/integration testing | Already the standard for React Native. Component testing, service testing, snapshot testing. Non-negotiable. | HIGH |
| **React Native Testing Library** | 12.x+ (verify) | Component testing | Encourages testing behavior over implementation. Works with Jest. The correct way to test RN components. | HIGH |
| **Appium** | 2.x | E2E (legacy) | Only if you need cross-platform (iOS + Android + Web) in one framework. Much higher maintenance burden than Maestro or Detox. | MEDIUM |

**Recommendation:** Use a **three-tier testing strategy:**

1. **Unit/Component: Jest + React Native Testing Library** (HIGH confidence)
   - Fast feedback loop (seconds)
   - Test business logic, hooks, components
   - Run on every PR (CI gate)
   - Target: 80%+ coverage on business logic, NOT on UI components

2. **E2E: Maestro** (MEDIUM confidence -- verify current state)
   - YAML-based test definitions (low authoring friction)
   - Critical user journeys only (login, core flows, payment, etc.)
   - Run on every merge to main (not on every PR -- too slow)
   - Target: 10-15 critical path tests, not comprehensive regression

3. **Visual Regression: Consider later** (not a Day 1 priority)
   - Tools like Storybook + Chromatic for component visual regression
   - Only after component library is stabilized

**Why Maestro over Detox:**
- Test authoring is dramatically faster (YAML vs JavaScript)
- Less flaky in CI environments
- Better handling of animations and async operations
- Easier for QE engineers who aren't deep JavaScript developers
- Growing community momentum

**Why NOT Detox:**
- Detox is a solid tool, but its JavaScript-based test authoring creates a higher barrier for QE
- More flaky in CI (timing issues with RN bridge synchronization)
- If the team already has Detox investment, keep it -- but if starting fresh, Maestro is the better bet

**What NOT to use:**
- **Appium** for a pure RN app -- Too much ceremony, too much flake. Appium is for cross-platform (native + web) test suites, not for a single RN app.
- **Cypress** -- Web-only. Does not work for React Native.
- **Full regression E2E suites** -- This is an anti-pattern. E2E tests should cover critical paths. Use unit/component tests for breadth. The current 1-week QE regression is partially caused by trying to do everything at the E2E level.

#### Maestro Test Shape

```yaml
# critical-path/login.yaml
appId: com.myapp
---
- launchApp
- tapOn: "Email"
- inputText: "test@example.com"
- tapOn: "Password"
- inputText: "securePassword123"
- tapOn: "Sign In"
- assertVisible: "Welcome"
```

---

### 5. Code Quality & Static Analysis

| Technology | Version (verify) | Purpose | Why | Confidence |
|------------|-------------------|---------|-----|------------|
| **ESLint** | 9.x (flat config) | Linting | Non-negotiable. Use the new flat config format (eslint.config.js). React Native community config available. | HIGH |
| **TypeScript** | 5.x+ | Type safety | Non-negotiable for any team > 3 devs. Catches entire categories of bugs at compile time. The tightly-coupled codebase problem gets worse without types. | HIGH |
| **Prettier** | 3.x+ | Code formatting | Eliminates formatting debates in PRs. Autoformat on save + CI check. | HIGH |
| **Husky + lint-staged** | Husky 9.x, lint-staged 15.x (verify) | Git hooks | Pre-commit: lint + format staged files. Pre-push: type check. Catches quality issues before they hit CI. | HIGH |
| **SonarQube/SonarCloud** | N/A (hosted) | Code quality metrics | Tracks technical debt, code smells, coverage trends over time. Quality gate in CI. | MEDIUM |
| **danger.js** | 12.x (verify) | PR automation | Automated PR checks: "Did you add tests?", "This PR is too large", "Missing changelog entry". Reduces reviewer cognitive load. | MEDIUM |

**Recommendation:** Layer these progressively:

**Day 1 (non-negotiable):**
- ESLint + Prettier + TypeScript strict mode
- Husky + lint-staged for pre-commit hooks
- Jest with minimum coverage thresholds in CI

**Week 2-4:**
- danger.js for PR automation rules
- SonarCloud for technical debt tracking (if budget allows; free for open source)

**What NOT to use:**
- **TSLint** -- Deprecated years ago. Use ESLint with TypeScript parser.
- **Flow** -- React Native historically used Flow, but TypeScript has won decisively. If the codebase is still on Flow, plan a migration.
- **Manual code review checklists** -- Automate everything that can be automated. Humans should review logic and architecture, not formatting and import order.

---

### 6. Release Orchestration & Monitoring

| Technology | Version (verify) | Purpose | Why | Confidence |
|------------|-------------------|---------|-----|------------|
| **Fastlane** (again) | See above | Release lane automation | Fastlane isn't just CI -- it's release orchestration. Version bumping, changelog generation, store submission, staged rollouts. | HIGH |
| **Sentry** | React Native SDK | Error monitoring + release tracking | Correlates errors to releases. Source map support for RN. Release health metrics (crash-free rate, sessions). This IS your release confidence metric. | HIGH |
| **Firebase Crashlytics** | Already likely in stack | Crash reporting | If already using Firebase. Sentry is more powerful for React Native, but Crashlytics is adequate if already deployed. | HIGH |
| **Semantic Release / Release It** | Verify current | Automated versioning | Automates version bumping based on commit conventions. Generates changelogs. Integrates with Fastlane. | MEDIUM |
| **Conventional Commits** | N/A (convention) | Commit message format | Enables automated changelog generation and version bumping. Enforced via commitlint + Husky. | HIGH |

**Recommendation:**

- **Sentry for release health** (HIGH confidence) -- This replaces "QE says it feels ready" with "crash-free rate is 99.8%, no new error clusters, ANR rate below threshold." Sentry's release health dashboard is the single most impactful tool for release confidence.
- **Conventional Commits + commitlint** for structured commit messages
- **Fastlane lanes** for release automation (one command to cut a release)
- **Staged rollouts** via app stores (1% -> 10% -> 50% -> 100%) monitored via Sentry

---

## Full Stack Summary (One View)

| Layer | Tool | Purpose | Priority |
|-------|------|---------|----------|
| **CI/CD** | GitHub Actions + Fastlane | Build, test, deploy automation | Phase 1 |
| **OTA** | Stallion (validate first) | JS-only hotfixes without store | Phase 2 |
| **Feature Flags** | Firebase Remote Config (now) -> LaunchDarkly/Unleash (later) | Decouple deploy from release | Phase 1 (wrapper) / Phase 3 (migrate) |
| **Unit Tests** | Jest + RN Testing Library | Fast feedback, business logic coverage | Phase 1 |
| **E2E Tests** | Maestro | Critical path validation | Phase 2 |
| **Linting** | ESLint + Prettier + TypeScript | Code quality baseline | Phase 1 |
| **Git Hooks** | Husky + lint-staged | Pre-commit quality gates | Phase 1 |
| **PR Automation** | danger.js | Automated PR review rules | Phase 1-2 |
| **Error Monitoring** | Sentry | Release health, crash-free rate | Phase 1 |
| **Release Automation** | Fastlane lanes + Conventional Commits | One-command releases, auto changelogs | Phase 2 |

---

## Alternatives Considered (Full Matrix)

| Category | Recommended | Alternative | Why Not Alternative |
|----------|-------------|-------------|---------------------|
| CI | GitHub Actions | Bitrise | Extra vendor; GHA sufficient if already on GitHub |
| CI | GitHub Actions | CircleCI | Extra vendor; GHA ecosystem larger |
| CI | GitHub Actions | Jenkins | Operational overhead too high for team size |
| OTA | Stallion | EAS Update | Requires Expo adoption; team is bare RN |
| OTA | Stallion | Custom (S3 + expo-updates) | Build vs. buy; team should focus on process not infra |
| Flags | Firebase (now) -> LD/Unleash | Flagsmith | Smaller community, fewer integrations |
| Flags | Firebase (now) -> LD/Unleash | Custom built | Maintenance black hole |
| E2E | Maestro | Detox | Higher authoring friction, more CI flakiness |
| E2E | Maestro | Appium | Too much ceremony for single RN app |
| Monitoring | Sentry | Crashlytics | Less powerful release health, weaker source maps |
| Monitoring | Sentry | Datadog Mobile | More expensive, more complex than needed |

---

## Installation Sketch

```bash
# Quality tooling (Day 1)
npm install -D eslint prettier typescript @typescript-eslint/parser @typescript-eslint/eslint-plugin
npm install -D husky lint-staged
npm install -D jest @testing-library/react-native

# Commit conventions
npm install -D @commitlint/cli @commitlint/config-conventional

# PR automation
npm install -D danger

# Monitoring (runtime)
npm install @sentry/react-native

# E2E (Phase 2 -- Maestro is installed separately, not via npm)
# brew install maestro  (or curl install)
```

```ruby
# Fastlane (install via Bundler -- DO NOT use system gem)
# Gemfile
source "https://rubygems.org"
gem "fastlane"
gem "cocoapods"  # if iOS uses CocoaPods
```

---

## How This Stack Maps to the Team's Pain Points

| Pain Point | Stack Component | How It Helps |
|------------|----------------|--------------|
| Long-lived RC branches | Trunk-based dev + Feature Flags + OTA | Features merged behind flags; OTA for JS hotfixes; no RC branches needed |
| QE 1-week regression restart | Maestro E2E + Risk-based testing | Automated critical paths replace manual regression; QE focuses on new features only |
| Bug-breeds-bug cycle | TypeScript strict + Jest coverage gates + ESLint | Catches bugs at compile/test time, not in QE |
| Low release confidence | Sentry release health + Staged rollouts | Data-driven "is this release ready?" replaces gut feeling |
| 4-release queue buildup | Fastlane release lanes + Conventional Commits | One-command releases; ship what's ready, when it's ready |
| Tightly coupled codebase | (Not a stack issue -- architecture issue) | See ARCHITECTURE.md; but TypeScript + testing provide safety net during refactoring |

---

## Open Questions Requiring Validation

These items could NOT be verified during research and must be validated before commitment:

1. **Stallion maturity** (CRITICAL) -- Is it production-ready? What's the community size? Does it support staged rollouts and rollback? The team should do a spike (1-2 days) to evaluate before committing.

2. **Maestro CI stability** -- Maestro is excellent locally but CI stability (especially on GitHub Actions macOS runners) should be validated with a proof-of-concept.

3. **Current ESLint version** -- ESLint 9.x introduced flat config which is a breaking change from 8.x. Verify the team's current ESLint version and plan the migration if on 8.x.

4. **React Native version** -- Several recommendations depend on the RN version. New Architecture (Fabric/TurboModules) may affect OTA compatibility and testing tool choices.

5. **Existing Firebase dependency depth** -- How deeply is Firebase Remote Config integrated? This affects the migration timeline to a proper feature flag platform.

6. **Sentry vs Crashlytics** -- If Firebase Crashlytics is already deployed and working, the case for migrating to Sentry is weaker. Evaluate whether Crashlytics already provides sufficient release health data.

---

## Sources & Confidence Notes

| Claim | Source | Confidence | Notes |
|-------|--------|------------|-------|
| Fastlane is the standard for mobile CI/CD | Training data (widely established) | HIGH | Extremely well-established; unlikely to have changed |
| App Center/CodePush deprecated | Training data (Microsoft announcement 2024) | HIGH | Shutdown was widely covered; verified through multiple training sources |
| Maestro is gaining adoption over Detox | Training data (community trends through mid-2025) | MEDIUM | Trend was clear but velocity of adoption needs live verification |
| Stallion as CodePush replacement | Project context (team planning to adopt) | LOW | Could not verify Stallion's maturity, features, or community size |
| LaunchDarkly React Native SDK exists | Training data | MEDIUM | Existed as of training cutoff; verify current version |
| ESLint 9.x flat config | Training data | MEDIUM | Was released; verify current stable version |
| Sentry React Native SDK quality | Training data (widely used) | HIGH | Well-established in RN ecosystem |
| Jest + RNTL as testing standard | Training data (widely established) | HIGH | De facto standard; extremely unlikely to have changed |

---

*This research was conducted without access to live web search, WebFetch, or Context7 due to tool availability. All version numbers and newer tool claims (especially Stallion, Maestro versions, ESLint 9.x specifics) should be validated against official documentation before adoption decisions.*
