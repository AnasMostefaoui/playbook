# Test Levels and Ownership

> Clear ownership at each test level prevents the "not my job" gap where bugs slip through.

## The Test Pyramid

The test pyramid represents the ideal distribution of tests by type. More tests at the base (unit), fewer at the top (E2E).

```
              /\
             /  \     E2E (Smoke + Journey)    <- QE owns
            /----\
           /      \   Integration              <- Shared (Dev + QE)
          /--------\
         /          \  Unit                    <- Developers own
        /------------\
```

### Why a Pyramid

| Level | Speed | Cost | Stability | Quantity |
|-------|-------|------|-----------|----------|
| Unit | Fast (ms) | Low | High | Many (70%) |
| Integration | Medium (s) | Medium | Medium | Some (20%) |
| E2E | Slow (min) | High | Lower | Few (10%) |

**Principle**: Catch as many bugs as possible at the lowest level. Each level up is slower, more expensive, and more flaky.

## Level Definitions

### Unit Tests (Developer Owned)

Unit tests verify individual functions, hooks, and pure logic in isolation.

| Aspect | Details |
|--------|---------|
| **What** | Individual functions, hooks, pure business logic |
| **Tools** | Jest, React Native Testing Library |
| **Coverage Target** | 80% on new code (SonarQube quality gate) |
| **Run When** | Pre-commit, PR CI |
| **Owner** | Developer who wrote the code |
| **Focus** | Business logic, data transformations, edge cases |

#### What to Unit Test

- Pure functions (data transformations, calculations)
- Custom hooks (state logic, side effects)
- Utility functions (formatting, validation)
- Component rendering logic (conditional displays)
- Redux/Zustand store logic

#### What NOT to Unit Test

- Third-party library internals
- Simple pass-through components
- Styling/layout (use visual regression instead)
- Implementation details (internal state)

#### Example Unit Test

```typescript
// src/utils/__tests__/formatDuration.test.ts
import { formatDuration } from '../formatDuration';

describe('formatDuration', () => {
  it('formats seconds under a minute', () => {
    expect(formatDuration(45)).toBe('0:45');
  });

  it('formats minutes and seconds', () => {
    expect(formatDuration(125)).toBe('2:05');
  });

  it('handles zero', () => {
    expect(formatDuration(0)).toBe('0:00');
  });

  it('pads single-digit seconds', () => {
    expect(formatDuration(63)).toBe('1:03');
  });
});
```

### Integration Tests (Shared Ownership)

Integration tests verify how components and systems work together.

| Aspect | Details |
|--------|---------|
| **What** | Component interactions, API contracts, state management |
| **Tools** | Jest + RNTL for components, MSW for API mocking |
| **Coverage Target** | Key integrations, especially data flows |
| **Run When** | PR CI, nightly |
| **Owner** | Developers write; QE may add edge cases |
| **Focus** | Component composition, API response handling |

#### What to Integration Test

- Component trees (parent-child interactions)
- API response handling (success, error, loading states)
- State management flows (actions through reducers to UI)
- Navigation flows between screens
- Form validation end-to-end

#### What NOT to Integration Test

