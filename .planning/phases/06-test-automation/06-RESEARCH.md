# Phase 6: Test Automation - Research

**Researched:** 2026-02-08
**Domain:** E2E testing frameworks (Maestro/Detox), visual regression testing, device matrix testing, flaky test management for React Native mobile apps
**Confidence:** HIGH

## Summary

Phase 6 implements the test automation infrastructure defined by Phase 5's risk-based methodology. This phase focuses on expanding E2E test coverage, evaluating testing frameworks, establishing visual regression testing, and defining device matrix testing strategies. The research evaluates Maestro vs Detox for E2E testing, identifies visual regression tools suitable for React Native, and documents best practices for device matrix testing and flaky test management.

The key insight is **framework selection impacts velocity**: Maestro offers faster setup and lower maintenance with YAML-based declarative tests accessible to QA teams, while Detox provides deeper React Native integration with automatic synchronization for JavaScript-oriented developer teams. Both integrate with the team's existing Sauce Labs infrastructure through Appium, but Maestro also offers its own cloud service.

This phase builds on Phase 5's decisions: P0 journeys (app launch, authentication, video playback, payment) should be the first automated E2E tests; smoke suite runtime is capped at 10 minutes; developers own unit/integration tests while QE owns E2E/exploratory; coverage targets are 80% global, 90% for critical modules.

**Primary recommendation:** Evaluate both Maestro and Detox through proof-of-concept implementations on 2-3 critical user journeys. Document trade-offs based on team's actual experience (setup time, maintenance burden, CI integration, test authoring speed). Use React Native Owl or App Percy for visual regression testing. Define device matrix based on analytics data with tiered coverage (Tier 1: most popular devices for smoke, Tier 2: broader coverage for nightly).

## Standard Stack

This phase evaluates E2E frameworks and adds visual regression testing to the existing stack.

### Core (E2E Framework Options)

| Framework | Version | Purpose | Why Consider |
|-----------|---------|---------|--------------|
| **Maestro** | Latest | E2E testing with YAML flows | Fast setup, low maintenance, QA-accessible syntax, built-in tolerance to flakiness |
| **Detox** | 20.x | E2E testing for React Native | Deep RN integration, automatic synchronization, JavaScript-native for developers |

### Supporting

| Tool | Version | Purpose | When to Use |
|------|---------|---------|-------------|
| React Native Testing Library | 13.x | Component/unit testing | Developer-owned unit and integration tests |
| Jest | 29.x | Test runner with coverage | Unit and integration tests with coverage enforcement |
| React Native Owl | 1.5.0 | Visual regression testing | Lightweight visual testing, Detox-inspired API |
| App Percy (BrowserStack) | N/A | Visual regression testing | Enterprise-grade visual testing with AI diff analysis |
| Sauce Labs | N/A | Device cloud for E2E execution | Already in stack, supports Appium/Maestro/Detox |
| MSW (Mock Service Worker) | 2.x | API mocking for integration tests | Isolated component tests with network mocking |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Maestro | Detox | Detox has deeper RN integration but higher setup complexity |
| Detox | Maestro | Maestro is simpler but less React Native-specific synchronization |
| Both | Appium | More general, less RN-optimized, higher maintenance |
| React Native Owl | App Percy | Percy has AI-powered diff but requires subscription |
| Sauce Labs | Maestro Cloud | Maestro Cloud simpler but team already has Sauce Labs |

**Framework Evaluation Required:** The team should run a proof-of-concept comparing Maestro and Detox on actual critical user journeys before committing to one framework.

## Architecture Patterns

### Recommended Playbook Structure

```
playbook/
├── test-automation/
│   ├── e2e-framework-evaluation.md    # Maestro vs Detox comparison, decision
│   ├── critical-user-journeys.md      # Top 10-20 journeys to automate
│   ├── visual-regression-testing.md   # Setup, tooling, workflow
│   ├── device-matrix.md               # Tiered device coverage strategy
│   └── flaky-test-management.md       # Detection, tracking, fixing strategies
```

### Pattern 1: E2E Framework Evaluation (Maestro vs Detox)

**What:** Structured comparison of Maestro and Detox to select the best E2E framework for the team.

