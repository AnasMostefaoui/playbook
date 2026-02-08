# OTA Deployment Strategy

> **Objective:** Define the dual-track release system for JS-only and native changes.
> **Status:** Approved
> **Date:** 2026-02-08

## Overview

The mobile team operates a **dual-track release system**:

| Track | Changes | Deployment | Time to Production |
|-------|---------|------------|-------------------|
| **OTA (Stallion)** | JS-only (src/, assets/) | Automatic via CI | Hours |
| **Store (App Store/Play Store)** | Native (ios/, android/) | Biweekly release train | Days to weeks |

**Core principle:** JS-only changes deploy in hours via OTA, not weeks via store releases. Native changes follow the biweekly store release train established in Phase 4.

## Build-time vs Runtime Feature Flags

Feature flags operate at different layers for different purposes:

| Flag Type | Mechanism | Use Case | Example | Owned By |
|-----------|-----------|----------|---------|----------|
| **Build-time** | Conditional compilation, dead code elimination | Platform-specific code, dev-only features, environment config | `if (__DEV__)`, `Platform.OS === 'ios'` | Developer |
| **Runtime (Firebase)** | Remote config fetched at startup | A/B tests, gradual rollouts, kill switches, feature control | Feature flags (Phase 1 `FeatureFlagService`) | Product/Developer |
| **OTA (Stallion)** | JS bundle replacement | Bug fixes, content updates, non-native features | Production hotfixes, UI tweaks | Release Captain |

### Decision Framework

```
Is this code that should never ship to production?
    YES -> Build-time flag (__DEV__, process.env.NODE_ENV)

Is this a feature we want to control independently of deployment?
    YES -> Runtime flag (Firebase Remote Config via FeatureFlagService)

Is this a fix/update to existing deployed features?
    YES -> OTA deployment (no flag needed, just deploy)
```

### Strategy Summary

| Layer | Decision |
|-------|----------|
| **Feature control** | Runtime flags via Phase 1 FeatureFlagService |
| **Code elimination** | Build-time flags for dev tooling and platform-specific |
| **Deployment** | OTA for JS-only changes, store for native |

**Key insight:** Use runtime flags (Phase 1) for feature control, OTA for deployment. Build-time flags only for dev tooling and platform-specific code. Do not conflate feature flags with deployment strategy.

## Deployment Paths

### Change Classification

```
Change Type          Detection           Deployment Path
-----------------------------------------------------------------
JS-only (src/*)      Auto-detected       OTA via Stallion (hours)
Native (ios/*, android/*) Auto-detected  Store release (biweekly)
Mixed changes        Native path wins    Store release + OTA follow-up
```

### Native Change Indicators

The following file patterns trigger the native deployment path:

**iOS Native Changes:**
- `ios/` directory (any file)
- `Podfile` or `Podfile.lock`
- `*.podspec` files
- `*.xcconfig` files

**Android Native Changes:**
- `android/` directory (any file)
- `build.gradle` files (any)
- `settings.gradle`
- `gradle.properties`
- `proguard-rules.pro`

**Cross-Platform Native Changes:**
- `package.json` (when native dependencies change)
- `package-lock.json` or `yarn.lock` (dependency changes)
- React Native version upgrade
- Any library with native code added

### CI Classification

PRs are automatically labeled by CI (07-03-PLAN):
- `js-only` label: Eligible for OTA deployment
- `native-change` label: Requires store release

## OTA Release Workflow

### Standard Flow

```
1. Developer merges to main
         |
2. CI classifies change (js-only vs native)
         |
3. If js-only: Auto-deploy to canary (5%)
         |
4. Staged rollout with monitoring gates
         |
         v
   5% -> 25% -> 50% -> 100%
```

### Rollout Stages

| Stage | Percentage | Duration | Gate Criteria | Action on Failure |
|-------|------------|----------|---------------|-------------------|
| **Canary** | 5% | 4-6 hours | Crash-free >= 99.9% | Halt and investigate |
| **Beta** | 25% | 12-24 hours | Crash-free >= 99.95% | Rollback if degraded |
| **Production** | 50% | 24-48 hours | All metrics green | Rollback if issues |
| **Full** | 100% | - | Final validation | Rollback if needed |

### Monitoring Gates

Before advancing to next stage, verify:

- [ ] Crash-free sessions >= 99.95% (from Bugsnag)
- [ ] No increase in error rate vs baseline (< 10% variance)
- [ ] No critical user complaints in support channels
- [ ] App performance metrics stable (startup time, memory)
- [ ] No automatic rollback events detected

### Commands

```bash
# Initial canary release
stallion release --channel production --percentage 5

# Advance to next stage
stallion rollout --percentage 25

# Full rollout
stallion rollout --percentage 100

# Emergency rollback
stallion rollback --immediate
```

## Integration Points

### CI Pipeline (07-03)

