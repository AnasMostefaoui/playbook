# Phase 1: Feature Flags - Research

**Researched:** 2026-02-07
**Domain:** Feature flag abstraction, lifecycle management, and testing patterns for React Native with Firebase Remote Config
**Confidence:** HIGH

## Summary

This phase establishes the foundation for trunk-based development by creating a feature flag abstraction layer over Firebase Remote Config. The research confirms that building an abstraction wrapper is an industry best practice that decouples application code from the flag provider, enabling future migration to more sophisticated platforms (LaunchDarkly, Unleash, Statsig) without touching feature code.

The key insight is that feature flags serve different purposes requiring different treatment: **release flags** (short-lived, hide incomplete work), **ops flags** (circuit breakers, kill switches), and **permission flags** (long-lived, access control). The naming convention and lifecycle rules must account for these categories.

For multi-file changes spanning many files, the research strongly recommends the **Branch by Abstraction** pattern combined with feature flags. Rather than scattering flag checks throughout the codebase, create an abstraction layer (interface/factory) that contains all toggle logic in one place, then inject the selected implementation at construction time.

**Primary recommendation:** Build a thin abstraction layer (`FeatureFlagService` interface) over Firebase Remote Config with centralized flag definitions, naming conventions, and lifecycle metadata. Test both flag states by mocking the abstraction in unit tests.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @react-native-firebase/remote-config | Latest (v23.x+ modular API) | Firebase Remote Config integration | Already in use; provides native integration with Firebase console |
| TypeScript | 5.x+ | Type-safe flag definitions | Enables compile-time checking of flag keys and values |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Jest | 29.x | Unit testing with mocking | Testing both flag states via mock provider |
| ESLint + custom rule | 9.x | Flag naming enforcement | CI-time validation of flag naming conventions |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Firebase Remote Config | LaunchDarkly | Better targeting, instant propagation, but $10/seat/month. Defer to v2 (FLAG-V2-01) |
| Firebase Remote Config | Unleash (self-hosted) | Open-source, full-featured, but requires infrastructure. Defer to v2 |
| Custom abstraction | react-native-flagr, Statsig SDK | More features, but adds dependency. Team wants to start simple |

**Installation:**
```bash
# Already installed (Firebase Remote Config)
npm install @react-native-firebase/remote-config

# No additional packages needed for Phase 1
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── services/
│   └── featureFlags/
│       ├── index.ts                  # Public API exports
│       ├── FeatureFlagService.ts     # Interface definition
│       ├── FirebaseFeatureFlags.ts   # Firebase RC implementation
│       ├── MockFeatureFlags.ts       # Test implementation
│       ├── flags.ts                  # Centralized flag definitions
│       └── types.ts                  # Flag types and metadata
├── hooks/
│   └── useFeatureFlag.ts             # React hook for flag access
└── providers/
    └── FeatureFlagProvider.tsx       # Context provider
```

### Pattern 1: Abstraction Layer (Wrapper Pattern)
**What:** A thin interface that decouples application code from Firebase Remote Config SDK, providing a single entry point for all flag evaluations.
**When to use:** Always. This is the foundational pattern enabling provider-agnostic flag access.
**Example:**
```typescript
// Source: https://docs.getunleash.io/guides/feature-flag-best-practices
// Adapted for Firebase Remote Config

// FeatureFlagService.ts - The abstraction interface
export interface FeatureFlagService {
  isEnabled(flagKey: string): boolean;
  getValue<T>(flagKey: string): T;
  getSource(flagKey: string): 'remote' | 'default' | 'static';
}

// FirebaseFeatureFlags.ts - Implementation
import remoteConfig from '@react-native-firebase/remote-config';

export class FirebaseFeatureFlags implements FeatureFlagService {
  isEnabled(flagKey: string): boolean {
    return remoteConfig().getValue(flagKey).asBoolean();
  }

  getValue<T>(flagKey: string): T {
    const value = remoteConfig().getValue(flagKey);
    return JSON.parse(value.asString()) as T;
  }

  getSource(flagKey: string): 'remote' | 'default' | 'static' {
    return remoteConfig().getValue(flagKey).getSource() as 'remote' | 'default' | 'static';
  }
}
```

