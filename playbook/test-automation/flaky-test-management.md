# Flaky Test Management Policy

This document defines how to detect, track, quarantine, and fix flaky tests. Flaky tests erode trust in the test suite and waste developer time. Industry data shows flakiness rates rising (26% in 2025), making proactive management essential.

## Definition

A **flaky test** is one that produces inconsistent results without code changes:

- Passes sometimes, fails other times (e.g., fails 1 in 10 runs)
- Same code, same test, different outcomes
- Root cause is typically test implementation, not application bugs

**Industry Context:** Flake rates have increased from ~10% in 2022 to 26% in 2025. This is a growing problem across all testing levels.

## Detection Methods

### Automated Detection

| Method | Implementation | Trigger |
|--------|---------------|---------|
| **Pass/Fail History** | Track each test's results over 30 days | Test fails > 5% of runs |
| **Jest Retry Analysis** | `jest --detectOpenHandles` | Detect resource leaks |
| **CI Tooling** | Jest retry, Detox retries configuration | Auto-retry flags flaky tests |
| **Test Duration Variance** | Monitor execution time consistency | High variance indicates instability |

### Detection Thresholds

| Metric | Threshold | Classification |
|--------|-----------|----------------|
| Failure rate > 5% | Over 20 runs | Flaky |
| Failure rate > 20% | Over 10 runs | Severely flaky |
| Passes only after retry | Any occurrence | Potentially flaky |

## Flaky Test Tracking

Maintain a tracking table for all identified flaky tests:

| Test Name | Flake Rate | Last Flake | Root Cause | Owner | Status | Ticket |
|-----------|------------|------------|------------|-------|--------|--------|
| login.test.js:42 | 15% | 2026-02-05 | Race condition | @dev | Investigating | JIRA-123 |
| video.test.js:88 | 5% | 2026-02-01 | Network timeout | @dev | Fixed | JIRA-100 |
| payment.test.js:15 | 8% | 2026-02-07 | Test data pollution | @dev | Quarantined | JIRA-150 |

**Location:** Keep this table in a shared document (Confluence, Notion) or use CI tooling (e.g., Jest flaky test dashboard).

## Root Causes and Fixes

### Race Conditions

**Symptom:** Element not found intermittently, timing-dependent failures

**Detox Fix:**
```javascript
// BAD: Implicit wait (may not wait long enough)
await element(by.id('button')).tap();

// GOOD: Explicit wait with timeout
await waitFor(element(by.id('button')))
  .toBeVisible()
  .withTimeout(5000);
await element(by.id('button')).tap();
```

**Maestro Fix:**
```yaml
# Maestro has smart waits, but explicit timeout for reliability
- assertVisible:
    id: "button"
    timeout: 5000
- tapOn:
    id: "button"
```

### Test Data Pollution

**Symptom:** Test fails when run after other tests, passes in isolation

**Fix:** Ensure test isolation with proper setup/teardown
```javascript
beforeEach(async () => {
  await device.reloadReactNative();
  // Clear persistent state
  await AsyncStorage.clear();
  // Reset mock server state
  server.resetHandlers();
});
```

### Network Dependencies

**Symptom:** Timeouts on slow networks, inconsistent API responses

**Fixes:**
- **Unit/Integration tests:** Mock network with MSW
- **E2E tests:** Configure retries in framework

```javascript
// .detoxrc.js
{
  testRunner: {
    retries: 2  // Retry failed tests up to 2 times
  }
}
```

### Animation/Timing Issues

**Symptom:** Fails during animations, passes when animations disabled

**Fixes:**
```javascript
// Disable animations in test environment
await device.disableSynchronization();
// Or use explicit waits
await waitForAnimationToEnd();
```

### Shared State

**Symptom:** Order-dependent test failures

**Fix:** Each test creates its own state, never depends on other tests
```javascript
// BAD: Reusing state from previous test
it('should logout', async () => {
  // Assumes login from previous test
});

// GOOD: Self-contained test
it('should logout', async () => {
  await loginTestUser();  // Setup within test
  await performLogout();
  await verifyLoggedOut();
});
```