- Individual component styling
- Third-party component behavior
- Full user journeys (that's E2E)

#### Example Integration Test

```typescript
// src/features/video/__tests__/VideoCard.integration.test.tsx
import { render, screen, userEvent } from '@testing-library/react-native';
import { rest } from 'msw';
import { setupServer } from 'msw/node';
import { VideoCard } from '../VideoCard';
import { VideoProvider } from '../VideoContext';

const server = setupServer(
  rest.get('/api/videos/:id', (req, res, ctx) => {
    return res(ctx.json({ id: '1', title: 'Test Video', duration: 120 }));
  })
);

beforeAll(() => server.listen());
afterAll(() => server.close());

describe('VideoCard integration', () => {
  it('fetches and displays video details', async () => {
    render(
      <VideoProvider>
        <VideoCard videoId="1" />
      </VideoProvider>
    );

    expect(screen.getByTestId('loading')).toBeOnTheScreen();

    await screen.findByText('Test Video');
    expect(screen.getByText('2:00')).toBeOnTheScreen();
  });

  it('handles API errors gracefully', async () => {
    server.use(
      rest.get('/api/videos/:id', (req, res, ctx) => {
        return res(ctx.status(500));
      })
    );

    render(
      <VideoProvider>
        <VideoCard videoId="1" />
      </VideoProvider>
    );

    await screen.findByText('Failed to load video');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeOnTheScreen();
  });
});
```

### E2E Tests (QE Owned)

E2E tests verify complete user journeys on real or simulated devices.

| Aspect | Details |
|--------|---------|
| **What** | Complete user journeys on real/simulated devices |
| **Tools** | Sauce Labs (Appium/Detox), Maestro |
| **Coverage Target** | Top 10-20 critical journeys (defined in Phase 6) |
| **Run When** | Post-merge, pre-release, nightly |
| **Owner** | QE team |
| **Focus** | End-to-end flows, cross-feature interactions |

#### What to E2E Test

- Critical user journeys (P0/P1 from smoke suite)
- Cross-feature interactions (login -> browse -> play -> subscribe)
- Device-specific behavior (iOS vs Android differences)
- Real network conditions (slow, offline, reconnect)
- Push notification flows

#### What NOT to E2E Test

- Every possible user flow (prioritize)
- Unit-testable logic (test at lower level)
- Edge cases better caught in unit/integration

#### E2E Test Categories

| Category | Purpose | Frequency |
|----------|---------|-----------|
| Smoke | Critical paths, release gate | Every merge |
| Journey | Common user flows | Nightly |
| Regression | Prevent known bugs | Weekly |
| Exploratory | Find new issues | Pre-release |

#### Example E2E Test (Maestro)

```yaml
# e2e/journeys/video-playback.yaml
appId: com.aljazeera.news
---
- launchApp
- tapOn: "Sign In"
- inputText:
    id: "email-input"
    text: "test@example.com"
- inputText:
    id: "password-input"
    text: "testpassword"
- tapOn: "Submit"
- assertVisible: "Welcome"
- tapOn: "Videos"
- tapOn:
    id: "video-card-0"
- assertVisible: "Video Player"
- tapOn: "Play"
- assertVisible: "Pause"
- extendedWaitUntil:
    visible: "Progress Bar"
    timeout: 10000
```

### Exploratory Testing (QE Owned)

Exploratory testing is unscripted, investigative testing to find issues automated tests miss.

| Aspect | Details |
|--------|---------|
| **What** | Unscripted testing for edge cases, UX issues |
| **Scope** | Risk-based (blast radius of changes) |
| **Run When** | Pre-release, for high-risk changes |
| **Owner** | QE team |
| **Output** | Bug reports, test case candidates for automation |

#### When to Do Exploratory Testing

- New features before release
- High-risk changes (per blast radius assessment)
- After significant refactoring
- When automated tests pass but something "feels off"

#### Exploratory Testing Charters

Rather than random clicking, use time-boxed charters:

```markdown
## Exploratory Testing Charter

**Feature:** Video playback with new buffering logic
**Time box:** 45 minutes
**Focus:** Edge cases around network transitions

### Areas to Explore
- Start video on WiFi, switch to cellular mid-playback
- Start video on cellular, enter WiFi mid-playback
- Play video, enter airplane mode, exit airplane mode
- Rapid play/pause during buffering
- Skip ahead during buffering

### Findings
| Issue | Severity | Notes |
|-------|----------|-------|
| | | |
```

#### Exploratory vs Automated

| Exploratory | Automated |
|-------------|-----------|
| Find new bugs | Prevent known bugs |
| Subjective issues (UX, "feels slow") | Objective issues (crashes, wrong data) |
| Creative, investigative | Repetitive, consistent |
| Human judgment required | Machine can execute |

## Ownership Matrix

Clear ownership prevents the "not my job" gap.

| Activity | Developer | QE |
|----------|-----------|-----|
| Write unit tests | **Primary** | Review |
| Write integration tests | **Primary** | Contribute edge cases |
| Write E2E tests | Assist (setup, hooks) | **Primary** |
| Execute E2E suite | - | **Primary** |
| Exploratory testing | - | **Primary** |
| Triage unit/integration failures | **Primary** | - |
| Triage E2E failures | Assist (debugging) | **Primary** |
| Define smoke suite scope | Input | **Primary** |
| Maintain test infrastructure | Shared | Shared |

### What "Primary" Means

- **Primary**: Responsible for creating, maintaining, and ensuring quality
- **Contribute**: May add tests, especially for edge cases
- **Assist**: Help when needed, not ongoing responsibility
- **Review**: Verify quality in code review, not authoring

### Escalation When Ownership is Unclear

When a bug falls between levels:

1. **Default to lower level**: If it can be caught by unit test, it should be
2. **QE has veto**: QE can push tests up to E2E if lower level is insufficient
3. **Developer escalation**: Developers can request E2E coverage for complex integrations
4. **Document decision**: Add to PR comments why this level was chosen

## Coverage Targets

Coverage targets prevent erosion while avoiding coverage theater.

### By Level

| Level | Target | Enforcement |
|-------|--------|-------------|
| Unit | 80% global, 90% critical modules | Jest thresholds, SonarQube gate |
| Integration | Key data flows (no hard %) | Code review |
| E2E | Top 10-20 critical journeys | QE audit |

### Critical Modules (90% Required)

From Phase 2 CI pipeline setup, these modules require 90% coverage:

- Feature flag service (`src/core/FeatureFlagService/`)
- Authentication (`src/features/auth/`)
- Payment/subscription (`src/features/subscription/`)
- Data layer (`src/data/`)

### How Coverage is Enforced

```javascript
// jest.config.js
module.exports = {
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
    './src/core/FeatureFlagService/': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },
    './src/features/auth/': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },
  },
};
```

### Coverage is Not a Goal

Coverage is a **floor**, not a **ceiling**. High coverage doesn't mean good tests.

| Good Coverage | Bad Coverage |
|---------------|--------------|
| Tests meaningful behavior | Tests implementation details |
| Catches real bugs | Exercises code without assertions |
| Readable, maintainable | Complex, brittle |
| Fast | Slow |

## Anti-Patterns

### The Inverted Pyramid (Ice Cream Cone)

```
        /------------\
       /              \  Many E2E tests (slow, flaky)
      /----------------\
     /                  \  Some integration
    /--------------------\
   /                      \  Few unit tests
  /------------------------\
```

**Problem**: Most bugs caught by slow, expensive, flaky E2E tests.

**Fix**: Push tests down. If E2E catches a bug, ask "could unit test have caught this?"

### "Not My Job" Gap

**Symptom**: QE finds basic logic bugs that unit tests should catch.

**Cause**: Developers assume QE will catch everything. QE can't test everything.

**Fix**: Clear ownership matrix. Enforce coverage thresholds. Block PR without tests.

### E2E for Everything

**Symptom**: 200+ E2E tests, 2-hour suite, 15% flake rate.

**Cause**: "E2E tests real behavior" mindset without understanding costs.

**Fix**: Strict E2E prioritization. Move non-critical journeys to nightly. Cap smoke suite.

### Skipping Exploratory Testing

**Symptom**: Automated tests pass, users find obvious bugs.

**Cause**: Over-reliance on automation. "If it passes, it works."

**Fix**: Scheduled exploratory testing. Time-boxed charters. Bug bash before release.

### Coverage Gaming

**Symptom**: 85% coverage but bugs still escaping.

**Cause**: Tests written to satisfy threshold, not catch bugs.

**Fix**: Review test quality in PRs. Track mutation testing. Ask "what bug does this prevent?"

## Test Infrastructure

### Recommended Tools by Level

| Level | Tool | Purpose |
|-------|------|---------|
| Unit | Jest | Test runner, assertions, coverage |
| Unit | React Native Testing Library | Component rendering |
| Unit | jest-native | Custom matchers for RN |
| Integration | MSW | API mocking |
| Integration | Jest | Test runner |
| E2E | Maestro | Fast, reliable mobile E2E |
| E2E | Sauce Labs | Real device cloud |
| E2E | Detox | Deep RN integration |
| All | SonarQube | Coverage gates, code quality |

### Running Tests

| Command | When | What Runs |
|---------|------|-----------|
| `yarn test` | Local development | Unit + integration |
| `yarn test --coverage` | Pre-commit, CI | Unit + integration with coverage |
| `yarn e2e:smoke` | Post-merge, pre-release | Smoke E2E suite |
| `yarn e2e:nightly` | Scheduled nightly | Full E2E suite |

### CI Integration

Tests run in the PR pipeline established in Phase 2:

```yaml
# .github/workflows/pr-checks.yml (from Phase 2)
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npm test -- --coverage --ci
        # Jest fails if coverage thresholds not met
```

## References

- **Phase 2 CI Pipeline**: Coverage threshold enforcement in GitHub Actions
- **Phase 5 Smoke Suite**: Critical path definitions for E2E prioritization
- **Phase 6 Test Automation**: Full E2E suite implementation
- **Martin Fowler - The Practical Test Pyramid**: https://martinfowler.com/articles/practical-test-pyramid.html

## Summary

| Level | Owner | Tools | Target | When |
|-------|-------|-------|--------|------|
| Unit | Developer | Jest, RNTL | 80% (90% critical) | Pre-commit, PR |
| Integration | Shared | Jest, MSW | Key data flows | PR, nightly |
| E2E | QE | Maestro, Sauce Labs | Top 10-20 journeys | Post-merge, pre-release |
| Exploratory | QE | Manual | Risk-based | Pre-release |
