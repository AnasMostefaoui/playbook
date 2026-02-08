# Unit Testing Guide

This guide documents unit testing patterns and best practices for React Native development using React Native Testing Library (RNTL).

## Testing Philosophy

### Core Principles

1. **Test behavior, not implementation**
   - Focus on what the component does, not how it does it
   - Tests should not break when refactoring internal details
   - If a user cannot observe a change, your test should not care about it

2. **Avoid testing internal state directly**
   - Never import internal functions just to test them
   - Test through the public API (props, events, rendered output)
   - If state changes should cause visible changes, test the visible changes

3. **Use accessible queries over testIDs where possible**
   - Prefer `getByRole`, `getByText`, `getByLabelText` over `getByTestId`
   - testIDs are a last resort when semantic queries are not available
   - Accessible queries ensure your app is accessible to all users

4. **Mock external dependencies, test internal logic**
   - Mock APIs, navigation, native modules
   - Test your business logic, not third-party libraries
   - Keep mocks simple and focused

## React Native Testing Library Patterns

### Basic Component Rendering

```typescript
import { render, screen } from '@testing-library/react-native';
import { VideoCard } from '../VideoCard';

describe('VideoCard', () => {
  it('renders video title', () => {
    render(<VideoCard title="Breaking News" duration={120} />);

    expect(screen.getByText('Breaking News')).toBeOnTheScreen();
  });
});
```

### Screen Queries

Use the right query based on your needs:

| Query Type | Use When | Example |
|------------|----------|---------|
| `getByText` | Element has specific visible text | `screen.getByText('Login')` |
| `getByRole` | Element has semantic role | `screen.getByRole('button')` |
| `getByLabelText` | Element has accessibility label | `screen.getByLabelText('Play video')` |
| `getByTestId` | No semantic way to query | `screen.getByTestId('video-player')` |
| `queryBy*` | Element may not exist | `screen.queryByText('Error')` |
| `findBy*` | Element appears asynchronously | `await screen.findByText('Loaded')` |

### User Interactions

Use `userEvent` for realistic user interactions:

```typescript
import { render, screen, userEvent } from '@testing-library/react-native';
import { LoginForm } from '../LoginForm';

describe('LoginForm', () => {
  it('submits credentials when form is filled', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();

    render(<LoginForm onSubmit={onSubmit} />);

    // Type into input fields
    await user.type(screen.getByLabelText('Email'), 'user@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');

    // Press submit button
    await user.press(screen.getByRole('button', { name: 'Login' }));

    expect(onSubmit).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'password123'
    });
  });
});
```

### Async Assertions with waitFor

```typescript
import { render, screen, waitFor } from '@testing-library/react-native';
import { VideoList } from '../VideoList';

describe('VideoList', () => {
  it('loads and displays videos', async () => {
    render(<VideoList categoryId="news" />);

    // Initially shows loading
    expect(screen.getByTestId('loading-spinner')).toBeOnTheScreen();

    // Wait for content to appear
    await waitFor(() => {
      expect(screen.getByText('Latest News')).toBeOnTheScreen();
    });

    // Loading should be gone
    expect(screen.queryByTestId('loading-spinner')).not.toBeOnTheScreen();
  });
});
```

### Timer-Based Behavior

```typescript
import { render, screen, act } from '@testing-library/react-native';
import { Countdown } from '../Countdown';

describe('Countdown', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('counts down from initial value', () => {
    render(<Countdown seconds={10} />);

    expect(screen.getByText('10')).toBeOnTheScreen();

    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(screen.getByText('9')).toBeOnTheScreen();
  });
});
```

## Test File Organization

### Directory Structure

```
src/features/video/
├── VideoCard.tsx
├── VideoPlayer.tsx
├── hooks/
│   └── useVideoPlayback.ts
└── __tests__/
    ├── VideoCard.test.tsx
    ├── VideoPlayer.test.tsx
    └── useVideoPlayback.test.ts
```

### Naming Conventions

- Test files: `ComponentName.test.tsx` or `ComponentName.test.ts`
- Test descriptions: Use "should" for behavior descriptions
- Describe blocks: Group by component or feature

```typescript
describe('VideoPlayer', () => {
  describe('when video is loading', () => {
    it('should display loading indicator', () => { ... });
    it('should disable play button', () => { ... });
  });

  describe('when video is ready', () => {
    it('should enable play button', () => { ... });
    it('should display video duration', () => { ... });
  });

  describe('when video fails to load', () => {
    it('should display error message', () => { ... });
    it('should show retry button', () => { ... });
  });
});
```

## Example Test Patterns

### Component Rendering Tests