**When to use:** Before committing to a framework. Invest 1-2 sprints in proof-of-concept.

**Evaluation Criteria:**

```markdown
## E2E Framework Evaluation

### Criteria Matrix

| Criteria | Weight | Maestro | Detox | Notes |
|----------|--------|---------|-------|-------|
| Setup time | HIGH | 5 min | 2-4 hours | Maestro: no app changes; Detox: native config required |
| Test authoring speed | HIGH | Fast (YAML) | Medium (JS) | YAML accessible to QA; JS familiar to devs |
| Synchronization reliability | HIGH | Good (smart waits) | Excellent (gray-box) | Detox has deeper RN integration |
| Maintenance burden | MEDIUM | Low | Medium | Detox requires native build updates |
| CI integration | HIGH | Excellent | Good | Both integrate; Maestro has dedicated cloud |
| Team familiarity | HIGH | QA-friendly | Dev-friendly | Consider who writes E2E tests |
| Cross-platform (WebViews) | MEDIUM | Excellent | Limited | Maestro handles WebViews well |
| Debugging experience | MEDIUM | Good (Studio) | Good | Both have debugging tools |

### Proof-of-Concept Requirements

Implement the same 3 user journeys in both frameworks:
1. App launch and authentication flow
2. Video playback (core feature)
3. Payment/subscription flow

Measure:
- Time to implement each journey
- Test stability over 10 runs
- CI pipeline integration effort
- Maintenance after simulated app change

### Decision Matrix

| Team Profile | Recommended Framework |
|--------------|----------------------|
| JavaScript-centric developers writing tests | Detox |
| QA team owns E2E, mixed technical levels | Maestro |
| Heavy WebView usage | Maestro |
| Performance-critical CI pipelines | Detox |
| Minimal setup/maintenance priority | Maestro |
| Deep React Native debugging needs | Detox |
```

