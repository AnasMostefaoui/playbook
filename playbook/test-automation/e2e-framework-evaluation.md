# E2E Framework Strategy: Maestro Adoption for Shift-Left

**Status:** Decision Made
**Last Updated:** 2026-02-08
**Decision:** Adopt Maestro for developer-owned E2E; migrate from existing WDIO/CodeceptJS

## Executive Summary

After assessing the existing E2E infrastructure (`/tests` with CodeceptJS, `/__tests__/ui` with WebDriverIO), we recommend adopting **Maestro** for new E2E tests written by developers as part of shift-left testing.

**Key Insight:** Developers won't write tests if the framework is painful. The current 119/151 WIP tests in WebDriverIO indicate framework friction is blocking adoption.

## Current State Assessment

### Existing E2E Infrastructure

| Location | Framework | Status | Tests | Ownership |
|----------|-----------|--------|-------|-----------|
| `/tests` | CodeceptJS + Appium | Active | ~6 features (stable) | QA |
| `/__tests__/ui` | WebDriverIO + Appium | Active | 147 features (119 WIP) | QA |

**Problem:** Two parallel frameworks doing the same thing, high WIP rate indicates friction.

### Why Current Frameworks Block Shift-Left

| Barrier | Impact on Developers |
|---------|---------------------|
| 2-4 hour setup time | "I'll add a test later" (never happens) |
| Appium flakiness | Debugging takes longer than feature dev |
| TypeScript boilerplate | 50+ lines for simple test |
| Async/wait complexity | Race conditions, explicit waits |
| CI debugging | No visual tools, console logs only |

## Decision: Maestro for Developer-Owned E2E

### Why Maestro for Shift-Left

| Factor | Maestro Advantage |
|--------|-------------------|
| **Time to first test** | 10 min vs 2-4 hours |
| **Test authoring** | 5-10 min per flow |
| **Developer friction** | Low (YAML, no boilerplate) |
| **Debugging** | `maestro studio` visual tool |
| **Flakiness** | Built-in smart waits, low maintenance |
| **PR workflow** | Write YAML, push, CI runs |

### Developer Experience Comparison

**Maestro (proposed for developers):**
```yaml
# Complete test - no setup, no boilerplate
appId: com.aljazeera.mobile
---
- launchApp
- tapOn: "Watch"
- assertVisible: "Live"
- tapOn: "Live"
- assertVisible: "video-player"
```

**WebDriverIO (current):**
```typescript
import { expect } from '@wdio/globals';
import WatchScreen from '../screens/tabs/watch/watch-screen.mts';
import { waitForElement } from '../helpers/waits/wait.helpers.mts';

describe('Watch Tab', () => {
  before(async () => {
    await driver.launchApp();
  });

  it('should play live video', async () => {
    await waitForElement(WatchScreen.watchTab, 10000);
    await WatchScreen.watchTab.click();
    await expect(WatchScreen.liveButton).toBeDisplayed();
    await WatchScreen.liveButton.click();
    await waitForElement(WatchScreen.videoPlayer, 15000);
    await expect(WatchScreen.videoPlayer).toBeDisplayed();
  });
});
```

**Which one will a developer add when shipping a feature?**

## Migration Strategy

### Phase 1: Parallel Adoption (Now)

- **New features:** Developers write Maestro tests in `.maestro/flows/`
- **Legacy regression:** QA maintains WDIO in `/__tests__/ui/`
- **Deprecate immediately:** CodeceptJS in `/tests` (redundant)

### Phase 2: Coverage Transfer (Q2)

- Identify stable WDIO tests covering P0/P1 journeys
- Rewrite in Maestro (faster to rewrite than maintain)
- Verify coverage parity
- Reduce WDIO scope to edge cases only

### Phase 3: Full Transition (Q3-Q4)

- All P0/P1 journeys in Maestro
- WDIO for complex scenarios only (if any)
- Single E2E framework ownership

### Migration Timeline

| Milestone | Target | Criteria |
|-----------|--------|----------|
| Maestro smoke suite | Week 2 | 4 P0 journeys passing |
| 50% P1 coverage | Month 2 | 4/7 P1 journeys in Maestro |
| WDIO sunset decision | Month 3 | Evaluate remaining WDIO value |
| Full Maestro coverage | Month 6 | All 16 journeys automated |

## Framework Ownership Matrix