```typescript
describe('VideoCard', () => {
  const mockVideo = {
    id: '123',
    title: 'Test Video',
    thumbnail: 'https://example.com/thumb.jpg',
    duration: 3600, // 1 hour in seconds
  };

  it('renders video information correctly', () => {
    render(<VideoCard video={mockVideo} onPress={jest.fn()} />);

    expect(screen.getByText('Test Video')).toBeOnTheScreen();
    expect(screen.getByText('1:00:00')).toBeOnTheScreen();
    expect(screen.getByLabelText('Video thumbnail')).toBeOnTheScreen();
  });
});
```

### User Interaction Tests

```typescript
describe('VideoCard', () => {
  it('calls onPress when card is tapped', async () => {
    const user = userEvent.setup();
    const onPress = jest.fn();

    render(<VideoCard video={mockVideo} onPress={onPress} />);

    await user.press(screen.getByRole('button'));

    expect(onPress).toHaveBeenCalledWith(mockVideo);
  });
});
```

### Loading State Tests

```typescript
describe('VideoPlayer', () => {
  it('shows loading state while video buffers', () => {
    render(<VideoPlayer videoId="123" isBuffering={true} />);

    expect(screen.getByTestId('buffering-indicator')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Play' })).toBeDisabled();
  });
});
```

### Error State Tests

```typescript
describe('VideoPlayer', () => {
  it('shows error state when video fails to load', async () => {
    const user = userEvent.setup();

    render(<VideoPlayer videoId="invalid-id" />);

    await waitFor(() => {
      expect(screen.getByText('Video unavailable')).toBeOnTheScreen();
    });

    expect(screen.getByRole('button', { name: 'Retry' })).toBeOnTheScreen();
  });

  it('retries loading when retry button is pressed', async () => {
    const user = userEvent.setup();
    const onRetry = jest.fn();

    render(<VideoPlayer videoId="123" error="Network error" onRetry={onRetry} />);

    await user.press(screen.getByRole('button', { name: 'Retry' }));

    expect(onRetry).toHaveBeenCalled();
  });
});
```

### Integration Tests with MSW

```typescript
import { render, screen, waitFor } from '@testing-library/react-native';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { VideoPlayer } from '../VideoPlayer';

const server = setupServer(
  http.get('/api/videos/:id', ({ params }) => {
    return HttpResponse.json({
      id: params.id,
      title: 'Test Video',
      url: 'https://example.com/video.mp4',
    });
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('VideoPlayer Integration', () => {
  it('fetches and displays video metadata', async () => {
    render(<VideoPlayer videoId="123" />);

    await waitFor(() => {
      expect(screen.getByText('Test Video')).toBeOnTheScreen();
    });
  });

  it('handles API errors gracefully', async () => {
    server.use(
      http.get('/api/videos/:id', () => {
        return HttpResponse.json({ error: 'Not found' }, { status: 404 });
      })
    );

    render(<VideoPlayer videoId="invalid" />);

    await waitFor(() => {
      expect(screen.getByText('Video not available')).toBeOnTheScreen();
    });
  });
});
```

## Coverage Requirements

Coverage targets are enforced in CI via Jest configuration.

### Thresholds by Module Type

| Module Type | Coverage Target | Examples |
|-------------|-----------------|----------|
| **Global (new code)** | 80% | All new features and modules |
| **Critical modules** | 90% | auth, payments, video, feature flags |
| **Legacy exception** | 60% | Existing modules with improvement plan |

### Critical Modules (90% Required)

The following modules require 90% coverage:

- `src/features/auth/` - Authentication and authorization
- `src/features/payment/` - Payment processing and subscriptions
- `src/features/video/` - Video playback and streaming
- `src/features/flags/` - Feature flag management

### Requesting Legacy Exception (60%)

To request a legacy exception for existing code:

1. Document current coverage level
2. Create improvement plan with timeline
3. Set incremental targets (e.g., +10% per quarter)
4. Get QE approval for the exception
5. Track progress in sprint reviews

> Legacy exceptions are temporary. The goal is to incrementally raise all modules to 80%+.

## What to Test / What Not to Test

### DO Test

| Category | Examples |
|----------|----------|
| **Business logic** | Calculations, validations, transformations |
| **User interactions** | Taps, swipes, form inputs, navigation |
| **State changes** | Loading states, error states, data updates |
| **Error handling** | API failures, validation errors, edge cases |
| **Accessibility** | Labels, roles, focus management |
| **Conditional rendering** | Feature flags, permissions, device capabilities |

### DO NOT Test

| Category | Why Not | Alternative |
|----------|---------|-------------|
| **Third-party libraries** | Already tested by library authors | Trust the library, mock at boundary |
| **Styling/layout** | Changes frequently, hard to maintain | Visual regression tests (E2E) |
| **Native modules** | Require device, outside Jest scope | E2E tests with Maestro/Detox |
| **Implementation details** | Breaks on refactoring | Test behavior instead |
| **Trivial code** | No logic to verify | Focus on valuable tests |

