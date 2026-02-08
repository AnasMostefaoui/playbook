# Phase 5: Risk-Based QE - Research

**Researched:** 2026-02-08
**Domain:** Risk-based testing methodology, test levels, bug triage, shift-left testing, and QE workflow integration with trunk-based development
**Confidence:** HIGH

## Summary

Phase 5 transforms QE from a bottleneck (full regression restart on every bug fix) to an accelerator (risk-based testing of change + blast radius). This phase establishes a methodology where QE tests WHAT CHANGED plus its impact area, not the entire application repeatedly. The research confirms that risk-based testing combined with shift-left practices and proper test level ownership is the industry standard for high-velocity mobile teams.

The key insight is **blast radius isolation**: when a change is made, QE identifies which components, features, and user journeys are affected, then scopes testing to those areas only. Combined with automated smoke tests that run on every build (critical path coverage), manual exploratory testing becomes focused and efficient rather than exhaustive and repetitive.

This phase builds heavily on prior phases: feature flags (Phase 1) enable safe incomplete merges, CI gates (Phase 2) catch regressions automatically, developer workflow (Phase 3) establishes shift-left culture, and trunk-based development (Phase 4) provides continuous builds for QE instead of batch RC testing. The existing tools (Bugsnag, Sauce Labs, SonarQube) integrate directly with this methodology.

**Primary recommendation:** Implement risk-based testing methodology with: (1) blast radius analysis for every change, (2) automated smoke tests on critical paths, (3) clear test level ownership (developers own unit/integration, QE owns E2E/exploratory), (4) severity-based bug triage with release-blocking criteria from Phase 4, and (5) test coverage enforcement in CI using Jest thresholds and SonarQube quality gates.

## Standard Stack

This phase is primarily about **process and methodology**, building on existing tools. The team already has Bugsnag, Sauce Labs, and SonarQube.

### Core

| Tool/Practice | Version | Purpose | Why Standard |
|---------------|---------|---------|--------------|
| Jest | 29.x | Unit test runner with coverage | Already in React Native projects, coverage threshold enforcement |
| React Native Testing Library | 13.x | Component testing | Developer-friendly, encourages good testing practices |
| SonarQube | 10.x | Code quality and coverage gates | Already in team stack, provides quality gates |
| Sauce Labs | N/A | E2E test execution on real devices | Already in team stack, supports Appium/Detox |
| Bugsnag | N/A | Crash monitoring and release health | Already in team stack, tracks crash-free rate |

### Supporting

| Tool/Practice | Version | Purpose | When to Use |
|---------------|---------|---------|-------------|
| jest-native | Latest | Custom matchers for React Native | Declarative assertions on component state |
| Coverage Summary | N/A | LCOV format for SonarQube | Bridge Jest coverage to SonarQube analysis |
| Risk Matrix Template | N/A | Change impact assessment | Every PR and release to scope QE testing |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| SonarQube | Codecov/Coveralls | SonarQube already in stack, provides more than coverage |
| Jest thresholds | SonarQube-only gates | Jest thresholds are faster feedback (fail immediately) |
| Manual blast radius | AI-assisted impact analysis | AI tools emerging but not mature for mobile; start manual |

**No new tooling installation required** - this phase leverages existing tools (Jest, SonarQube, Sauce Labs, Bugsnag) with new processes.

## Architecture Patterns

### Recommended Playbook Structure

```
playbook/
├── quality-engineering/
│   ├── risk-based-testing.md        # Methodology, blast radius, scoping
│   ├── smoke-test-suite.md          # Critical paths, automation
│   ├── test-levels.md               # Unit/integration/E2E/exploratory ownership
│   ├── bug-triage-framework.md      # Severity, priority, release impact
│   └── shift-left-testing.md        # Developer testing responsibilities
```

### Pattern 1: Risk-Based Testing Methodology

**What:** Scope QE testing to change impact (what changed + blast radius) instead of full regression.

**When to use:** Every change, every release. This is the core methodology replacing full-regression-restart.