### Pattern 2: Centralized Flag Definitions with Metadata
**What:** All flags defined in a single source-of-truth file with type safety, defaults, and lifecycle metadata.
**When to use:** All projects with more than 2-3 flags. Prevents typos, enables discovery, enforces lifecycle.
**Example:**
```typescript
// flags.ts - Single source of truth
// Source: https://launchdarkly.com/blog/best-practices-short-term-permanent-flags/

export const FLAGS = {
  // Release flags (short-lived, remove after full rollout)
  'release.new_video_player': {
    type: 'release' as const,
    default: false,
    description: 'Enables the new video player implementation',
    owner: 'video-team',
    createdAt: '2026-02-07',
    expiresAt: '2026-03-07',  // 30-day lifecycle
    jiraTicket: 'VIDEO-123',
  },

  // Ops flags (permanent, circuit breakers)
  'ops.video_playback_enabled': {
    type: 'ops' as const,
    default: true,
    description: 'Kill switch for video playback feature',
    owner: 'platform-team',
    createdAt: '2026-02-07',
    expiresAt: null,  // Permanent
  },

  // Bug fix flag (short-lived)
  'bugfix.checkout_validation': {
    type: 'bugfix' as const,
    default: false,
    description: 'Fixes checkout validation bug spanning payment and cart modules',
    owner: 'payments-team',
    createdAt: '2026-02-07',
    expiresAt: '2026-02-21',  // 14-day lifecycle for bug fixes
    jiraTicket: 'PAY-456',
    affectedModules: ['payment', 'cart', 'order'],
  },
} as const;

export type FlagKey = keyof typeof FLAGS;
```

### Pattern 3: Branch by Abstraction for Multi-File Changes
**What:** For bug fixes or features spanning multiple files, create an abstraction layer (interface + factory) that contains all toggle logic in one place, rather than scattering flag checks throughout the codebase.
**When to use:** Changes touching 3+ files across different modules.
**Example:**
```typescript
// Source: https://www.harness.io/blog/branch-by-abstraction
// Source: https://martinfowler.com/bliki/BranchByAbstraction.html

// Problem: Bug fix touches PaymentService, CartService, OrderService
// Anti-pattern: if(flag) checks scattered across 15 files

// CORRECT: Branch by Abstraction pattern

// 1. Define the abstraction (interface)
interface CheckoutValidation {
  validatePayment(payment: Payment): ValidationResult;
  validateCart(cart: Cart): ValidationResult;
  validateOrder(order: Order): ValidationResult;
}

// 2. Implement both versions
class LegacyCheckoutValidation implements CheckoutValidation { /* old logic */ }
class FixedCheckoutValidation implements CheckoutValidation { /* new logic */ }

// 3. Factory with single flag check
class CheckoutValidationFactory {
  constructor(private flags: FeatureFlagService) {}

  create(): CheckoutValidation {
    // ONE flag check controls ALL affected code paths
    if (this.flags.isEnabled('bugfix.checkout_validation')) {
      return new FixedCheckoutValidation();
    }
    return new LegacyCheckoutValidation();
  }
}

// 4. Inject at construction time (Inversion of Control)
// PaymentService, CartService, OrderService receive the validation instance
// They have ZERO knowledge of the feature flag
```

