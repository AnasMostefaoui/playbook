# FLAG-05: Multi-File Feature Flag Strategy

## The Problem

Some changes span multiple files. A bug fix might touch `PaymentService`, `CartService`, and `OrderService`. A new feature might require changes in 10+ files across different modules.

**The naive approach:** Add `if (flag)` checks in every affected file.

```typescript
// PaymentService.ts
if (flags.isEnabled('bugfix.checkout_validation')) {
  // new payment logic
} else {
  // old payment logic
}

// CartService.ts
if (flags.isEnabled('bugfix.checkout_validation')) {
  // new cart logic
} else {
  // old cart logic
}

// OrderService.ts
if (flags.isEnabled('bugfix.checkout_validation')) {
  // new order logic
} else {
  // old order logic
}

// ...and 12 more files
```

This approach works for a single file. It fails spectacularly for multi-file changes.

## Why Scattered Checks Fail

### 1. Flag Removal Becomes a Treasure Hunt

When the flag expires, you must find and remove every check:

```bash
$ grep -r "bugfix.checkout_validation" src/
src/services/PaymentService.ts:    if (flags.isEnabled('bugfix.checkout_validation')) {
src/services/CartService.ts:    if (flags.isEnabled('bugfix.checkout_validation')) {
src/services/OrderService.ts:    if (flags.isEnabled('bugfix.checkout_validation')) {
src/components/Checkout.tsx:    if (flags.isEnabled('bugfix.checkout_validation')) {
src/hooks/useCheckout.ts:    if (flags.isEnabled('bugfix.checkout_validation')) {
src/utils/validateCheckout.ts:    if (flags.isEnabled('bugfix.checkout_validation')) {
... 15 more files
```

Miss one, and you have a bug. The missed check uses the old logic while everything else uses the new logic.

### 2. Easy to Miss One Check

With scattered checks, there is no single source of truth. Each file independently decides behavior. If you add a 16th file but forget the flag check, it always uses one path while the rest are toggleable.

### 3. Merge Conflicts Everywhere

When multiple developers work on the codebase, scattered flag checks create merge conflicts in unrelated files. Every file that touches the flagged logic becomes a conflict point.

### 4. Code Becomes Hard to Read

Conditional logic everywhere obscures the actual behavior:

```typescript
// What does this function actually do? Depends on 3 different flags.
async function processCheckout(cart: Cart) {
  const validation = flags.isEnabled('bugfix.checkout_validation')
    ? newValidation(cart)
    : oldValidation(cart);

  const pricing = flags.isEnabled('release.new_pricing')
    ? newPricing(cart)
    : oldPricing(cart);

  const payment = flags.isEnabled('experiment.payment_v2')
    ? newPayment(cart)
    : oldPayment(cart);

  // ... 200 more lines of similar conditionals
}
```

### 5. Testing Becomes Exponential

With N scattered flag checks, you theoretically have 2^N combinations. Even if you only test the planned states, scattered checks make it hard to verify complete coverage.

## The Solution: Branch by Abstraction

**Branch by Abstraction** is a pattern for managing large-scale code changes. Instead of scattering flag checks, you:

1. Define an abstraction (interface) for the affected behavior
2. Implement both versions (old and new) behind that interface
3. Create a factory with a **single flag check** that returns the correct implementation
4. Inject the implementation at construction time

**Result:** ONE flag check controls ALL affected code paths.