**Risk Matrix:**
```markdown
## Risk-Based Testing Scope

### Step 1: Identify Change
- What files/modules changed?
- What feature areas are touched?
- What user journeys involve these areas?

### Step 2: Assess Blast Radius
| Factor | Low Risk | Medium Risk | High Risk |
|--------|----------|-------------|-----------|
| Files changed | 1-5 | 6-20 | 20+ |
| Modules affected | 1 | 2-3 | 4+ |
| Shared components touched | None | Some | Core/common |
| User journeys impacted | 1 | 2-5 | 5+ |
| Data layer changes | None | Read | Write/Schema |

### Step 3: Define Test Scope
| Change Risk | Test Scope |
|-------------|------------|
| Low | Unit tests + affected component tests + smoke |
| Medium | Unit + integration + affected journey E2E + smoke |
| High | Unit + integration + full E2E suite + exploratory |

### Step 4: Document Scope
Every PR and release should document:
- [ ] What changed (files, features)
- [ ] Blast radius (affected areas)
- [ ] Test scope decision (with rationale)
- [ ] Test execution results
```

**Source:** [Curiosity Software - Isolate Your Testing Blast Radius](https://www.curiositysoftware.ie/blog/testing-too-big-isolate-your-testing-blast-radius)

### Pattern 2: Smoke Test Suite (Critical Path Coverage)

**What:** Automated tests covering critical user journeys that run on every build.

**When to use:** Every build, every PR merge. Non-negotiable baseline quality check.

**Critical Path Identification:**
```markdown
## Smoke Test Suite

### What Makes a Critical Path
- Features that would "embarrass you if broken in production"
- User journeys involving: authentication, payments, core value proposition
- Data-sensitive operations (anything that could cause data loss)

### Recommended Critical Paths (Adjust for Your App)
| Priority | Journey | Why Critical |
|----------|---------|--------------|
| P0 | App launch | Users can't do anything if app crashes on launch |
| P0 | Authentication | Users can't access app without sign-in |
| P0 | Primary feature (e.g., video playback) | Core value proposition |
| P0 | Payment/subscription | Revenue impact |
| P1 | User profile access | Common user action |
| P1 | Core navigation | Users must move through app |
| P1 | Data sync | User data integrity |

### Smoke Suite Characteristics
- Runs in < 10 minutes (fast feedback)
- 100% pass rate required for release
- Automated, no manual intervention
- Covers happy path only (edge cases in full E2E)
- Runs on representative device matrix (1 iOS, 1 Android minimum)

### When Smoke Fails
1. Block merge/release
2. Investigate immediately
3. Fix or revert
4. Never ship with failing smoke
```

**Source:** [Momentic - Mobile App Testing Best Practices](https://momentic.ai/blog/mobile-app-testing-best-practices)

### Pattern 3: Test Levels with Clear Ownership

**What:** Define who owns which test types and when they run.

**When to use:** Every team. Clear ownership prevents "not my job" gaps.

**Test Pyramid for Mobile:**
```markdown
## Test Levels and Ownership

### The Pyramid
```
        /\
       /  \  E2E (Smoke + Journey)    <- QE owns
      /----\
     /      \  Integration            <- Shared (Dev + QE)
    /--------\
   /          \  Unit                 <- Developers own
  /------------\
```

### Level Definitions

#### Unit Tests (Developer Owned)
- **What:** Individual functions, hooks, pure logic
- **Tools:** Jest, React Native Testing Library
- **Coverage Target:** 80% on new code (SonarQube gate)
- **Run When:** Pre-commit, PR CI
- **Owner:** Developer who wrote the code

#### Integration Tests (Shared Ownership)
- **What:** Component interactions, API contracts, state management
- **Tools:** Jest + RNTL for components, MSW for API mocking
- **Coverage Target:** Key integrations, especially data flows
- **Run When:** PR CI, nightly
- **Owner:** Developers write, QE may add edge cases

#### E2E Tests (QE Owned)
- **What:** Complete user journeys on real/simulated devices
- **Tools:** Sauce Labs (Appium/Detox), Maestro
- **Coverage Target:** Top 10-20 critical journeys (Phase 6)
- **Run When:** Post-merge, pre-release, nightly
- **Owner:** QE team

#### Exploratory Testing (QE Owned)
- **What:** Unscripted testing for edge cases, UX issues
- **Scope:** Risk-based (blast radius of changes)
- **Run When:** Pre-release, for high-risk changes
- **Owner:** QE team
- **Output:** Bug reports, test case candidates for automation

### Ownership Matrix
| Activity | Developer | QE |
|----------|-----------|-----|
| Write unit tests | Primary | Review |
| Write integration tests | Primary | Contribute |
| Write E2E tests | Assist | Primary |
| Execute E2E suite | - | Primary |
| Exploratory testing | - | Primary |
| Triage failures | Own their tests | Own E2E failures |
```

**Source:** [Martin Fowler - The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html)

### Pattern 4: Bug Triage Framework

**What:** Consistent framework for assessing bug severity, priority, and release impact.

**When to use:** Every bug. Creates shared language and objective decisions.

**Framework:**
```markdown
## Bug Triage Framework

### Severity Levels (Technical Impact)
| Level | Name | Definition | Examples |
|-------|------|------------|----------|
| S0 | Blocker | App crash, data loss, security breach | Crash on launch, auth bypass |
| S1 | Critical | Core feature broken, no workaround | Video won't play, can't purchase |
| S2 | Major | Feature degraded, workaround exists | Slow playback, manual refresh needed |
| S3 | Minor | Cosmetic, edge case | Misaligned pixel, rare typo |

### Priority Levels (Business Urgency)
| Level | Name | Definition | Response |
|-------|------|------------|----------|
| P0 | Emergency | Ship-stopper, fix immediately | Drop everything, hotfix |
| P1 | High | Fix before next release | This sprint |
| P2 | Medium | Fix soon | Next sprint |
| P3 | Low | Fix when convenient | Backlog |

### Release Impact Assessment
| Question | Yes Impact | No Impact |
|----------|------------|-----------|
| Does it break a critical user journey? | Release blocker | Continue |
| Does it affect > 10% of users? | High priority | Assess further |
| Does it have a workaround? | Lower priority | Higher priority |
| Is it a regression from last release? | Higher priority | Assess further |

### Release-Blocking Criteria (from Phase 4)
| Severity | Allowed Count | Action |
|----------|---------------|--------|
| S0 (Blocker) | 0 | Must fix before release |
| S1 (Critical) | 0 | Must fix before release |
| S2 (Major) | Max 3 | Document in release notes |
| S3 (Minor) | Unlimited | Track for next release |

### Triage Process
1. QE discovers bug, logs with initial severity
2. Developer confirms reproduction, validates severity
3. Product/Lead confirms priority based on business impact
4. Severity + Priority determines response timeline
5. QE has VETO POWER on severity downgrades (Phase 4 decision)

### Anti-Pattern: Severity Gaming
- DON'T downgrade S1 to S2 just to meet release threshold
- QE veto ensures objective severity assessment
- Post-release review audits for gaming patterns
```

**Source:** [Quash - Bug Triage: Defect Priority vs Severity](https://quashbugs.com/blog/bug-triage-defect-priority-vs-severity), Prior decision 04-04

### Pattern 5: Shift-Left Testing

**What:** Developers write tests as part of feature development, not after.

**When to use:** Every feature, every bug fix. Quality is developer responsibility.

**Shift-Left Practices:**
```markdown
## Shift-Left Testing

### Core Principle
"Testing starts when coding starts, not when coding ends."

### Developer Testing Responsibilities
| Activity | When | What |
|----------|------|------|
| Write unit tests | During development | Cover new logic, edge cases |
| Run tests locally | Before PR | All unit + affected integration |
| Test both flag states | Before PR | Flag on AND off (from Phase 1) |
| Self-QE | Before PR | Manual check of feature works |

### What Developers Test
- Happy path works
- Edge cases handled (null, empty, boundary)
- Error states displayed correctly
- Feature flag on/off both work
- No regressions in affected areas

### What QE Tests
- Cross-feature interactions
- Full user journey completion
- Non-functional (performance, accessibility)
- Exploratory edge cases
- Device-specific behavior

### Definition of Done (Test Requirements)
From Phase 3, updated for QE integration:
- [ ] Unit tests written for new code
- [ ] Unit test coverage meets 80% threshold
- [ ] Both feature flag states tested (if applicable)
- [ ] Integration test added for new API/data flows
- [ ] Self-QE completed (manual verification)
- [ ] No regressions in blast radius areas

### What Happens Without Shift-Left
- QE finds basic bugs that unit tests should catch
- Longer feedback loops (days instead of minutes)
- Developer context switch when bugs found later
- QE bottleneck from preventable defects
```

**Source:** [IBM - What is Shift-Left Testing](https://www.ibm.com/think/topics/shift-left-testing)

### Pattern 6: Test Coverage Enforcement in CI

**What:** Automated coverage gates that fail builds below threshold.

**When to use:** Every PR. Prevents coverage erosion over time.

**Configuration:**
```javascript
// jest.config.js - Coverage thresholds
/** @type {import('jest').Config} */
const config = {
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
    // Stricter for critical modules
    './src/core/': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },
    // Allow lower for legacy code being refactored
    './src/legacy/': {
      branches: 60,
      functions: 60,
      lines: 60,
      statements: 60,
    },
  },
  coverageReporters: ['text', 'lcov', 'json-summary'],
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.test.{js,jsx,ts,tsx}',
    '!src/**/__tests__/**',
  ],
};

module.exports = config;
```

**Source:** [Jest Documentation - coverageThreshold](https://github.com/jestjs/jest/blob/main/docs/Configuration.md), Context7

### Pattern 7: QE Workflow Integration with Trunk-Based

**What:** QE tests continuous builds from main, not batch RC testing.

**When to use:** After trunk-based development is established (Phase 4).

**Workflow:**
```markdown
## QE in Trunk-Based Development

### Old Model (Full Regression Restart)
1. RC branch cut
2. QE starts full regression (1 week)
3. Bug found
4. Fix applied
5. QE RESTARTS from beginning
6. Repeat until no bugs (or exhaustion)

### New Model (Risk-Based Continuous)
1. Developer merges to main (feature flagged if needed)
2. Smoke tests run automatically
3. QE notified of change with blast radius
4. QE scopes testing to affected areas
5. Bug found? Fix merged, QE tests fix + blast radius only
6. Release branch cut when main passes criteria

### Daily QE Activities
| When | Activity |
|------|----------|
| Morning | Review overnight merges, assess blast radius |
| As merges happen | Receive automated smoke results |
| Focused time | Exploratory testing on high-risk changes |
| Pre-release | Verify release criteria (crash-free, bug counts) |

### Release Week QE Activities
| Day | Activity |
|-----|----------|
| T-2 (Cut day) | Verify main passes smoke, review open bugs |
| T-1 | Focused testing on last cherry-picks |
| T (Submit) | Final smoke verification, sign-off |

### Integration Points
- **Automated:** Smoke tests on every merge
- **Notification:** Slack alert on merge with change summary
- **Dashboard:** Release health (crash-free rate, bug counts)
- **Sign-off:** QE approval required before submission (Phase 4)
```

**Source:** [Testing Xperts - Quality Engineering Trends](https://www.testingxperts.com/blog/quality-engineering-trends), Phase 4 research

### Anti-Patterns to Avoid

- **Full regression on every change:** The problem this phase solves. Use risk-based scoping.
- **Testing without understanding blast radius:** Leads to either over-testing or under-testing.
- **Developers skipping tests:** Enforce with CI gates, not trust.
- **QE as final quality gate:** Quality is built in; QE validates, not creates.
- **Ignoring severity definitions:** Gaming severity undermines the entire triage process.
- **Manual smoke tests:** Critical paths must be automated for speed and consistency.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Coverage tracking | Custom scripts | Jest coverage + SonarQube | Integrated, maintained, industry standard |
| Test execution on devices | Local device farm | Sauce Labs | Already in stack, scales, maintained |
| Crash monitoring | Custom logging | Bugsnag | Already in stack, crash-free rate built-in |
| Coverage gates | Manual review | Jest thresholds + SonarQube gates | Automated, consistent, blocks bad code |
| Blast radius analysis | Spreadsheet | Code-based heuristics (future) | Start manual, automate when patterns emerge |

**Key insight:** The value is in the methodology and culture, not tooling. Use existing tools (Jest, SonarQube, Sauce Labs, Bugsnag) with documented processes.

## Common Pitfalls

### Pitfall 1: Risk Assessment Theater

**What goes wrong:** Team creates risk matrix but QE still tests everything "just to be safe."

**Why it happens:** Fear of missing bugs; old habits; unclear ownership.

**How to avoid:**
- Make blast radius assessment part of PR template
- Track testing scope vs actual bugs found
- Celebrate focused testing that catches bugs, not exhaustive testing

**Warning signs:** QE cycle time not decreasing; same full regression pattern with new labels.

### Pitfall 2: Smoke Suite Bloat

**What goes wrong:** Smoke suite grows from 10 tests to 100+ tests, runs 45 minutes.

**Why it happens:** "Just add one more test" mentality; fear of missing regressions.

**How to avoid:**
- Cap smoke suite at 10-minute runtime
- Quarterly smoke suite review
- Non-smoke tests go in nightly E2E suite

**Warning signs:** Smoke runtime increasing; developers skipping wait for smoke results.

### Pitfall 3: Coverage Threshold Gaming

**What goes wrong:** Developers write tests for coverage %, not for quality.

**Why it happens:** Threshold becomes checkbox; no review of test quality.

**How to avoid:**
- Review test quality in code review (do tests actually assert meaningful things?)
- Track mutation testing metrics (tests that actually catch bugs)
- Celebrate tests that caught real bugs

**Warning signs:** 80% coverage but bugs still escaping; tests with weak assertions.

### Pitfall 4: Shift-Left Lip Service

**What goes wrong:** Policy says shift-left, but developers still throw untested code over the wall.

**Why it happens:** Deadlines; "QE will catch it" mentality; no enforcement.

**How to avoid:**
- Enforce coverage thresholds in CI (already in Phase 2)
- Block PR merge without tests for new code
- Include "self-QE" in Definition of Done

**Warning signs:** QE finding bugs that unit tests should catch; increasing bug density.

### Pitfall 5: Severity Definition Drift

**What goes wrong:** S1 bugs get marked S2 to meet release criteria.

**Why it happens:** Pressure to release; subjective definitions; no oversight.

**How to avoid:**
- QE veto power on severity downgrades (Phase 4 decision)
- Objective severity definitions with examples
- Post-release audits for severity accuracy

**Warning signs:** Spike in S3 bugs; user complaints about "known issues."

### Pitfall 6: QE-Developer Tension

**What goes wrong:** QE feels like police; developers feel nagged.

**Why it happens:** QE owns quality alone; adversarial relationship.

**How to avoid:**
- Shared ownership model (developers own unit/integration)
- QE partners with developers, not gates them
- Celebrate quality wins together

**Warning signs:** QE frustration in retros; developers avoiding QE feedback.

## Code Examples

### Jest Coverage Threshold Configuration

```javascript
// jest.config.js
// Source: Context7 - Jest documentation
/** @type {import('jest').Config} */
const config = {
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

  // Coverage thresholds - CI fails if not met
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
    // Critical modules require higher coverage
    './src/core/FeatureFlagService/': {
      branches: 95,
      functions: 95,
      lines: 95,
      statements: 95,
    },
    './src/features/auth/': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },
  },
};

module.exports = config;
```

### GitHub Actions CI with Coverage Enforcement

```yaml
# .github/workflows/test.yml
name: Test and Coverage

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run tests with coverage
        run: npm test -- --coverage --ci
        # Jest will fail if coverage thresholds not met

      - name: Upload coverage to SonarQube
        if: success()
        run: |
          # SonarQube picks up LCOV report
          npx sonar-scanner \
            -Dsonar.javascript.lcov.reportPaths=coverage/lcov.info \
            -Dsonar.qualitygate.wait=true
        env:
          SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}

      - name: Comment coverage on PR
        if: github.event_name == 'pull_request'
        uses: actions/github-script@v7
        with:
          script: |
            const fs = require('fs');
            const summary = JSON.parse(fs.readFileSync('coverage/coverage-summary.json'));
            const { lines, branches, functions, statements } = summary.total;

            await github.rest.issues.createComment({
              owner: context.repo.owner,
              repo: context.repo.repo,
              issue_number: context.issue.number,
              body: `## Coverage Report

              | Metric | Coverage |
              |--------|----------|
              | Lines | ${lines.pct}% |
              | Branches | ${branches.pct}% |
              | Functions | ${functions.pct}% |
              | Statements | ${statements.pct}% |

              Threshold: 80% required on new code.`
            });
```

### SonarQube Quality Gate Configuration

```json
// sonar-project.properties example
sonar.projectKey=mobile-app
sonar.projectName=Mobile App
sonar.sources=src
sonar.tests=__tests__,src/**/__tests__
sonar.javascript.lcov.reportPaths=coverage/lcov.info

// Quality gate conditions (configured in SonarQube UI)
// - Coverage on new code >= 80%
// - No new bugs (reliability)
// - No new vulnerabilities (security)
// - No new code smells above threshold
// - Duplicated lines on new code <= 3%
```

### React Native Testing Library Component Test

```typescript
// src/components/VideoPlayer/__tests__/VideoPlayer.test.tsx
// Source: Context7 - React Native Testing Library
import { render, screen, userEvent } from '@testing-library/react-native';
import { VideoPlayer } from '../VideoPlayer';

describe('VideoPlayer', () => {
  const user = userEvent.setup();

  it('should display play button when paused', () => {
    render(<VideoPlayer url="test.mp4" />);

    expect(screen.getByRole('button', { name: 'Play' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Pause' })).not.toBeOnTheScreen();
  });

  it('should toggle to pause when play pressed', async () => {
    render(<VideoPlayer url="test.mp4" />);

    await user.press(screen.getByRole('button', { name: 'Play' }));

    expect(screen.getByRole('button', { name: 'Pause' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Play' })).not.toBeOnTheScreen();
  });

  it('should handle loading state', async () => {
    render(<VideoPlayer url="test.mp4" />);

    // Initially loading
    expect(screen.getByTestId('loading-indicator')).toBeOnTheScreen();

    // After load completes
    expect(await screen.findByRole('button', { name: 'Play' })).toBeOnTheScreen();
    expect(screen.queryByTestId('loading-indicator')).not.toBeOnTheScreen();
  });
});
```

### PR Template with Risk Assessment

```markdown
<!-- .github/PULL_REQUEST_TEMPLATE/feature.md -->
## Description
<!-- What does this PR do? -->

## Risk Assessment

### Files Changed
- [ ] 1-5 files (Low)
- [ ] 6-20 files (Medium)
- [ ] 20+ files (High)

### Blast Radius
<!-- Which areas of the app are affected? -->
- Modules affected:
- User journeys impacted:
- Shared components touched:

### Risk Level
- [ ] Low - Unit tests + smoke suite sufficient
- [ ] Medium - Need integration tests + affected journey E2E
- [ ] High - Full E2E suite + exploratory testing needed

### Testing Done
- [ ] Unit tests added/updated
- [ ] Integration tests added (if applicable)
- [ ] Self-QE completed (manual verification)
- [ ] Both feature flag states tested (if applicable)

### QE Notes
<!-- Any specific areas for QE to focus on -->

## Checklist
- [ ] Coverage threshold met (80% minimum)
- [ ] No new S0/S1 bugs introduced
- [ ] Smoke tests passing
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Full regression on RC | Risk-based testing on continuous builds | Mainstream by 2020 | 70%+ reduction in QE cycle time |
| QE finds all bugs | Shift-left: developers find most bugs | Established | Earlier feedback, lower fix cost |
| Manual smoke tests | Automated critical path suite | Established | Consistent, fast, reliable |
| Subjective bug severity | Documented severity framework | Established | Objective triage, fewer debates |
| Coverage as metric only | Coverage gates in CI | 2018+ | Prevents erosion, enforces quality |
| Batch QE on RC | Continuous QE on trunk | With trunk-based adoption | Faster releases, less rework |

**Current trends (2026):**
- AI-assisted test case generation (still emerging for mobile)
- Risk-based test selection using ML (analyzing which tests to run based on change)
- Shift-left and shift-right hybrid: test early AND monitor in production
- Quality engineering (not just assurance): QE influences design, not just validates output
- Service-level indicators for mobile: crash-free rate, startup time, API latency

**Deprecated/outdated:**
- Full regression restart: Creates bottleneck, doesn't catch more bugs
- QE as final gate: Quality must be built in, not tested in
- Manual smoke testing: Too slow, inconsistent, doesn't scale
- Coverage without thresholds: Metric without enforcement is theater

## Open Questions

1. **Blast Radius Automation**
   - What we know: Manual blast radius assessment works, can be documented
   - What's unclear: How to automate impact analysis (which tests to run for which changes)
   - Recommendation: Start manual; consider tools like Launchable in Phase 6

2. **Smoke Suite Scope**
   - What we know: Critical paths should be automated
   - What's unclear: Exact user journeys for this team's app
   - Recommendation: QE and product identify top 10 critical paths in planning

3. **Coverage Threshold Calibration**
   - What we know: 80% is industry standard for new code
   - What's unclear: Team's current coverage baseline
   - Recommendation: Measure current coverage, set realistic starting threshold, ramp to 80%

4. **QE Capacity for Continuous Testing**
   - What we know: Risk-based testing reduces scope
   - What's unclear: QE team capacity for daily change assessment
   - Recommendation: Start with high-risk changes only; expand as capacity builds

5. **Integration with Sauce Labs**
   - What we know: Team uses Sauce Labs for E2E
   - What's unclear: Current E2E suite coverage and runtime
   - Recommendation: Audit existing E2E suite; identify smoke candidates

## Sources

### Primary (HIGH confidence)
- [Martin Fowler - The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) - Test level ownership, proportions, anti-patterns
- [Jest Documentation - coverageThreshold](https://github.com/jestjs/jest/blob/main/docs/Configuration.md) - Coverage enforcement configuration (Context7)
- [React Native Testing Library](https://github.com/callstack/react-native-testing-library) - Component testing patterns (Context7)
- [SonarQube - Quality Gates](https://docs.sonarsource.com/sonarqube-server/10.8/instance-administration/analysis-functions/quality-gates) - 80% coverage on new code standard
- [IBM - What is Shift-Left Testing](https://www.ibm.com/think/topics/shift-left-testing) - Shift-left principles and developer involvement

### Secondary (MEDIUM confidence)
- [Curiosity Software - Isolate Your Testing Blast Radius](https://www.curiositysoftware.ie/blog/testing-too-big-isolate-your-testing-blast-radius) - Blast radius methodology
- [Quash - Bug Triage: Defect Priority vs Severity](https://quashbugs.com/blog/bug-triage-defect-priority-vs-severity) - Mobile-specific bug triage
- [Momentic - Mobile App Testing Best Practices](https://momentic.ai/blog/mobile-app-testing-best-practices) - 2026 mobile testing patterns
- [Testing Xperts - Quality Engineering Trends 2026](https://www.testingxperts.com/blog/quality-engineering-trends) - QE integration with CI/CD
- [Sauce Labs - Test Automation Pyramid](https://saucelabs.com/resources/blog/mobile-automated-testing-pyramid) - Mobile-specific pyramid

### Tertiary (LOW confidence)
- Various blog posts on shift-left implementation
- Community discussions on coverage thresholds

## Metadata

**Confidence breakdown:**
- Risk-based methodology: HIGH - Well-documented pattern, multiple credible sources
- Test levels and ownership: HIGH - Martin Fowler's test pyramid is industry standard
- Bug triage framework: HIGH - Established patterns, adapted for mobile from prior decisions
- Coverage enforcement: HIGH - Jest and SonarQube documentation verified (Context7)
- Shift-left testing: HIGH - IBM and multiple sources agree on principles
- QE workflow integration: MEDIUM - Logical extension of trunk-based, needs team validation

**Research date:** 2026-02-08
**Valid until:** 2026-04-08 (60 days - methodology is stable, tools may update)