| Test Type | Framework | Owner | Trigger |
|-----------|-----------|-------|---------|
| P0 smoke (new) | Maestro | Developers | Every PR/merge |
| P1 regression (new) | Maestro | Developers | Nightly |
| Legacy regression | WDIO | QA | Nightly (sunset path) |
| Exploratory | Manual | QA | Release validation |

## CI Integration

### Maestro CI Setup

```yaml
# .github/workflows/e2e-smoke.yml
name: E2E Smoke Tests
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  maestro-smoke:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v4

      - name: Install Maestro
        run: |
          curl -Ls "https://get.maestro.mobile.dev" | bash
          echo "$HOME/.maestro/bin" >> $GITHUB_PATH

      - name: Build app
        run: npm run build:ios:debug

      - name: Run P0 smoke suite
        run: |
          maestro test .maestro/flows/smoke/ \
            --format junit \
            --output maestro-results.xml
        timeout-minutes: 10

      - name: Upload results
        uses: actions/upload-artifact@v4
        with:
          name: maestro-results
          path: maestro-results.xml
```

### Maestro Cloud (Optional)

For cloud device matrix testing:

```bash
# Upload to Maestro Cloud
maestro cloud --app-file app.apk .maestro/flows/smoke/

# With device matrix
maestro cloud \
  --app-file app.apk \
  --device "iPhone 15" \
  --device "Pixel 8" \
  .maestro/flows/
```

## Sauce Labs Consideration

**Current investment:** Both WDIO and CodeceptJS use Sauce Labs for cloud devices.

**Recommendation:**
- Continue Sauce Labs for legacy WDIO tests during transition
- Evaluate Maestro Cloud for new tests (simpler integration)
- Sunset Sauce Labs when WDIO is deprecated

| Scenario | Platform |
|----------|----------|
| Maestro smoke (PR) | Local simulator (fast) |
| Maestro nightly | Maestro Cloud (device matrix) |
| WDIO legacy | Sauce Labs (existing setup) |

## Success Metrics

### Developer Adoption

| Metric | Target | Measurement |
|--------|--------|-------------|
| Tests added with features | 80% of features | PR includes `.maestro/` changes |
| Time to add test | <15 min | Developer survey |
| Framework satisfaction | >8/10 | Quarterly survey |

### Test Quality

| Metric | Target | Current (WDIO) |
|--------|--------|----------------|
| Flake rate | <5% | Unknown (119 WIP suggests high) |
| P0 pass rate | 100% | N/A |
| WIP tests | 0% | 79% (119/151) |

### CI Performance

| Metric | Target |
|--------|--------|
| Smoke suite runtime | <3 min test execution |
| Total CI time (with build) | <10 min |
| Nightly suite runtime | <15 min |

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Maestro maturity concerns | Start with P0 only, validate before full adoption |
| Team learning curve | YAML is simpler than current stack |
| Sauce Labs investment | Gradual transition, use Maestro Cloud |
| Complex test scenarios | Keep WDIO for edge cases if needed |
| React Native quirks | Maestro has first-class RN support |

## Decision Record

**Decision:** Adopt Maestro for developer-owned E2E testing

**Date:** 2026-02-08

**Rationale:**
1. Current frameworks have high friction (119/151 WIP tests)
2. Shift-left requires developer-friendly tooling
3. Maestro's YAML simplicity enables developers to write tests
4. Built-in stability reduces flakiness debugging
5. Faster feedback loop (10 min vs current CI times)

**Trade-offs Accepted:**
- New framework to learn (mitigated by simpler syntax)
- Migration effort from WDIO (phased approach)
- Maestro Cloud cost (offset by Sauce Labs reduction)

**Alternatives Rejected:**
- **Detox:** Similar complexity to WDIO, not solving friction problem
- **Consolidate to WDIO:** Doesn't address developer adoption barrier
- **Keep both + add Maestro:** Three frameworks is maintenance hell

## Next Steps

1. [ ] Install Maestro locally: `brew install maestro`
2. [ ] Run `maestro studio` against dev build
3. [ ] Implement 4 P0 smoke flows in `.maestro/flows/smoke/`
4. [ ] Add Maestro to CI workflow
5. [ ] Document migration guide for existing WDIO tests
6. [ ] Communicate deprecation timeline for CodeceptJS

## References

- [Maestro Documentation](https://maestro.mobile.dev/)
- [Maestro Cloud](https://cloud.mobile.dev/)
- [Current WDIO Setup](/__tests__/ui/)
- [Current CodeceptJS Setup](/tests/)

---

*Decision Owner: Engineering Manager*
*Last Updated: 2026-02-08*