## Quarantine Policy

When a flaky test is identified, follow this workflow:

### Step 1: Identify (Day 0)

- Test fails > 5% of runs over 20 executions
- Or test fails inconsistently 3+ times in a week

### Step 2: Quarantine (Within 24 hours)

- Mark test as quarantined (exclude from blocking CI)
- Test still runs but failure doesn't block merges
- Create ticket with HIGH priority

**Jest Quarantine:**
```javascript
// Mark test as quarantined
describe.skip.flaky('Flaky Login Test', () => {
  // ...
});

// Or use Jest flag
it.failing('should handle race condition', async () => {
  // Known flaky test
});
```

**Detox Configuration:**
```javascript
// .detoxrc.js - skip quarantined tests
{
  testRunner: {
    args: {
      testPathIgnorePatterns: ['quarantine/']
    }
  }
}
```

### Step 3: Investigate (Sprint Start)

- Assign to developer within current sprint
- Identify root cause (race condition, data pollution, etc.)
- Document root cause in ticket

### Step 4: Fix (Within Sprint)

- Implement fix based on root cause patterns above
- Fix must address root cause, not just add retries

### Step 5: Validate (Before Removing from Quarantine)

- **Requirement:** Test must pass 10 consecutive runs
- Run locally 10 times: `for i in {1..10}; do npm test -- --testNamePattern="test name"; done`
- Or use CI validation job

### Step 6: Remove from Quarantine

- Remove skip/quarantine marker
- Merge fix with validation proof in PR
- Update tracking table status to "Fixed"

## Quarantine Timeline

| Stage | Maximum Time | Escalation |
|-------|-------------|------------|
| Identification to Quarantine | 24 hours | Blocking CI if not quarantined |
| Quarantine to Fix Start | Sprint start | Escalate to tech lead |
| Fix Start to Fix Complete | Current sprint | Split to next sprint with justification |
| Total in Quarantine | 2 weeks | Remove test if not fixable |

## Metrics to Track

Track these metrics weekly to monitor test suite health:

| Metric | Target | Current | Trend |
|--------|--------|---------|-------|
| Total Flaky Tests | 0 | - | - |
| Tests in Quarantine | < 5 | - | - |
| Average Time to Fix | < 5 days | - | - |
| Flake Rate (Overall) | < 2% | - | - |

### Dashboard Requirements

Consider using CI tooling or building a dashboard showing:

1. **Current quarantine count** - Tests currently quarantined
2. **Flake rate trend** - Weekly flake percentage over time
3. **Time to fix** - Average days from detection to resolution
4. **Top flaky tests** - Tests with highest failure rates

## Anti-Patterns to Avoid

### "Just Re-run It" Culture

**Problem:** Team accepts flaky tests as normal, re-runs CI until it passes.

**Impact:** Wastes time, erodes trust, delays releases.

**Solution:** Enforce quarantine policy, track re-run frequency.

### Ignoring Flaky Tests

**Problem:** Flaky tests marked as "known" but never fixed.

**Impact:** Quarantine grows, suite becomes unreliable.

**Solution:** 2-week maximum quarantine, remove if not fixed.

### No Visibility

**Problem:** Team doesn't know which tests are flaky or how many.

**Impact:** Cannot prioritize fixes, flakiness spreads.

**Solution:** Maintain tracking table, weekly metrics review.

### Retry as the Only Fix

**Problem:** Adding retries without fixing root cause.

**Impact:** Tests still flaky, just hidden; wastes CI time.

**Solution:** Retries are temporary; root cause fix required.

### Flaky Tests Blocking Releases

**Problem:** Known flaky tests prevent releases.

**Impact:** Release delays, pressure to skip testing.

**Solution:** Quarantine policy ensures flaky tests don't block.

## Related Documents

- [Device Matrix](./device-matrix.md) - Device-specific flakiness considerations
- [E2E Framework Evaluation](./e2e-framework-evaluation.md) - Framework-specific retry configuration
- [Unit Test Guide](./unit-test-guide.md) - Unit test isolation patterns
