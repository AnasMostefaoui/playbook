# Device Matrix Testing Strategy

This document defines the tiered device coverage strategy for E2E and smoke testing. Device selection should be driven by analytics data to maximize coverage for actual users while keeping CI fast.

## Data Sources for Device Selection

The device matrix should be populated using real data, not assumptions:

| Source | What It Provides | Priority |
|--------|-----------------|----------|
| **App Analytics** | Actual user device distribution | PRIMARY |
| **Market Research** | iOS/Android split, regional trends | Secondary |
| **Crash Reports** | Devices with high crash rates (Bugsnag/Sentry) | Secondary |
| **Regional Data** | Target market device preferences | Secondary |

**Action Item for Team:** Pull analytics data to populate the device matrix with actual percentages from your user base.

## Tiered Coverage Strategy

Device coverage is tiered to balance thoroughness with execution speed. The key constraint from Phase 5 is the **10-minute smoke suite runtime cap**.

### Tier 1: Smoke Suite (Every PR/Merge)

**Runtime cap:** 10 minutes
**When run:** Every PR, every merge to main
**Purpose:** Quick validation of critical paths on most common devices

| Platform | Device | OS Version | Rationale |
|----------|--------|------------|-----------|
| iOS | iPhone 15 Pro | iOS 18 | Latest flagship, high iOS 18 adoption (~88%) |
| Android | Samsung Galaxy S24 | Android 14 | Top Android flagship, significant market share |
| Android | Samsung Galaxy A54 | Android 14 | Popular mid-range, represents majority of Android users |

**Note:** These are example devices. Replace with your actual top 3 devices from analytics.

### Tier 2: Nightly Regression

**When run:** Nightly CI job (e.g., 2 AM)
**Purpose:** Broader coverage without blocking development

| Platform | Device | OS Version | Rationale |
|----------|--------|------------|-----------|
| iOS | iPhone 13 | iOS 17 | Large user base, older flagship still in active use |
| iOS | iPhone SE (3rd gen) | iOS 18 | Small screen edge cases, budget iPhone |
| Android | Google Pixel 8 | Android 15 | Latest Android, stock Android experience |
| Android | Samsung Galaxy A14 | Android 13 | Budget device, common in emerging markets |
| Android | OnePlus 12 | Android 14 | Regional popularity (Asia, Europe) |

### Tier 3: Pre-Release Full Matrix

**When run:** Before app store submission, during release candidate testing
**Purpose:** Comprehensive coverage for release confidence

Includes all Tier 1 + Tier 2 devices, plus:

| Category | Devices | Purpose |
|----------|---------|---------|
| Oldest Supported iOS | iPhone X, iOS 16 (or your minimum) | Backward compatibility |
| Oldest Supported Android | Android 11 device | Backward compatibility |
| Tablets | iPad Air, Samsung Galaxy Tab | Tablet layouts |
| Foldables | Samsung Galaxy Z Fold (if applicable) | Foldable form factor |

## Update Cadence

| Trigger | Action |
|---------|--------|
| **Quarterly Review** | Analyze analytics, update device percentages, retire low-usage devices |
| **Major OS Release** | Add new iOS/Android version within 2 weeks of public release |
| **High Crash Rate** | Add device showing elevated crashes in Bugsnag/Sentry |
| **New Device Launch** | Add flagship devices within 30 days if adoption is significant |

## Smoke Suite Runtime Constraint

Per Phase 5 decisions:

- **Maximum runtime:** 10 minutes for Tier 1
- **Required pass rate:** 100% (any failure blocks merge)

If smoke suite exceeds 10 minutes:

1. Audit test efficiency (remove slow selectors, optimize waits)
2. Reduce device count (prioritize by analytics coverage)
3. Split into parallel execution shards
4. Move slower tests to Tier 2 nightly

## Action Items for Team

Before implementing this device matrix:

1. **Pull analytics data:** Get actual device distribution from Firebase/Amplitude/etc.
2. **Identify minimum supported versions:** Document oldest iOS and Android versions
3. **Confirm regional preferences:** Check if target markets have specific device preferences
4. **Set up Sauce Labs devices:** Configure devices in `.saucelabs/config.yml`
5. **Measure baseline runtime:** Time your current smoke suite to establish baseline

## Device Configuration

See [.saucelabs/config.yml](../../.saucelabs/config.yml) for Sauce Labs device configuration that maps to these tiers.

## Related Documents

- [E2E Framework Evaluation](./e2e-framework-evaluation.md) - Framework selection for running device tests
- [Flaky Test Management](./flaky-test-management.md) - Handling test flakiness on device matrix
- [Unit Test Guide](./unit-test-guide.md) - Unit tests run before device tests
