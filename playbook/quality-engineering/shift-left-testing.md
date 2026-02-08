# Shift-Left Testing

> Testing starts when coding starts, not when coding ends.

Shift-left testing moves quality verification earlier in the development cycle. Instead of writing code first and testing later, developers write tests during development as a core part of their workflow.

---

## Core Principle

**Traditional approach (shift-right):**
```
Code -> Code Review -> QE Testing -> Bug Found -> Fix -> Retest
```

**Shift-left approach:**
```
Write Test -> Code -> Self-Test -> Code Review -> QE Validation
```

The difference: bugs are caught before code leaves the developer's machine, not after it reaches QE.

---

## Developer Testing Responsibilities

| When | What | Why |
|------|------|-----|
| **Before writing code** | Understand acceptance criteria | Know what "done" looks like |
| **While writing code** | Write unit tests alongside implementation | Catch bugs immediately |
| **Before creating PR** | Run full test suite locally | Don't break the build |
| **Before PR submission** | Verify coverage meets thresholds | CI will fail anyway |
| **During code review** | Address test feedback promptly | Unblock reviewers |

### What Developers Test

Developers own these testing responsibilities:

- **Unit tests** - Individual functions and components
- **Integration tests** - Component interactions within a module
- **Edge cases** - Null, empty, boundary values
- **Error paths** - What happens when things fail
- **Feature flag states** - Both ON and OFF behavior

### What QE Tests

Quality Engineering focuses on:

- **End-to-end flows** - Complete user journeys
- **Cross-platform behavior** - iOS vs Android differences
- **Performance testing** - Load, stress, and responsiveness
- **Exploratory testing** - Finding unexpected issues
- **Release validation** - Final go/no-go verification

**Key distinction:** Developers verify the code works as intended. QE verifies the product works for users.

---

## Testing in Definition of Done

Every PR must meet these testing requirements before merge:

### Required for All PRs

- [ ] Unit tests written for new code
- [ ] All tests pass locally
- [ ] Coverage thresholds met (CI enforced)
- [ ] Edge cases tested

### Required for Feature PRs

- [ ] Integration tests for component interactions
- [ ] Feature flag states tested (ON and OFF)
- [ ] Manual verification on device

### Required for Bug Fixes

- [ ] Regression test added that fails without the fix
- [ ] Test proves the fix works

See [Definition of Done](../developer-workflow/definition-of-done.md) for the complete checklist.

---

## Coverage Enforcement Strategy

We use Jest coverage thresholds to enforce testing standards automatically.

### Global Minimum: 80%

All new code must achieve 80% coverage across:
- Statements
- Branches
- Functions
- Lines

```javascript
// jest.config.js
coverageThreshold: {
  global: {
    statements: 80,
    branches: 80,
    functions: 80,
    lines: 80
  }
}
```

### Critical Modules: 90%

High-risk modules require higher coverage:

| Module | Why Critical | Threshold |
|--------|--------------|-----------|
| Feature flags | Controls all releases | 90% |
| Authentication | Security boundary | 90% |
| Payment/Subscription | Financial impact | 90% |
| Data persistence | Data integrity | 90% |
| API clients | External dependencies | 90% |

```javascript
// Enforce per-path thresholds
coverageThreshold: {
  './src/services/feature-flags/**/*.ts': {
    statements: 90,
    branches: 90,
    functions: 90,
    lines: 90
  }
}
```

### Legacy Code: 60%

Legacy modules may have reduced thresholds:

- Maximum 60% threshold for legacy code
- Must document why in jest.config.js
- Must have plan to increase over time
- New code in legacy modules still requires 80%

```javascript
// Legacy exception with comment
'./src/legacy/**/*.js': {
  // Legacy: Will increase to 80% by Q3 2026
  statements: 60,
  branches: 60,
  functions: 60,
  lines: 60
}
```

---

## What Happens Without Shift-Left

When testing is deferred to "later":

| Stage | Impact |
|-------|--------|
| **Code review** | Reviewers can't verify behavior without tests |
| **CI pipeline** | Coverage check fails, PR blocked |
| **QE testing** | Bugs found that unit tests would catch |
| **Production** | Bug escapes, user impact, hotfix needed |
| **Next sprint** | Technical debt accumulates, velocity drops |

**Cost multiplier:** A bug caught in development costs 1x to fix. The same bug in production costs 10-100x (investigation, hotfix, rollback, incident response).

---

## Anti-Patterns

### "QE Will Catch It"

**The mindset:** "I don't need to test thoroughly, QE will find any bugs."

**The reality:**
- QE finds bugs later, when they're more expensive to fix
- QE time is spent catching preventable bugs instead of exploratory testing
- Release delays pile up waiting for bug fixes
- Developer loses context by the time bugs are reported

**The fix:** Treat your own code as guilty until tests prove it innocent.

### "Tests Slow Me Down"

**The mindset:** "Writing tests takes too long, I'll add them later."

**The reality:**
- "Later" never comes
- Debugging without tests takes longer than writing tests
- Refactoring without tests is risky
- Coverage check fails anyway, blocking your PR

**The fix:** Write tests as you code. The test is part of the feature, not an afterthought.

### "It's Just a Small Change"

**The mindset:** "This change is so small it doesn't need tests."

**The reality:**
- Small changes can have big impacts
- One-line changes have caused major outages
- Small changes compound into untested code paths

**The fix:** Every change needs verification. If it's truly small, the test is small too.

### "The Old Code Has No Tests"

**The mindset:** "This file has no tests, so I won't add any."

**The reality:**
- Someone has to start
- New code in legacy files still needs tests
- Coverage thresholds apply to your changes

**The fix:** Test what you touch. Leave the codebase better than you found it.

---

## Success Metrics

Track these metrics to measure shift-left effectiveness:

### Bug Escape Rate

```
Bug Escape Rate = (Bugs found in production / Total bugs found) x 100
```

**Target:** < 10% of bugs escape to production

Lower is better. This measures how effectively we catch bugs before release.

### Coverage Trend

Track coverage over time:

| Metric | Good | Warning | Action Needed |
|--------|------|---------|---------------|
| Global coverage | > 80% | 70-80% | < 70% |
| Critical module coverage | > 90% | 85-90% | < 85% |
| New code coverage | > 90% | 80-90% | < 80% |

### Bugs Found by Stage

Track where bugs are discovered:

| Stage | Target | Warning |
|-------|--------|---------|
| Development (unit tests) | > 60% | < 50% |
| Code review | 15-20% | - |
| QE testing | 15-20% | > 30% |
| Production | < 5% | > 10% |

---

## Getting Started

If you're new to shift-left testing:

1. **Start with the happy path** - Test that normal input produces expected output
2. **Add edge cases** - Empty, null, boundary values
3. **Test error handling** - What happens when things fail
4. **Run tests frequently** - After every significant change
5. **Check coverage before PR** - `npm test -- --coverage`

See [jest.config.example.js](../../jest.config.example.js) for recommended configuration.

---

## Related Documentation

- [Definition of Done](../developer-workflow/definition-of-done.md) - Complete quality checklist
- [jest.config.example.js](../../jest.config.example.js) - Example Jest configuration
- [Code Review Standards](../developer-workflow/code-review-standards.md) - Review expectations