### Pattern 4: Build-Time vs Runtime Flags
**What:** Distinguish between flags resolved at compile time (dead code elimination) vs runtime (dynamic from Firebase).
**When to use:** Use build-time for debug/dev features, dependency toggles, platform-specific code. Use runtime for gradual rollouts, A/B tests, kill switches.
**Example:**
```typescript
// Source: https://source.android.com/docs/setup/build/feature-flagging
// Source: https://jeroenmols.com/blog/2019/08/13/featureflags/

// BUILD-TIME FLAGS (environment variables, Metro bundler)
// - Resolved at compile time
// - Dead code eliminated from bundle
// - Cannot change without new build
// - Use for: dev tools, debug features, platform-specific code

// metro.config.js
module.exports = {
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        inlineRequires: true,
      },
    }),
  },
};

// .env or babel transform
if (__DEV__) {
  // Dev-only code stripped from production bundle
}

// RUNTIME FLAGS (Firebase Remote Config)
// - Resolved at app startup or on-demand
// - Can change without new build (OTA or next fetch)
// - Cannot eliminate dead code
// - Use for: gradual rollouts, kill switches, experiments

// Decision matrix:
// | Question                                  | Build-time | Runtime |
// |-------------------------------------------|------------|---------|
// | Need to change without new build?         | No         | YES     |
// | Need gradual % rollout?                   | No         | YES     |
// | Is it dev/debug only?                     | YES        | No      |
// | Does it affect bundle size significantly? | YES        | No      |
// | Need instant propagation (kill switch)?   | No         | YES     |
```

### Anti-Patterns to Avoid
- **Scattered flag checks:** Checking the same flag in 15 different files. Use Branch by Abstraction instead.
- **Coupling to provider:** Importing `remoteConfig()` directly in feature code. Always go through the abstraction.
- **Flag in flag:** Nested flag checks like `if (flagA && flagB)`. Creates exponential complexity.
- **Vague flag names:** Names like `new_feature` or `test_flag`. Use the naming convention.
- **Immortal flags:** Flags without expiration dates. They become technical debt.

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Flag caching | Custom cache with TTL | Firebase RC built-in cache (12hr default) | Firebase handles cache invalidation, network failures, and offline mode |
| Flag defaults | Inline default values | `remoteConfig().setDefaults()` + centralized `flags.ts` | Centralized, type-safe, discoverable |
| Real-time updates | Polling implementation | Firebase RC real-time listeners | Web socket connection, automatic handling |
| Flag evaluation logging | Custom analytics | Firebase Analytics integration | Already integrated with Firebase ecosystem |
| Stale flag detection | Manual tracking | Expiration dates in flag definitions + ESLint rule | Automated, enforced at CI time |

**Key insight:** Firebase Remote Config handles the hard parts (caching, network, offline). The abstraction layer's job is to provide a clean API and enforce conventions, not to replicate Firebase functionality.

## Common Pitfalls

### Pitfall 1: Testing Only the "Flag On" Path
**What goes wrong:** Teams focus on new behavior and forget to test the legacy path. Old code paths become stale and may break silently.
**Why it happens:** Natural bias toward new code; old code "already works."
**How to avoid:**
- Test both flag states in every unit test for flagged code
- Mock the FeatureFlagService to return both true and false
- Add CI check: any test file touching flagged code must have both-state tests
**Warning signs:** Test coverage drops when flags are removed; bugs appear when rolling back.

### Pitfall 2: Flag Proliferation Without Lifecycle
**What goes wrong:** Flags accumulate without expiration. 6 months later, codebase has 50 stale flags, nobody knows which are safe to remove.
**Why it happens:** No enforcement of expiration dates; flag removal feels "risky" so it's deferred.
**How to avoid:**
- Require expiration date on flag creation (enforced in `flags.ts` type)
- Weekly/biweekly flag review in team standup
- ESLint rule that fails on expired flags
- Create cleanup ticket when creating flag
**Warning signs:** Flags without JIRA tickets; flags older than 90 days; "what does this flag do?" questions.