**Source:** [Panto AI - Detox vs Maestro Comparison](https://www.getpanto.ai/blog/detox-vs-maestro), Context7 for both frameworks

### Pattern 2: Maestro Flow Structure

**What:** Declarative YAML-based E2E tests using Maestro.

**When to use:** If team selects Maestro as E2E framework.

**Example Flow:**

```yaml
# .maestro/flows/auth/login-flow.yaml
# Source: Context7 - Maestro Documentation

appId: com.example.app
name: Login Flow - Happy Path
tags:
  - smoke
  - auth
  - p0
env:
  TEST_USER: ${TEST_USER || "test@example.com"}
  TEST_PASS: ${TEST_PASS || "testpass123"}
---
- launchApp:
    clearState: true

- assertVisible: "Welcome"

- tapOn: "Sign In"

- tapOn:
    id: "email_input"
- inputText: ${TEST_USER}

- tapOn:
    id: "password_input"
- inputText: ${TEST_PASS}

- tapOn: "Login"

- assertVisible:
    text: "Dashboard"
    enabled: true

- takeScreenshot: login-success
```

```yaml
# .maestro/flows/video/playback-flow.yaml
appId: com.example.app
name: Video Playback - P0 Journey
tags:
  - smoke
  - video
  - p0
---
- runFlow: ../auth/login-flow.yaml  # Reuse login

- tapOn: "Browse"

- tapOn:
    id: "video_thumbnail_0"

- assertVisible:
    id: "video_player"

- waitForAnimationToEnd

- assertVisible: "Now Playing"

- tapOn:
    id: "play_button"

- wait: 3000  # Wait for playback

- assertNotVisible: "Error"

- takeScreenshot: video-playing
```

**Flow Organization:**

```
.maestro/
├── flows/
│   ├── auth/
│   │   ├── login-flow.yaml
│   │   ├── logout-flow.yaml
│   │   └── signup-flow.yaml
│   ├── video/
│   │   ├── playback-flow.yaml
│   │   └── search-flow.yaml
│   ├── payment/
│   │   └── subscription-flow.yaml
│   └── smoke/
│       └── smoke-suite.yaml  # Runs critical P0 flows
├── config.yaml
└── scripts/
    └── setup.js
```

### Pattern 3: Detox Test Structure

**What:** JavaScript-based E2E tests using Detox with gray-box synchronization.

**When to use:** If team selects Detox as E2E framework.

**Example Test:**

```javascript
// e2e/auth/login.test.js
// Source: Context7 - Detox Documentation

describe('Login Flow', () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should login with valid credentials', async () => {
    // Navigate to login
    await expect(element(by.text('Welcome'))).toBeVisible();
    await element(by.text('Sign In')).tap();

    // Enter credentials
    await element(by.id('email_input')).typeText('test@example.com');
    await element(by.id('password_input')).typeText('testpass123');

    // Submit
    await element(by.text('Login')).tap();

    // Verify success - Detox auto-waits for animations/network
    await expect(element(by.text('Dashboard'))).toBeVisible();
  });

  it('should show error for invalid credentials', async () => {
    await element(by.text('Sign In')).tap();
    await element(by.id('email_input')).typeText('wrong@example.com');
    await element(by.id('password_input')).typeText('wrongpass');
    await element(by.text('Login')).tap();

    await expect(element(by.text('Invalid credentials'))).toBeVisible();
  });
});
```

```javascript
// e2e/video/playback.test.js
describe('Video Playback', () => {
  beforeAll(async () => {
    await device.launchApp();
    // Login first
    await element(by.text('Sign In')).tap();
    await element(by.id('email_input')).typeText('test@example.com');
    await element(by.id('password_input')).typeText('testpass123');
    await element(by.text('Login')).tap();
    await expect(element(by.text('Dashboard'))).toBeVisible();
  });

  it('should play video successfully', async () => {
    await element(by.text('Browse')).tap();
    await element(by.id('video_thumbnail_0')).tap();

    await expect(element(by.id('video_player'))).toBeVisible();
    await element(by.id('play_button')).tap();

    // Wait for playback indicator
    await waitFor(element(by.text('Now Playing')))
      .toBeVisible()
      .withTimeout(5000);

    await expect(element(by.text('Error'))).not.toBeVisible();
  });
});
```

**Test Organization:**

```
e2e/
├── auth/
│   ├── login.test.js
│   ├── logout.test.js
│   └── signup.test.js
├── video/
│   ├── playback.test.js
│   └── search.test.js
├── payment/
│   └── subscription.test.js
├── smoke/
│   └── smoke.test.js
├── jest.config.js
└── init.js
```

### Pattern 4: Visual Regression Testing

**What:** Automated detection of unintended UI changes through screenshot comparison.

**When to use:** For UI component changes, design system updates, and release validation.

**Option A: React Native Owl (Lightweight)**

```javascript
// owl.config.js
// Source: React Native Owl GitHub

module.exports = {
  ios: {
    device: 'iPhone 15 Pro',
  },
  android: {
    packageName: 'com.example.app',
  },
  report: {
    outputDir: './owl-output',
  },
  baseline: {
    directory: './owl-baseline',
  },
};
```

```javascript
// visual-tests/login.spec.js
import { takeScreenshot } from 'react-native-owl';

describe('Login Screen', () => {
  it('should match login screen baseline', async () => {
    await device.launchApp();
    const screenshot = await takeScreenshot('login-screen');
    expect(screenshot).toMatchBaseline();
  });

  it('should match error state baseline', async () => {
    await element(by.text('Login')).tap(); // Submit empty form
    const screenshot = await takeScreenshot('login-error-state');
    expect(screenshot).toMatchBaseline();
  });
});
```

**Option B: App Percy (Enterprise)**

```javascript
// Using App Percy with Appium/Detox
// Source: BrowserStack App Percy Documentation

import { percyScreenshot } from '@percy/appium-app';

describe('Visual Tests', () => {
  it('should capture login screen', async () => {
    await device.launchApp();
    await percyScreenshot('Login Screen');
  });

  it('should capture dashboard', async () => {
    // After login...
    await percyScreenshot('Dashboard', {
      fullPage: true,
    });
  });
});
```

**Visual Testing Strategy:**

```markdown
## Visual Regression Testing Strategy

### What to Test Visually
- [ ] Authentication screens (login, signup, password reset)
- [ ] Core navigation states
- [ ] Video player in different states (loading, playing, paused, error)
- [ ] Payment/subscription screens
- [ ] Settings screens
- [ ] Error states and empty states

### When to Run
| Trigger | Visual Tests |
|---------|--------------|
| PR | Component-level screenshots (changed components only) |
| Merge to main | Full visual suite |
| Pre-release | Full visual suite on device matrix |

### Handling Diffs
1. Review visual diffs in CI report
2. If intentional: Update baseline
3. If unintentional: File bug, block merge
4. Dynamic content: Use masking/ignoring regions

### Baseline Management
- Store baselines in git (small projects) or Percy cloud (large projects)
- Update baselines only through explicit PR approval
- Tag baselines with app version
```

### Pattern 5: Device Matrix Testing

**What:** Strategic selection of devices for testing based on user analytics and market data.

**When to use:** To maximize coverage while managing test execution time.

**Device Matrix Template:**

```markdown
## Device Matrix

### Data Sources
1. App analytics (actual user devices)
2. Market research (iOS/Android distribution)
3. Regional considerations (target markets)

### Tiered Coverage Strategy

#### Tier 1: Smoke Suite (10-minute cap)
| Platform | Device | OS Version | Rationale |
|----------|--------|------------|-----------|
| iOS | iPhone 15 Pro | iOS 18 | Latest flagship, iOS 18 at 88% adoption |
| Android | Samsung Galaxy S24 | Android 14 | Top Android flagship |
| Android | Samsung Galaxy A54 | Android 14 | Popular mid-range |

#### Tier 2: Nightly Regression
| Platform | Device | OS Version | Rationale |
|----------|--------|------------|-----------|
| iOS | iPhone 13 | iOS 17 | Large user base, older flagship |
| iOS | iPhone SE (3rd gen) | iOS 18 | Small screen edge case |
| Android | Google Pixel 8 | Android 15 | Latest Android, stock experience |
| Android | Samsung Galaxy A14 | Android 13 | Budget device, common in markets |
| Android | OnePlus 12 | Android 14 | Popular in specific regions |

#### Tier 3: Pre-Release Full Matrix
All Tier 1 + Tier 2, plus:
- Oldest supported iOS version
- Oldest supported Android version
- Tablet (iPad, Android tablet)
- Foldable (if applicable)

### Update Cadence
- Review device matrix quarterly
- Update when new major OS released
- Add devices based on crash reports (Bugsnag device data)

### Sauce Labs Configuration
\`\`\`json
{
  "platformName": "iOS",
  "appium:deviceName": "iPhone 15 Pro",
  "appium:platformVersion": "18.0",
  "appium:automationName": "XCUITest"
}
\`\`\`
```

**Source:** [Sauce Labs - How to Choose Mobile Devices for Testing](https://saucelabs.com/resources/blog/how-to-choose-mobile-devices-for-testing), [BrowserStack - Device Matrix Guide](https://www.browserstack.com/guide/device-matrix-for-mobile-app-testing)

### Pattern 6: Flaky Test Management

**What:** Systematic approach to detecting, tracking, and fixing flaky tests.

**When to use:** Continuously. Flakiness increased from 10% in 2022 to 26% in 2025.

**Flaky Test Framework:**

```markdown
## Flaky Test Management

### Detection
- Track test results over time (pass/fail history)
- Flag tests that fail inconsistently (e.g., fails 1 in 10 runs)
- Use CI tooling to auto-detect (e.g., jest --detectOpenHandles)

### Tracking
| Test Name | Flake Rate | Last Flake | Root Cause | Status |
|-----------|------------|------------|------------|--------|
| login.test.js:line42 | 15% | 2024-02-05 | Race condition | Investigating |
| video.test.js:line88 | 5% | 2024-02-01 | Network timeout | Fixed |

### Root Causes and Fixes

#### Race Conditions
**Symptom:** Test sometimes fails waiting for element
**Fix (Detox):**
\`\`\`javascript
// BAD: Implicit wait
await element(by.id('button')).tap();

// GOOD: Explicit wait
await waitFor(element(by.id('button'))).toBeVisible().withTimeout(5000);
await element(by.id('button')).tap();
\`\`\`

**Fix (Maestro):**
\`\`\`yaml
# Maestro has built-in smart waits, but can add explicit
- assertVisible:
    id: "button"
    timeout: 5000
- tapOn:
    id: "button"
\`\`\`

#### Test Data Pollution
**Symptom:** Test fails when run after other tests
**Fix:** Ensure test isolation
\`\`\`javascript
beforeEach(async () => {
  await device.reloadReactNative();
  // Clear async storage, reset state
});
\`\`\`

#### Network Dependencies
**Symptom:** Test fails on slow/unreliable network
**Fix:** Mock network calls for unit/integration; use retry for E2E
\`\`\`javascript
// Detox retry configuration
// .detoxrc.js
{
  testRunner: {
    retries: 2  // Retry failed tests up to 2 times
  }
}
\`\`\`

### Quarantine Process
1. Flaky test identified (fails > 5% of runs)
2. Mark as quarantined (exclude from blocking CI)
3. Create bug ticket with HIGH priority
4. Fix within current sprint
5. Validate fix (must pass 10 consecutive runs)
6. Remove from quarantine

### Metrics to Track
- Total flaky test count
- Time to fix (from detection to resolution)
- Tests currently quarantined
- Flake rate trend over time
```

**Source:** [Accel Q - Flaky Tests in 2026](https://www.accelq.com/blog/flaky-tests/), [Semaphore - How to Deal with Flaky Tests](https://semaphore.io/community/tutorials/how-to-deal-with-and-eliminate-flaky-tests)

### Pattern 7: System/Integration Testing

**What:** Tests that verify cross-feature interactions and API contracts.

**When to use:** For features that integrate multiple modules, API boundaries, state management.

**Example with RNTL + MSW:**

```typescript
// src/features/video/__tests__/VideoPlayerIntegration.test.tsx
// Source: Context7 - React Native Testing Library

import { render, screen, userEvent, waitFor } from '@testing-library/react-native';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { VideoPlayer } from '../VideoPlayer';
import { AuthProvider } from '../../auth/AuthProvider';

// Mock API responses
const server = setupServer(
  http.get('/api/videos/:id', ({ params }) => {
    return HttpResponse.json({
      id: params.id,
      title: 'Test Video',
      url: 'https://example.com/video.mp4',
      duration: 3600,
    });
  }),
  http.post('/api/playback/start', () => {
    return HttpResponse.json({ success: true });
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('Video Player Integration', () => {
  const user = userEvent.setup();

  it('should fetch video metadata and start playback tracking', async () => {
    render(
      <AuthProvider>
        <VideoPlayer videoId="123" />
      </AuthProvider>
    );

    // Loading state
    expect(screen.getByTestId('loading-spinner')).toBeOnTheScreen();

    // Loaded state
    await waitFor(() => {
      expect(screen.getByText('Test Video')).toBeOnTheScreen();
    });

    // Start playback
    await user.press(screen.getByRole('button', { name: 'Play' }));

    // Verify playback tracking was called
    await waitFor(() => {
      expect(screen.getByText('Playing')).toBeOnTheScreen();
    });
  });

  it('should handle API errors gracefully', async () => {
    server.use(
      http.get('/api/videos/:id', () => {
        return HttpResponse.json({ error: 'Not found' }, { status: 404 });
      })
    );

    render(
      <AuthProvider>
        <VideoPlayer videoId="nonexistent" />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Video not available')).toBeOnTheScreen();
    });
  });
});
```

### Anti-Patterns to Avoid

- **Testing framework lock-in without evaluation:** Don't commit to Maestro or Detox without proof-of-concept
- **Visual testing without baseline management:** Screenshots without version control become stale
- **Device matrix based on assumptions:** Use analytics data, not guesses
- **Ignoring flaky tests:** 26% flake rate (2025) erodes trust in tests; fix promptly
- **E2E tests for everything:** Unit tests are faster; E2E for critical journeys only
- **Manual device selection:** Document and automate device matrix choices
- **sleep() instead of waits:** Both Maestro and Detox have proper synchronization; use it

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| E2E test framework | Custom Appium wrapper | Maestro or Detox | Years of development, community support |
| Visual diff algorithm | Pixel comparison scripts | React Native Owl / Percy | Edge cases (animations, timing) are complex |
| Device cloud | Local device farm | Sauce Labs (already have) | Maintenance, scale, variety |
| Flaky test detection | Manual tracking | CI integration (Jest retry, Detox retry) | Automated detection is more reliable |
| Test data management | Ad-hoc cleanup | MSW for mocking, beforeEach reset | Isolation prevents pollution |
| Screenshot baseline storage | Git LFS for all | Percy cloud or versioned baseline folder | Scales better, handles dynamic content |

**Key insight:** E2E testing has significant framework investment. Use established tools (Maestro/Detox) rather than building on raw Appium.

## Common Pitfalls

### Pitfall 1: Premature Framework Commitment

**What goes wrong:** Team picks Maestro or Detox based on blog posts, then struggles with fit.

**Why it happens:** Framework choice seems obvious; proof-of-concept seems wasteful.

**How to avoid:**
- Invest 1-2 sprints in proof-of-concept with both frameworks
- Implement same 2-3 journeys in both
- Measure setup time, authoring speed, stability, CI integration
- Involve both developers and QA in evaluation

**Warning signs:** Framework chosen by one person without team input; no actual tests written before decision.

### Pitfall 2: Visual Testing Overload

**What goes wrong:** Team screenshots every screen, every state; baseline updates become constant.

**Why it happens:** "More coverage is better" mentality.

**How to avoid:**
- Start with critical screens only (auth, payment, errors)
- Mask dynamic content (timestamps, user-specific data)
- Run visual tests less frequently (nightly, not every PR)
- Use component-level visual tests for design system

**Warning signs:** Every PR needs baseline updates; visual tests always "known to fail."

### Pitfall 3: Device Matrix Explosion

**What goes wrong:** Team tests on 20+ devices; CI takes hours; no one waits for results.

**Why it happens:** Fear of device-specific bugs; no prioritization strategy.

**How to avoid:**
- Use analytics to identify top 3-5 devices (Tier 1)
- Run smoke on Tier 1 only (10-minute cap)
- Expand to Tier 2 for nightly
- Full matrix only for releases

**Warning signs:** Smoke suite takes > 30 minutes; developers skip waiting for results.

### Pitfall 4: Flaky Test Normalization

**What goes wrong:** Team accepts "it's just flaky" and re-runs failed tests until they pass.

**Why it happens:** Pressure to ship; fixing flakiness seems low priority.

**How to avoid:**
- Quarantine policy: flaky test removed from blocking CI within 24 hours
- Tracking dashboard: visibility into flake rate
- Sprint allocation: dedicate time to flaky test fixes
- Celebrate fixes: recognize stability improvements

**Warning signs:** "Just re-run it" is common advice; same tests fail repeatedly.

### Pitfall 5: E2E Test Duplication

**What goes wrong:** E2E tests repeat what unit tests already cover; suite grows unbounded.

**Why it happens:** Unclear test level ownership; "better safe than sorry."

**How to avoid:**
- Follow test pyramid: few E2E, more integration, most unit
- E2E tests critical journeys only (Phase 5 identified P0 journeys)
- Cap E2E suite at 50-200 tests covering key workflows
- Remove redundant E2E when unit coverage improves

**Warning signs:** E2E suite takes > 1 hour; many E2E tests for edge cases.

### Pitfall 6: CI Integration as Afterthought

**What goes wrong:** Tests work locally but fail or are slow in CI.

**Why it happens:** Local development prioritized; CI setup delayed.

**How to avoid:**
- Set up CI integration from day one of framework evaluation
- Test CI performance during proof-of-concept
- Include CI metrics in framework comparison
- Optimize for CI early (parallel execution, caching)

**Warning signs:** "It works on my machine"; CI times 3x local times.

## Code Examples

### Maestro CI Integration (GitHub Actions)

```yaml
# .github/workflows/e2e-maestro.yml
# Source: Context7 - Maestro GitHub Action

name: E2E Tests (Maestro)

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  e2e-ios:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build iOS app
        run: |
          cd ios && pod install
          xcodebuild -workspace App.xcworkspace \
            -scheme App \
            -configuration Debug \
            -destination 'generic/platform=iOS Simulator' \
            CONFIGURATION_BUILD_DIR=$PWD/build

      - name: Run Maestro tests
        uses: mobile-dev-inc/action-maestro-cloud@v1
        with:
          api-key: ${{ secrets.MAESTRO_CLOUD_API_KEY }}
          project-id: ${{ secrets.MAESTRO_PROJECT_ID }}
          app-file: ios/build/App.app
          flows: .maestro/flows/smoke/
```

### Detox CI Integration (GitHub Actions)

```yaml
# .github/workflows/e2e-detox.yml
# Source: Context7 - Detox Documentation

name: E2E Tests (Detox)

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  e2e-ios:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Install Detox CLI
        run: npm install -g detox-cli

      - name: Install applesimutils
        run: brew tap wix/brew && brew install applesimutils

      - name: Pod install
        run: cd ios && pod install

      - name: Build Detox
        run: detox build --configuration ios.sim.release

      - name: Run Detox tests
        run: detox test --configuration ios.sim.release --cleanup --retries 2

      - name: Upload test artifacts
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: detox-artifacts
          path: artifacts/
```

### Jest Coverage Configuration

```javascript
// jest.config.js
// Source: Context7 - Jest Documentation

/** @type {import('jest').Config} */
module.exports = {
  preset: 'react-native',

  // Coverage collection
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'json-summary'],
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.test.{js,jsx,ts,tsx}',
    '!src/**/__tests__/**',
    '!src/**/__mocks__/**',
  ],

  // Coverage thresholds (from Phase 5)
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
    // Critical modules require 90% (Phase 5 decision)
    './src/features/auth/': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },
    './src/features/video/': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },
    './src/features/payment/': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },
  },

  // Setup
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|react-native-.*)/)',
  ],
};
```

### React Native Testing Library Test

```typescript
// src/features/video/__tests__/VideoCard.test.tsx
// Source: Context7 - React Native Testing Library

import { render, screen, userEvent } from '@testing-library/react-native';
import { VideoCard } from '../VideoCard';

jest.useFakeTimers();

describe('VideoCard', () => {
  const user = userEvent.setup();

  const mockVideo = {
    id: '123',
    title: 'Test Video',
    thumbnail: 'https://example.com/thumb.jpg',
    duration: 3600,
  };

  it('should render video information', () => {
    render(<VideoCard video={mockVideo} onPress={jest.fn()} />);

    expect(screen.getByText('Test Video')).toBeOnTheScreen();
    expect(screen.getByText('1:00:00')).toBeOnTheScreen(); // Duration formatted
    expect(screen.getByLabelText('Video thumbnail')).toBeOnTheScreen();
  });

  it('should call onPress when tapped', async () => {
    const onPress = jest.fn();
    render(<VideoCard video={mockVideo} onPress={onPress} />);

    await user.press(screen.getByRole('button'));

    expect(onPress).toHaveBeenCalledWith(mockVideo);
  });

  it('should show loading state for thumbnail', () => {
    render(<VideoCard video={mockVideo} onPress={jest.fn()} />);

    expect(screen.getByTestId('thumbnail-loading')).toBeOnTheScreen();
  });
});
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Appium for all mobile testing | Maestro/Detox for RN-specific | 2022-2024 | Better synchronization, faster tests |
| Manual visual comparison | Automated visual regression | Mainstream by 2023 | Catches UI bugs before release |
| Test all devices equally | Tiered device matrix | Standard practice | Faster CI, focused coverage |
| Accept flaky tests | Quarantine and fix policy | 2024-2025 emphasis | 26% flake rate driving focus |
| E2E tests for everything | Test pyramid enforcement | Established | Faster feedback, less maintenance |
| Local device testing | Cloud device farms | Established | Scale, variety, CI integration |

**Current trends (2026):**
- AI-powered visual diff analysis (Percy, Applitools) reducing false positives
- ML-based flaky test prediction and auto-healing locators
- Low-code test authoring (Maestro YAML) accessible to QA teams
- Shift-left E2E: running on PR, not just post-merge

**Deprecated/outdated:**
- Raw Appium without framework layer: Too low-level, maintenance burden
- Manual visual testing: Doesn't scale, inconsistent
- Testing on emulators only: Real devices catch hardware-specific issues
- sleep() for synchronization: Both Maestro and Detox have proper waits

## Open Questions

1. **Framework Selection: Maestro vs Detox**
   - What we know: Both are viable; Maestro simpler, Detox deeper RN integration
   - What's unclear: Which fits THIS team better
   - Recommendation: Run proof-of-concept on 2-3 journeys with both; decide based on actual experience

2. **Visual Regression Tool Selection**
   - What we know: React Native Owl is lightweight; Percy is enterprise-grade
   - What's unclear: Team's tolerance for baseline management overhead
   - Recommendation: Start with React Native Owl (free, simple); upgrade to Percy if scale demands

3. **Device Matrix Population**
   - What we know: Tiered approach is best practice
   - What's unclear: What devices are in app's analytics
   - Recommendation: Pull analytics data; create Tier 1/2/3 based on actual user devices

4. **Sauce Labs vs Maestro Cloud Integration**
   - What we know: Team already has Sauce Labs; Maestro has own cloud
   - What's unclear: Which is better for Maestro tests specifically
   - Recommendation: If choosing Maestro, evaluate Maestro Cloud for tighter integration vs Sauce Labs for consistency with existing infra

5. **E2E Test Ownership During Transition**
   - What we know: QE owns E2E per Phase 5
   - What's unclear: Developer involvement in E2E test writing
   - Recommendation: QE leads E2E with developer assist; developers focus on unit/integration

## Sources

### Primary (HIGH confidence)
- [Context7 - Maestro Documentation](/mobile-dev-inc/maestro-docs) - Flow syntax, CI integration, commands
- [Context7 - Detox Documentation](/wix/detox) - Test structure, synchronization, configuration
- [Context7 - React Native Testing Library](/callstack/react-native-testing-library) - Component testing patterns
- [React Native Owl GitHub](https://github.com/FormidableLabs/react-native-owl) - Visual regression testing, v1.5.0 (Jan 2025)
- [Sauce Labs - How to Choose Mobile Devices](https://saucelabs.com/resources/blog/how-to-choose-mobile-devices-for-testing) - Device matrix strategy

### Secondary (MEDIUM confidence)
- [Panto AI - Detox vs Maestro](https://www.getpanto.ai/blog/detox-vs-maestro) - Framework comparison, setup complexity
- [QA Wolf - Best Mobile E2E Testing Frameworks 2025](https://www.qawolf.com/blog/the-best-mobile-e2e-testing-frameworks-in-2025-strengths-tradeoffs-and-use-cases) - Industry overview
- [BrowserStack - Device Matrix Guide](https://www.browserstack.com/guide/device-matrix-for-mobile-app-testing) - Tiered coverage strategy
- [BrowserStack - App Percy](https://www.browserstack.com/app-percy) - Visual testing platform
- [Accel Q - Flaky Tests in 2026](https://www.accelq.com/blog/flaky-tests/) - Flaky test management strategies
- [Jupiter Money - Choosing Maestro vs Detox](https://life.jupiter.money/choosing-between-maestro-and-detox-on-jupiter-qa-automation-7b94e6f8759d) - Real-world team evaluation

### Tertiary (LOW confidence)
- Various blog posts on visual regression tooling
- Community discussions on flaky test fixes

## Metadata

**Confidence breakdown:**
- E2E framework comparison (Maestro vs Detox): HIGH - Context7 documentation for both, multiple credible comparisons
- Visual regression testing: MEDIUM - React Native Owl verified; Percy documentation reviewed
- Device matrix strategy: HIGH - Multiple authoritative sources agree on tiered approach
- Flaky test management: HIGH - Well-documented patterns, industry consensus
- Sauce Labs integration: MEDIUM - Documentation reviewed but team-specific configuration needed
- System/integration testing: HIGH - Context7 for RNTL, standard patterns verified

**Research date:** 2026-02-08
**Valid until:** 2026-04-08 (60 days - frameworks evolving, but core patterns stable)
