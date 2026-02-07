# FLAG-06: Feature Flag Testing Requirements

## Overview

Feature flags enable safe deployments, but they also create testing obligations. Every flag introduces two code paths, and both must be tested before merge.

**Why test both states:**

1. **Prevent regression** - Old code paths become stale when only testing new behavior
2. **Safe rollback** - If you need to turn off a flag, the "off" path must work
3. **Confidence in cleanup** - When removing flags, tests verify nothing breaks
4. **Production parity** - Some users see flag-on, others see flag-off; both must work

A feature flag that only has "flag on" tests is a ticking time bomb. The moment you roll back or remove the flag, you discover the old path broke months ago.

## The Rule

**Both flag-on AND flag-off paths must have test coverage before PR merge.**

This applies to:

| Scenario | Test flag ON | Test flag OFF |
|----------|--------------|---------------|
| New feature behind flag | New behavior works | Old behavior unchanged |
| Bug fix behind flag | Fix works correctly | Old behavior preserved |
| A/B experiment | Treatment behavior | Control behavior |
| Ops kill switch | Feature enabled | Feature disabled gracefully |

**Why both?**

- **New feature:** Someone sets flag to false during incident. Does the app crash?
- **Bug fix:** You discover the fix causes another bug. Can you roll back?
- **Experiment:** Control group must have valid experience too.
- **Kill switch:** Disabling must not crash the app.

## Using MockFeatureFlags

The [abstraction layer](./abstraction-layer.md) provides `MockFeatureFlags` for testing. This class accepts flag values in its constructor, allowing you to test any flag state.

### Basic Usage

```typescript
import { MockFeatureFlags } from '../services/featureFlags/MockFeatureFlags';

// Create mock with specific flag values
const mockFlags = new MockFeatureFlags({
  'release.new_video_player': true,
  'ops.video_enabled': true,
});

// Inject into component/service under test
const service = new VideoService(mockFlags);
```

### Why MockFeatureFlags?

| Approach | Problem |
|----------|---------|
| Hardcoded `true` in test | Only tests one state; easy to forget the other |
| Mock Firebase RC directly | Complex setup; couples test to Firebase SDK |
| Environment variables | Cannot test both states in same test file |
| **MockFeatureFlags** | Simple, explicit, both states testable |

### The MockFeatureFlags Class

From [abstraction-layer.md](./abstraction-layer.md):

```typescript
import { FeatureFlagService } from './FeatureFlagService';

type FlagValues = Record<string, boolean | string | number | object>;

export class MockFeatureFlags implements FeatureFlagService {
  private values: FlagValues;

  constructor(flagValues: FlagValues = {}) {
    this.values = flagValues;
  }

  isEnabled(flagKey: string): boolean {
    return Boolean(this.values[flagKey] ?? false);
  }

  getValue<T>(flagKey: string): T {
    return this.values[flagKey] as T;
  }

  getSource(_flagKey: string): 'remote' | 'default' | 'static' {
    return 'static';
  }

  // Test helper: update a flag at runtime
  setFlag(flagKey: string, value: boolean | string | number | object): void {
    this.values[flagKey] = value;
  }
}
```

## Test Structure

Use `describe` blocks to organize tests by flag state:

```typescript
describe('FeatureUnderTest', () => {
  describe('when flag is OFF', () => {
    const mockFlags = new MockFeatureFlags({
      'release.my_feature': false,
    });

    it('uses legacy behavior', () => {
      // Test old code path
    });

    it('does not show new UI elements', () => {
      // Verify new things are hidden
    });
  });

  describe('when flag is ON', () => {
    const mockFlags = new MockFeatureFlags({
      'release.my_feature': true,
    });

    it('uses new behavior', () => {
      // Test new code path
    });

    it('shows new UI elements', () => {
      // Verify new things are visible
    });
  });
});
```

**Benefits of this structure:**

- Clear separation of flag states
- Easy to verify both states have coverage
- Test output groups by state for readability
- Code reviewer can quickly confirm both paths tested

## PR Checklist

During code review, verify:

- [ ] **Test file exists** - Flagged code has corresponding test file
- [ ] **Both states tested** - `describe('when flag is OFF')` and `describe('when flag is ON')` blocks exist
- [ ] **Uses MockFeatureFlags** - Not hardcoded values or real Firebase
- [ ] **Tests behavior, not implementation** - Assertions on outcomes, not internal details
- [ ] **Flag key matches flags.ts** - Test uses exact flag key from centralized definitions