| Integration | Trigger | Action |
|-------------|---------|--------|
| PR Classification | PR opened/updated | Label as `js-only` or `native-change` |
| OTA Deploy | JS-only merge to main | Deploy to canary (5%) |
| Store Build | Native change merge | Trigger native build workflow |

### Monitoring (Bugsnag)

| Metric | Threshold | Action |
|--------|-----------|--------|
| Crash-free rate | < 99.9% | Block rollout advancement |
| Crash-free rate | < 99.5% | Trigger automatic rollback |
| Error rate increase | > 100% of baseline | Alert team, investigate |

### Notifications (Slack)

| Event | Channel | Content |
|-------|---------|---------|
| OTA canary deployed | #mobile-releases | Version, commit, 5% rollout |
| Stage advanced | #mobile-releases | New percentage, metrics |
| Rollback triggered | #mobile-releases + #mobile-incidents | Reason, affected version |
| Full rollout complete | #mobile-releases | Version, final metrics |

## Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| JS-only hotfix time | < 4 hours | Time from merge to 100% rollout |
| OTA deployment success | > 99% | Percentage of deployments without rollback |
| Rollback frequency | < 5% of releases | Monthly rollback count / total OTA releases |
| Bundle download success | > 99.5% | Successful update downloads / attempts |
| User disruption | Zero app crashes from OTA | Crash-free rate during updates |

## Rollback Protocol

### Automatic Rollback (Stallion)

1. App downloads and installs new bundle
2. On next launch, SDK monitors for crash signals
3. If crash detected immediately after update:
   - Reverts to previous stable bundle
   - Logs rollback event
   - Notifies console dashboard
4. User sees previous working version without intervention

### Manual Rollback

```bash
# Immediate rollback to previous version
stallion rollback --channel production

# Rollback to specific version
stallion rollback --version 2.4.0-bundle.2 --channel production
```

### Decision Tree

```
Issue Detected
    |
    v
Crash-free rate < 99.5%?
    YES -> Automatic rollback (Stallion handles)
    |
    NO
    v
Crash-free rate < 99.9%?
    YES -> Manual rollback within 1 hour
    |
    NO
    v
Error rate 2x+ baseline?
    YES -> Investigate, rollback if confirmed
    |
    NO
    v
Critical user complaints?
    YES -> Investigate, rollback if confirmed
    |
    NO
    v
Monitor and document
```

## Compatibility Matrix

### Version Components

| Component | Description | Example |
|-----------|-------------|---------|
| **Native Version** | App version in stores | 2.4.0 |
| **Bundle Version** | OTA bundle identifier | 2.4.0-bundle.3 |
| **Runtime Version** | Compatibility key | "2.4" |

### Rules

1. Bundle can only deploy to builds with matching runtime version
2. Runtime version increments when native code changes
3. Minor JS updates share runtime version with their native base

### Example

| Native Version | Runtime Version | Compatible Bundles |
|----------------|-----------------|-------------------|
| 2.4.0 | "2.4" | 2.4.0-bundle.1, 2.4.0-bundle.2, 2.4.0-bundle.3 |
| 2.4.1 | "2.4" | All 2.4.x bundles (no native changes between 2.4.0-2.4.1) |
| 2.5.0 | "2.5" | 2.5.0-bundle.1+ (new native deps in 2.5.0) |

## Trunk-Based Integration

OTA deployment aligns with trunk-based development (Phase 4):

| Trunk-Based Principle | OTA Integration |
|----------------------|-----------------|
| **Main is always deployable** | JS-only merges auto-deploy to OTA |
| **Short-lived feature branches** | OTA enables fast iteration without store wait |
| **Biweekly release train** | Native changes follow store cadence |
| **Feature flags for incomplete work** | Phase 1 flags control features, OTA deploys code |

### Workflow Summary

```
Developer Flow:
1. Create feature branch (max 2 days)
2. Develop behind feature flag if incomplete
3. Open PR, CI classifies change type
4. Merge to main after review
5. CI auto-deploys JS-only to OTA canary
6. Release captain monitors staged rollout

Release Captain Flow:
1. Monitor OTA rollouts via Stallion console
2. Advance stages when gates pass
3. Trigger rollback if issues detected
4. Native changes included in biweekly store release
```

## Next Steps

This strategy document establishes the foundation. Subsequent plans implement:

| Plan | Deliverable |
|------|-------------|
| 07-02 | Stallion SDK integration, compatibility matrix |
| 07-03 | Native vs JS change detection in CI |
| 07-04 | Staged rollout automation with monitoring gates |
| 07-05 | Rollback procedure runbook |
| 07-06 | Hotfix fast path documentation |
| 07-07 | Fastlane release automation |

---

*Related: [Stallion Evaluation](./stallion-evaluation.md)*
*Phase: 07-ota-integration*
*Decision: OTA-07 (Build-time vs Runtime Feature Flags)*