## Mocking Guidelines

### API Mocking with MSW

MSW (Mock Service Worker) intercepts network requests, providing realistic API mocking:

```typescript
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';

const handlers = [
  http.get('/api/user', () => {
    return HttpResponse.json({ id: 1, name: 'Test User' });
  }),
  http.post('/api/login', async ({ request }) => {
    const { email, password } = await request.json();
    if (email === 'test@example.com' && password === 'password') {
      return HttpResponse.json({ token: 'mock-token' });
    }
    return HttpResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }),
];

const server = setupServer(...handlers);
```

### Navigation Mocking

```typescript
const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({
    navigate: mockNavigate,
    goBack: jest.fn(),
  }),
}));
```

### AsyncStorage Mocking

```typescript
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
}));
```

### Native Module Mocking

```typescript
// jest.setup.js
jest.mock('react-native-video', () => 'Video');

jest.mock('react-native-device-info', () => ({
  getVersion: jest.fn(() => '1.0.0'),
  getBuildNumber: jest.fn(() => '100'),
}));
```

### What NOT to Mock

- Your own business logic (that's what you're testing)
- Simple utility functions (test them directly)
- Components being tested (mock their dependencies instead)

## Anti-Patterns

### 1. Snapshot Testing Overuse

**Bad:**
```typescript
it('renders correctly', () => {
  const tree = render(<ComplexForm />).toJSON();
  expect(tree).toMatchSnapshot(); // Fragile, breaks on any change
});
```

**Good:**
```typescript
it('renders all form fields', () => {
  render(<ComplexForm />);

  expect(screen.getByLabelText('Email')).toBeOnTheScreen();
  expect(screen.getByLabelText('Password')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Submit' })).toBeOnTheScreen();
});
```

Use snapshots sparingly for:
- Small, stable components (icons, badges)
- Serialized data structures
- Never for complex UI trees

### 2. Testing Implementation Details

**Bad:**
```typescript
it('updates internal state', () => {
  const { result } = renderHook(() => useCounter());

  act(() => result.current.increment());

  // Testing internal state name
  expect(result.current._internalCount).toBe(1);
});
```

**Good:**
```typescript
it('displays incremented value', async () => {
  const user = userEvent.setup();
  render(<Counter />);

  await user.press(screen.getByRole('button', { name: 'Increment' }));

  expect(screen.getByText('Count: 1')).toBeOnTheScreen();
});
```

### 3. Duplicate E2E Coverage

**Bad:**
```typescript
// Unit test that replicates E2E flow
it('completes full checkout flow', async () => {
  // 50 lines replicating what E2E does
});
```

**Good:**
```typescript
// Unit test for specific business logic
it('calculates tax correctly for international orders', () => {
  const result = calculateTax({ country: 'UK', subtotal: 100 });
  expect(result.tax).toBe(20);
});
```

Let E2E tests handle full user journeys. Unit tests verify logic.

### 4. Flaky Timer Tests

**Bad:**
```typescript
it('shows timeout message', async () => {
  render(<SessionTimer />);
  await new Promise(r => setTimeout(r, 5000)); // Real wait - slow and flaky
  expect(screen.getByText('Session expired')).toBeOnTheScreen();
});
```

**Good:**
```typescript
it('shows timeout message', () => {
  jest.useFakeTimers();
  render(<SessionTimer timeout={5000} />);

  act(() => jest.advanceTimersByTime(5000));

  expect(screen.getByText('Session expired')).toBeOnTheScreen();
  jest.useRealTimers();
});
```

### 5. Over-Mocking

**Bad:**
```typescript
// Mocking everything including the component logic
jest.mock('../utils/formatDate');
jest.mock('../utils/calculateDuration');
jest.mock('../hooks/useVideoState');
jest.mock('../components/VideoControls');

it('renders video', () => {
  // What are we even testing at this point?
});
```

**Good:**
```typescript
// Mock only external boundaries
jest.mock('../services/api'); // External API

it('renders video with correct duration', () => {
  render(<VideoPlayer video={{ duration: 3600 }} />);
  expect(screen.getByText('1:00:00')).toBeOnTheScreen();
});
```

## Running Tests

### Commands

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific file
npm test -- VideoCard.test.tsx

# Run in watch mode
npm test -- --watch

# Update snapshots (use sparingly)
npm test -- -u
```

### CI Integration

Coverage thresholds are enforced in CI. A PR will fail if:

- Global coverage drops below 80%
- Critical module coverage drops below 90%
- New code introduces untested branches

See `jest.config.js` for threshold configuration.

---

*Last updated: 2026-02-08*
*See also: [E2E Testing Guide](./e2e-framework-evaluation.md), [Coverage Requirements](../../jest.config.js)*