### Review Questions

Ask these during review:

1. "What happens if we need to turn this flag off in production?"
2. "If we remove this flag in 30 days, will these tests still pass?"
3. "Are we testing the user-visible behavior, or just that code runs?"

## Common Pitfalls

### Pitfall 1: Testing Only the New (Flag-On) Path

**Symptom:** Test file only has `when flag is ON` tests.

**Problem:** Old behavior breaks silently. Discovered only when rolling back.

**Fix:** Add `when flag is OFF` describe block with legacy behavior tests.

```typescript
// BAD - only tests new behavior
describe('VideoPlayer', () => {
  it('uses new player when flag is on', () => {
    const flags = new MockFeatureFlags({ 'release.new_player': true });
    // Only tests the happy path
  });
});

// GOOD - tests both states
describe('VideoPlayer', () => {
  describe('when release.new_player is OFF', () => {
    it('uses legacy player', () => { /* ... */ });
  });

  describe('when release.new_player is ON', () => {
    it('uses new player', () => { /* ... */ });
  });
});
```

### Pitfall 2: Forgetting to Update Tests When Removing Flag

**Symptom:** Flag removed, but tests still reference it.

**Problem:** Tests pass (mock returns false by default) but don't actually test the remaining code.

**Fix:** When removing a flag, search for its key in test files. Remove both-state structure; keep only the final behavior tests.

```typescript
// BEFORE: Flag exists
describe('when release.new_player is OFF', () => { /* ... */ });
describe('when release.new_player is ON', () => { /* ... */ });

// AFTER: Flag removed, new player is permanent
describe('VideoPlayer', () => {
  it('renders video player', () => { /* Test the now-permanent behavior */ });
});
```

### Pitfall 3: Using Real Firebase in Unit Tests

**Symptom:** Tests require network, fail intermittently, slow to run.

**Problem:** Unit tests should be fast, isolated, deterministic.

**Fix:** Always use `MockFeatureFlags` for unit tests. Save Firebase integration for E2E tests.

```typescript
// BAD - real Firebase
import remoteConfig from '@react-native-firebase/remote-config';

it('checks flag', async () => {
  await remoteConfig().fetchAndActivate(); // Network call!
  const value = remoteConfig().getValue('flag').asBoolean();
});

// GOOD - mock
import { MockFeatureFlags } from '../services/featureFlags/MockFeatureFlags';

it('checks flag', () => {
  const flags = new MockFeatureFlags({ flag: true }); // Instant, deterministic
  const value = flags.isEnabled('flag');
});
```

### Pitfall 4: Testing Implementation Details

**Symptom:** Tests check internal state or mock calls rather than behavior.

**Problem:** Tests break when refactoring even though behavior is unchanged.

**Fix:** Assert on user-visible outcomes.

```typescript
// BAD - tests implementation
it('calls setPlayer with NewPlayer class', () => {
  expect(mockSetPlayer).toHaveBeenCalledWith(expect.any(NewPlayer));
});

// GOOD - tests behavior
it('renders video with controls visible', () => {
  render(<VideoSection videoId="123" />);
  expect(screen.getByTestId('video-controls')).toBeVisible();
});
```

## Coverage Enforcement

### CI Integration Concept

Add a CI check that enforces testing rules:

```yaml
# .github/workflows/test.yml
- name: Check flag test coverage
  run: node scripts/check-flag-tests.js
```

The script should:

1. Find all files that import from `featureFlags`
2. For each flag key used, verify a test file exists
3. In the test file, verify both `true` and `false` describe blocks exist

### Conceptual Check Script

```typescript
// scripts/check-flag-tests.js (conceptual)

// 1. Parse all source files for flag usage
const flagUsages = findFlagUsages('src/**/*.{ts,tsx}');

// 2. For each flag, find corresponding test
for (const { flagKey, sourceFile } of flagUsages) {
  const testFile = findTestFile(sourceFile);

  if (!testFile) {
    errors.push(`Missing test file for ${sourceFile}`);
    continue;
  }

  const testContent = readFile(testFile);

  // 3. Check for both-state testing
  const hasOffTest = testContent.includes(`'${flagKey}': false`) ||
                     testContent.includes(`"${flagKey}": false`);
  const hasOnTest = testContent.includes(`'${flagKey}': true`) ||
                    testContent.includes(`"${flagKey}": true`);

  if (!hasOffTest || !hasOnTest) {
    errors.push(`${testFile} must test both ON and OFF states for ${flagKey}`);
  }
}
```