### Pitfall 3: Inconsistent Flag State Across App Lifecycle
**What goes wrong:** Flag value changes mid-session causing UI inconsistencies or crashes.
**Why it happens:** Firebase RC real-time updates change values while app is running; code assumes values are stable.
**How to avoid:**
- Evaluate flags once at session start or feature entry point
- Pass the evaluation result down to components (don't re-evaluate)
- Use `fetchAndActivate()` on cold start only, not during session
**Warning signs:** "Sometimes it works, sometimes it doesn't" bug reports; values change unexpectedly.

### Pitfall 4: Multi-File Flag Checks
**What goes wrong:** Same flag checked in 10+ files. When flag is removed, you miss one check and introduce a bug.
**Why it happens:** Path of least resistance when making a "quick fix."
**How to avoid:**
- Branch by Abstraction pattern (single flag check controls all paths)
- ESLint rule: warn if same flag key appears in multiple files
- Factory pattern for instantiating the correct implementation
**Warning signs:** `grep -r "flagName"` returns many files; merge conflicts in unrelated files when changing flag logic.

### Pitfall 5: Build-Time/Runtime Flag Confusion
**What goes wrong:** Using runtime flag for something that should be build-time, increasing bundle size. Or using build-time for something that needs dynamic control.
**Why it happens:** No clear decision framework; developers default to runtime flags for everything.
**How to avoid:**
- Document the decision matrix (in this phase's playbook output)
- Review flag type during PR review
- Build-time flags go in `.env` or `app.config.js`; runtime flags go in `flags.ts`
**Warning signs:** Bundle size increasing; "we need to ship a new build just to turn off X."

## Code Examples

Verified patterns from official sources:

### Initializing Firebase Remote Config
```typescript
// Source: https://rnfirebase.io/remote-config/usage

import remoteConfig from '@react-native-firebase/remote-config';
import { FLAGS } from './flags';

export async function initializeFeatureFlags(): Promise<void> {
  // Set defaults before fetch
  await remoteConfig().setDefaults(
    Object.fromEntries(
      Object.entries(FLAGS).map(([key, config]) => [key, config.default])
    )
  );

  // Configure fetch interval (12 hours in production)
  await remoteConfig().setConfigSettings({
    minimumFetchIntervalMillis: __DEV__ ? 0 : 43200000, // 0 for dev, 12hr for prod
  });

  // Fetch and activate
  await remoteConfig().fetchAndActivate();
}
```

### React Hook for Flag Access
```typescript
// Source: Pattern derived from https://docs.getunleash.io/feature-flag-tutorials/use-cases/manage-feature-flags-in-code

import { createContext, useContext, useMemo } from 'react';
import { FeatureFlagService } from './FeatureFlagService';
import { FlagKey, FLAGS } from './flags';

const FeatureFlagContext = createContext<FeatureFlagService | null>(null);

export function useFeatureFlag(flagKey: FlagKey): boolean {
  const service = useContext(FeatureFlagContext);
  if (!service) {
    throw new Error('useFeatureFlag must be used within FeatureFlagProvider');
  }

  // Evaluate once and memoize for session consistency
  return useMemo(() => service.isEnabled(flagKey), [service, flagKey]);
}
```

### Testing Both Flag States
```typescript
// Source: https://launchdarkly.com/docs/guides/flags/testing-code

import { MockFeatureFlags } from '../services/featureFlags/MockFeatureFlags';
import { CheckoutValidationFactory } from './CheckoutValidationFactory';

describe('CheckoutValidation', () => {
  describe('when bugfix flag is OFF', () => {
    it('uses legacy validation', () => {
      const mockFlags = new MockFeatureFlags({
        'bugfix.checkout_validation': false,
      });
      const factory = new CheckoutValidationFactory(mockFlags);
      const validator = factory.create();

      expect(validator).toBeInstanceOf(LegacyCheckoutValidation);
    });
  });

  describe('when bugfix flag is ON', () => {
    it('uses fixed validation', () => {
      const mockFlags = new MockFeatureFlags({
        'bugfix.checkout_validation': true,
      });
      const factory = new CheckoutValidationFactory(mockFlags);
      const validator = factory.create();

      expect(validator).toBeInstanceOf(FixedCheckoutValidation);
    });
  });
});
```

### ESLint Rule for Flag Naming (Conceptual)
```typescript
// Custom ESLint rule to enforce naming convention
// Source: Pattern from https://www.statsig.com/glossary/feature-flag-naming-convention

// Flag naming convention: {type}.{feature_area}_{description}
// Types: release, bugfix, ops, experiment
// Examples:
//   - release.video_new_player
//   - bugfix.checkout_validation
//   - ops.video_playback_enabled
//   - experiment.onboarding_flow_v2

const VALID_FLAG_PATTERN = /^(release|bugfix|ops|experiment)\.[a-z][a-z0-9_]*$/;

// ESLint rule validates that all flag keys in flags.ts match the pattern
// Fails CI if naming convention is violated
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Inline flag checks throughout codebase | Abstraction layer + Branch by Abstraction | Established ~2020-2022 | Easier cleanup, testable, provider-agnostic |
| Manual flag tracking in spreadsheet | Centralized flag definitions with metadata | Industry standard by 2023 | Type safety, automated expiration, discoverability |
| Full combinatorial testing of all flag states | Strategic testing of production + planned states | Martin Fowler article, refined 2020s | Practical, avoids exponential test explosion |
| Firebase RC direct usage | Abstraction wrapper pattern | Best practice by 2024 | Enables migration, improves testability |

**Deprecated/outdated:**
- CodePush (Microsoft App Center): Shut down March 2025. Do not use.
- Inline `if (__DEV__)` for feature hiding: Use proper feature flags; `__DEV__` is for dev tooling only.
- Polling-based flag updates: Firebase RC supports real-time listeners; use them for ops/kill switches.

## Open Questions

Things that couldn't be fully resolved:

1. **Real-time update strategy for kill switches**
   - What we know: Firebase RC supports real-time listeners via web socket
   - What's unclear: Should ops/kill switches use real-time updates or only fetch at app start? Performance implications?
   - Recommendation: Start with fetch-at-start for all flags; add real-time listeners only for ops flags that need instant propagation

2. **Flag state persistence across app kills**
   - What we know: Firebase RC caches values locally
   - What's unclear: Exact behavior on first launch after fresh install vs. app update
   - Recommendation: Always call `setDefaults()` before `fetchAndActivate()` to ensure predictable initial state

3. **Team-specific validation of naming convention**
   - What we know: Industry uses `{type}.{area}_{description}` patterns
   - What's unclear: What "feature areas" make sense for this team's domain?
   - Recommendation: Define 5-7 feature areas during planning based on team's module structure

## Sources

### Primary (HIGH confidence)
- [React Native Firebase Remote Config](https://rnfirebase.io/remote-config/usage) - API, caching, fetch/activate patterns
- [Unleash: 11 Principles for Feature Flag Systems](https://docs.getunleash.io/guides/feature-flag-best-practices) - Naming, lifecycle, testing
- [Martin Fowler: Feature Toggles](https://martinfowler.com/articles/feature-toggles.html) - Toggle categories, implementation patterns, managing complexity
- [LaunchDarkly: Testing Code with Feature Flags](https://launchdarkly.com/docs/guides/flags/testing-code) - Unit test strategy, mocking, both-state testing
- [LaunchDarkly: Short-Term vs Permanent Flags](https://launchdarkly.com/blog/best-practices-short-term-permanent-flags/) - Lifecycle, cleanup practices

### Secondary (MEDIUM confidence)
- [Harness: Branch by Abstraction with Feature Flags](https://www.harness.io/blog/branch-by-abstraction) - Multi-file change pattern
- [Statsig: Feature Flag Lifecycle](https://www.statsig.com/perspectives/feature-flag-lifecycle) - Lifecycle stages, automation
- [Statsig: Naming Conventions](https://www.statsig.com/glossary/feature-flag-naming-convention) - Naming patterns
- [Android AOSP: Build Flags](https://source.android.com/docs/setup/build/feature-flagging) - Build-time vs runtime distinction

### Tertiary (LOW confidence)
- Various community blog posts on React Native + Firebase patterns (used for context, not authoritative)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Firebase RC is already in use; abstraction pattern is industry standard
- Architecture: HIGH - Patterns are well-documented in authoritative sources (Fowler, Unleash, LaunchDarkly)
- Pitfalls: HIGH - Common issues well-documented across multiple sources
- Multi-file flagging (FLAG-05): MEDIUM - Branch by Abstraction is established but team-specific adaptation needed
- Build-time vs runtime (FLAG-04): MEDIUM - Documented patterns but mobile-specific nuances need validation

**Research date:** 2026-02-07
**Valid until:** 2026-03-07 (30 days - feature flag patterns are stable)