**References:**
- [Martin Fowler: Branch by Abstraction](https://martinfowler.com/bliki/BranchByAbstraction.html)
- [Harness: Branch by Abstraction with Feature Flags](https://www.harness.io/blog/branch-by-abstraction)

## Step-by-Step Pattern

### Step 1: Define the Abstraction (Interface)

Identify what behavior needs to change across multiple files. Create an interface that captures this behavior.

```typescript
// validation/CheckoutValidation.ts

export interface CheckoutValidation {
  validatePayment(payment: Payment): ValidationResult;
  validateCart(cart: Cart): ValidationResult;
  validateOrder(order: Order): ValidationResult;
}

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}
```

**Key insight:** The interface describes WHAT to do, not HOW to do it. All consuming code works with this interface, not specific implementations.

### Step 2: Implement Both Versions

Create two implementations of the interface: the old behavior and the new behavior.

```typescript
// validation/LegacyCheckoutValidation.ts

import { CheckoutValidation, ValidationResult } from './CheckoutValidation';

export class LegacyCheckoutValidation implements CheckoutValidation {
  validatePayment(payment: Payment): ValidationResult {
    // Original validation logic (has bugs)
    return { isValid: true };
  }

  validateCart(cart: Cart): ValidationResult {
    // Original cart validation (allows empty cart - bug)
    return { isValid: true };
  }

  validateOrder(order: Order): ValidationResult {
    // Original order validation
    return { isValid: order.items.length > 0 };
  }
}
```

```typescript
// validation/FixedCheckoutValidation.ts

import { CheckoutValidation, ValidationResult } from './CheckoutValidation';

export class FixedCheckoutValidation implements CheckoutValidation {
  validatePayment(payment: Payment): ValidationResult {
    // Fixed validation logic
    if (payment.amount <= 0) {
      return { isValid: false, error: 'Payment amount must be positive' };
    }
    return { isValid: true };
  }

  validateCart(cart: Cart): ValidationResult {
    // Fixed cart validation (rejects empty cart)
    if (cart.items.length === 0) {
      return { isValid: false, error: 'Cart cannot be empty' };
    }
    return { isValid: true };
  }

  validateOrder(order: Order): ValidationResult {
    // Fixed order validation with additional checks
    if (!order.shippingAddress) {
      return { isValid: false, error: 'Shipping address required' };
    }
    return { isValid: true };
  }
}
```

### Step 3: Create Factory with Single Flag Check

The factory contains the ONLY flag check. It decides which implementation to return.

```typescript
// factories/CheckoutValidationFactory.ts

import { FeatureFlagService } from '../services/featureFlags/FeatureFlagService';
import { CheckoutValidation } from '../validation/CheckoutValidation';
import { LegacyCheckoutValidation } from '../validation/LegacyCheckoutValidation';
import { FixedCheckoutValidation } from '../validation/FixedCheckoutValidation';

export class CheckoutValidationFactory {
  constructor(private flags: FeatureFlagService) {}

  create(): CheckoutValidation {
    // ONE flag check controls ALL affected code paths
    if (this.flags.isEnabled('bugfix.checkout_validation')) {
      return new FixedCheckoutValidation();
    }
    return new LegacyCheckoutValidation();
  }
}
```

**This is the key insight:** The flag check happens ONCE at construction time, not scattered throughout the codebase.

### Step 4: Inject at Construction Time

Services receive the validation instance via dependency injection. They have ZERO knowledge of the feature flag.

```typescript
// services/PaymentService.ts

import { CheckoutValidation } from '../validation/CheckoutValidation';

export class PaymentService {
  constructor(private validation: CheckoutValidation) {}

  async processPayment(payment: Payment): Promise<PaymentResult> {
    const result = this.validation.validatePayment(payment);

    if (!result.isValid) {
      throw new Error(result.error);
    }

    // Process payment...
    return { success: true };
  }
}
```

```typescript
// services/CartService.ts

import { CheckoutValidation } from '../validation/CheckoutValidation';

export class CartService {
  constructor(private validation: CheckoutValidation) {}

  async checkout(cart: Cart): Promise<CheckoutResult> {
    const result = this.validation.validateCart(cart);

    if (!result.isValid) {
      throw new Error(result.error);
    }

    // Process checkout...
    return { orderId: generateOrderId() };
  }
}
```

```typescript
// Application wiring (app startup or DI container)

import { CheckoutValidationFactory } from './factories/CheckoutValidationFactory';
import { PaymentService } from './services/PaymentService';
import { CartService } from './services/CartService';

// Factory reads flag once at startup
const validationFactory = new CheckoutValidationFactory(featureFlags);
const validation = validationFactory.create();

// Services receive the chosen implementation
const paymentService = new PaymentService(validation);
const cartService = new CartService(validation);
```

**Services are flag-agnostic.** They receive a `CheckoutValidation` and use it. They don't know or care whether it's legacy or fixed.

## Complete Example

Here is the full pattern for a bug fix spanning payment, cart, and order validation:

```typescript
// ===== 1. INTERFACE =====
// validation/CheckoutValidation.ts

export interface CheckoutValidation {
  validatePayment(payment: Payment): ValidationResult;
  validateCart(cart: Cart): ValidationResult;
  validateOrder(order: Order): ValidationResult;
}

// ===== 2. LEGACY IMPLEMENTATION =====
// validation/LegacyCheckoutValidation.ts

export class LegacyCheckoutValidation implements CheckoutValidation {
  validatePayment(payment: Payment): ValidationResult {
    // Bug: allows zero/negative amounts
    return { isValid: true };
  }

  validateCart(cart: Cart): ValidationResult {
    // Bug: allows empty cart
    return { isValid: true };
  }

  validateOrder(order: Order): ValidationResult {
    return { isValid: order.items.length > 0 };
  }
}

// ===== 3. FIXED IMPLEMENTATION =====
// validation/FixedCheckoutValidation.ts

export class FixedCheckoutValidation implements CheckoutValidation {
  validatePayment(payment: Payment): ValidationResult {
    if (payment.amount <= 0) {
      return { isValid: false, error: 'Amount must be positive' };
    }
    if (!payment.currency) {
      return { isValid: false, error: 'Currency required' };
    }
    return { isValid: true };
  }

  validateCart(cart: Cart): ValidationResult {
    if (cart.items.length === 0) {
      return { isValid: false, error: 'Cart cannot be empty' };
    }
    if (cart.total <= 0) {
      return { isValid: false, error: 'Cart total must be positive' };
    }
    return { isValid: true };
  }

  validateOrder(order: Order): ValidationResult {
    if (!order.shippingAddress) {
      return { isValid: false, error: 'Shipping address required' };
    }
    if (!order.billingAddress) {
      return { isValid: false, error: 'Billing address required' };
    }
    return { isValid: true };
  }
}

// ===== 4. FACTORY =====
// factories/CheckoutValidationFactory.ts

import { FeatureFlagService } from '../services/featureFlags/FeatureFlagService';

export class CheckoutValidationFactory {
  constructor(private flags: FeatureFlagService) {}

  create(): CheckoutValidation {
    // SINGLE FLAG CHECK
    if (this.flags.isEnabled('bugfix.checkout_validation')) {
      return new FixedCheckoutValidation();
    }
    return new LegacyCheckoutValidation();
  }
}

// ===== 5. CONSUMER (FLAG-AGNOSTIC) =====
// services/CheckoutOrchestrator.ts

export class CheckoutOrchestrator {
  constructor(private validation: CheckoutValidation) {}

  async processCheckout(cart: Cart, payment: Payment): Promise<Order> {
    // Uses validation without knowing which implementation
    const cartResult = this.validation.validateCart(cart);
    if (!cartResult.isValid) throw new Error(cartResult.error);

    const paymentResult = this.validation.validatePayment(payment);
    if (!paymentResult.isValid) throw new Error(paymentResult.error);

    const order = this.createOrder(cart, payment);

    const orderResult = this.validation.validateOrder(order);
    if (!orderResult.isValid) throw new Error(orderResult.error);

    return order;
  }

  private createOrder(cart: Cart, payment: Payment): Order {
    // Order creation logic
  }
}

// ===== 6. WIRING =====
// bootstrap.ts

const flags = new FirebaseFeatureFlags();
const validationFactory = new CheckoutValidationFactory(flags);
const validation = validationFactory.create();

const checkoutOrchestrator = new CheckoutOrchestrator(validation);
```

## When to Use This Pattern

### Use Branch by Abstraction When:

- Changes touch **3+ files** across different modules
- Same logical change applies to **multiple places**
- Bug fix has **multiple code paths** to modify
- Feature requires **coordinated behavior** across services
- You want **clean flag removal** later

### Do NOT Use When:

- **Single file change** - Simple `if/else` is fine
- **Simple UI toggle** - Component-level flag check is appropriate
- **A/B test on isolated component** - No need for abstraction
- **Kill switch** - Flag check at entry point is sufficient

**Rule of thumb:** If `grep -r "flagName"` would return more than 3 files, use Branch by Abstraction.

## Migration Checklist

Converting scattered checks to Branch by Abstraction:

### 1. Identify Affected Behavior

```bash
# Find all files with the flag
grep -r "my_flag_name" src/ --include="*.ts" --include="*.tsx"
```

List what behavior changes in each file. Look for common patterns.

### 2. Design the Interface

- What operations are affected?
- What inputs and outputs do they share?
- What contract should implementations follow?

### 3. Extract Legacy Implementation

- Copy existing logic into `Legacy*` class
- Ensure it implements the interface
- Keep behavior identical to current code

### 4. Create Fixed/New Implementation

- Implement the interface with new logic
- Include all bug fixes or new behavior
- Write tests for the new implementation

### 5. Create Factory

- Single flag check in factory
- Returns appropriate implementation
- Inject FeatureFlagService via constructor

### 6. Update Consumers

- Replace scattered flag checks with interface usage
- Inject implementation via constructor or provider
- Remove direct flag references from consumers

### 7. Wire at App Startup

- Create factory with flag service
- Call `factory.create()` once
- Pass implementation to all consumers

### 8. Verify

- Test both flag states (see [testing.md](./testing.md))
- Verify `grep -r "flagName"` returns only factory
- Run full test suite

## Cleanup: Removing the Flag

When the flag expires and you're ready to remove it:

### Step 1: Verify Rollout Complete

Confirm flag is 100% enabled for all users, stable for 7+ days.

### Step 2: Remove Factory Decision Logic

```typescript
// BEFORE
create(): CheckoutValidation {
  if (this.flags.isEnabled('bugfix.checkout_validation')) {
    return new FixedCheckoutValidation();
  }
  return new LegacyCheckoutValidation();
}

// AFTER
create(): CheckoutValidation {
  return new FixedCheckoutValidation();
}
```

### Step 3: Remove Legacy Implementation

Delete `LegacyCheckoutValidation.ts` and its test file.

### Step 4: Simplify or Keep Abstraction

**Option A: Keep abstraction** (recommended if useful)
- Interface remains for future flexibility
- Factory becomes simple constructor call
- Easy to add new implementations later

**Option B: Remove abstraction** (if over-engineered)
- Inline implementation directly in consumers
- Remove factory, interface, separate implementation
- Only if abstraction adds no value

### Step 5: Remove Flag Definition

Remove flag from `flags.ts` and Firebase console.

### Step 6: Update Tests

- Remove both-state tests
- Keep behavior tests for remaining implementation
- Update factory tests if factory remains

## Comparison: Scattered vs Abstraction

| Aspect | Scattered Checks | Branch by Abstraction |
|--------|-----------------|----------------------|
| Flag checks | N (one per file) | 1 (in factory) |
| Flag removal | Find all N occurrences | Update factory only |
| Missed check risk | High | None |
| Merge conflicts | Frequent | Rare |
| Code readability | Degraded | Preserved |
| Testing | Complex (many locations) | Simple (interface + factory) |
| Refactoring | Difficult | Easy |

## Anti-Pattern: Partial Abstraction

Don't mix scattered checks with abstraction:

```typescript
// BAD: Factory exists, but services still check flag
class PaymentService {
  constructor(
    private validation: CheckoutValidation,
    private flags: FeatureFlagService // Why?
  ) {}

  process(payment: Payment) {
    // Uses abstraction
    const result = this.validation.validatePayment(payment);

    // But also checks flag directly - WRONG
    if (this.flags.isEnabled('bugfix.checkout_validation')) {
      this.logNewBehavior();
    }
  }
}
```

If services need the abstraction, they should ONLY use the abstraction. The flag check belongs in the factory, nowhere else.

---

**See also:**
- [Abstraction Layer](./abstraction-layer.md) - FeatureFlagService interface for factory injection
- [Testing Requirements](./testing.md) - Testing both flag states with MockFeatureFlags
- [Lifecycle Management](./lifecycle.md) - When and how to remove flags