## Example: Full Test File

Here is a complete, realistic test file for a flagged component:

```typescript
// __tests__/CheckoutValidation.test.ts

import { MockFeatureFlags } from '../services/featureFlags/MockFeatureFlags';
import { CheckoutValidationFactory } from '../factories/CheckoutValidationFactory';
import { LegacyCheckoutValidation } from '../validation/LegacyCheckoutValidation';
import { FixedCheckoutValidation } from '../validation/FixedCheckoutValidation';

describe('CheckoutValidationFactory', () => {
  describe('when bugfix.checkout_validation is OFF', () => {
    const mockFlags = new MockFeatureFlags({
      'bugfix.checkout_validation': false,
    });

    it('creates legacy validation instance', () => {
      const factory = new CheckoutValidationFactory(mockFlags);
      const validator = factory.create();

      expect(validator).toBeInstanceOf(LegacyCheckoutValidation);
    });

    it('validates payment with legacy rules', () => {
      const factory = new CheckoutValidationFactory(mockFlags);
      const validator = factory.create();

      const result = validator.validatePayment({
        amount: 100,
        currency: 'USD',
      });

      // Legacy validation allows zero-amount (the bug)
      expect(result.isValid).toBe(true);
    });

    it('validates cart with legacy rules', () => {
      const factory = new CheckoutValidationFactory(mockFlags);
      const validator = factory.create();

      const result = validator.validateCart({
        items: [],
        total: 0,
      });

      // Legacy validation allows empty cart (the bug)
      expect(result.isValid).toBe(true);
    });
  });

  describe('when bugfix.checkout_validation is ON', () => {
    const mockFlags = new MockFeatureFlags({
      'bugfix.checkout_validation': true,
    });

    it('creates fixed validation instance', () => {
      const factory = new CheckoutValidationFactory(mockFlags);
      const validator = factory.create();

      expect(validator).toBeInstanceOf(FixedCheckoutValidation);
    });

    it('rejects zero-amount payments', () => {
      const factory = new CheckoutValidationFactory(mockFlags);
      const validator = factory.create();

      const result = validator.validatePayment({
        amount: 0,
        currency: 'USD',
      });

      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Payment amount must be positive');
    });

    it('rejects empty cart', () => {
      const factory = new CheckoutValidationFactory(mockFlags);
      const validator = factory.create();

      const result = validator.validateCart({
        items: [],
        total: 0,
      });

      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Cart cannot be empty');
    });

    it('accepts valid checkout', () => {
      const factory = new CheckoutValidationFactory(mockFlags);
      const validator = factory.create();

      const paymentResult = validator.validatePayment({
        amount: 50,
        currency: 'USD',
      });
      const cartResult = validator.validateCart({
        items: [{ id: '1', name: 'Item', price: 50 }],
        total: 50,
      });

      expect(paymentResult.isValid).toBe(true);
      expect(cartResult.isValid).toBe(true);
    });
  });
});

describe('CheckoutValidation with ops kill switch', () => {
  describe('when ops.checkout_enabled is OFF', () => {
    const mockFlags = new MockFeatureFlags({
      'ops.checkout_enabled': false,
      'bugfix.checkout_validation': true,
    });

    it('throws checkout disabled error', () => {
      const factory = new CheckoutValidationFactory(mockFlags);

      expect(() => factory.create()).toThrow('Checkout is temporarily disabled');
    });
  });

  describe('when ops.checkout_enabled is ON', () => {
    const mockFlags = new MockFeatureFlags({
      'ops.checkout_enabled': true,
      'bugfix.checkout_validation': true,
    });

    it('creates validator normally', () => {
      const factory = new CheckoutValidationFactory(mockFlags);
      const validator = factory.create();

      expect(validator).toBeDefined();
    });
  });
});
```

**Key elements of this example:**

1. **Clear describe structure** - Separate blocks for each flag state
2. **MockFeatureFlags injection** - Constructor receives mock, enabling both states
3. **Behavior assertions** - Tests verify outcomes (isValid, error messages), not internals
4. **Multiple scenarios per state** - Each state has multiple test cases
5. **Kill switch handling** - Tests both enabled and disabled paths

---

**See also:**
- [Abstraction Layer](./abstraction-layer.md) - MockFeatureFlags class definition
- [Multi-File Strategy](./multi-file-strategy.md) - Branch by Abstraction pattern for factory-based testing
