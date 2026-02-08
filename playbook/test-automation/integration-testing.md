# Integration Testing Guide

This guide documents integration testing patterns using React Native Testing Library (RNTL) and MSW (Mock Service Worker).

## What Are Integration Tests?

Integration tests verify that multiple components/modules work together correctly. They sit between unit tests and E2E tests in the testing pyramid.

### Comparison

| Aspect | Unit Tests | Integration Tests | E2E Tests |
|--------|------------|-------------------|-----------|
| **Scope** | Single component/function | Multiple modules together | Full application |
| **Speed** | Fast (ms) | Medium (100ms-1s) | Slow (seconds) |
| **Dependencies** | Mocked | Partially mocked (APIs) | Real (or containerized) |
| **Confidence** | Component works in isolation | Modules integrate correctly | User journeys work |
| **Maintenance** | Low | Medium | High |

### Integration Test Definition

An integration test:

1. Renders multiple components together
2. Tests realistic data flow between modules
3. Mocks external boundaries (APIs, native modules)
4. Verifies behavior across component boundaries

## When to Use Integration Tests

### Use Integration Tests For

| Scenario | Example |
|----------|---------|
| **Cross-module data flow** | VideoPlayer fetches metadata, passes to Controls |
| **API contract verification** | Component handles all API response shapes |
| **State management flows** | Redux/Context state updates propagate correctly |
| **Provider interactions** | Auth state affects feature components |
| **Multi-component workflows** | Form submission triggers navigation + API call |

### Don't Use Integration Tests For

| Scenario | Use Instead |
|----------|-------------|
| **Single component behavior** | Unit test |
| **Full user journeys** | E2E test |
| **Visual appearance** | Storybook |
| **Pure business logic** | Unit test |
| **Native feature testing** | E2E test |

## MSW (Mock Service Worker) Setup

MSW intercepts network requests at the network level, providing realistic API mocking without modifying application code.

### Why MSW over Jest Mocks?

| Approach | Problem | MSW Advantage |
|----------|---------|---------------|
| `jest.mock('fetch')` | Tests don't match production behavior | Intercepts at network level |
| Module mocking | Requires import changes | No application changes needed |
| Inline mocks | Scattered across tests | Centralized handler definitions |

### Basic Setup

```typescript
// src/test/mocks/handlers.ts
import { http, HttpResponse } from 'msw';

export const handlers = [
  // Video endpoints
  http.get('/api/videos/:id', ({ params }) => {
    return HttpResponse.json({
      id: params.id,
      title: 'Test Video',
      duration: 3600,
      thumbnail: 'https://example.com/thumb.jpg',
    });
  }),

  http.get('/api/videos', () => {
    return HttpResponse.json({
      videos: [
        { id: '1', title: 'Video 1' },
        { id: '2', title: 'Video 2' },
      ],
    });
  }),

  // Auth endpoints
  http.post('/api/auth/login', async ({ request }) => {
    const { email, password } = await request.json();

    if (email === 'test@example.com' && password === 'password') {
      return HttpResponse.json({ token: 'mock-jwt-token' });
    }

    return HttpResponse.json(
      { error: 'Invalid credentials' },
      { status: 401 }
    );
  }),
];
```

### Server Configuration

```typescript
// src/test/mocks/server.ts
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);
```

### Jest Setup Integration

```typescript
// jest.setup.js or setupTests.ts
import { server } from './src/test/mocks/server';

// Start server before all tests
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));

// Reset handlers after each test (removes per-test overrides)
afterEach(() => server.resetHandlers());

// Clean up after all tests
afterAll(() => server.close());
```

## Integration Test Patterns

### Pattern 1: Component with API Dependencies

```typescript
// src/features/video/__tests__/VideoPlayerIntegration.test.tsx
import { render, screen, waitFor } from '@testing-library/react-native';
import { server } from '@test/mocks/server';
import { http, HttpResponse } from 'msw';
import { VideoPlayer } from '../VideoPlayer';
import { AppProviders } from '@/providers/AppProviders';

describe('VideoPlayer Integration', () => {
  // Wrap component with necessary providers
  const renderWithProviders = (ui: React.ReactElement) => {
    return render(<AppProviders>{ui}</AppProviders>);
  };

  it('fetches and displays video metadata', async () => {
    renderWithProviders(<VideoPlayer videoId="123" />);

    // Loading state
    expect(screen.getByTestId('loading-spinner')).toBeOnTheScreen();

    // Wait for data
    await waitFor(() => {
      expect(screen.getByText('Test Video')).toBeOnTheScreen();
    });

    // Loading gone
    expect(screen.queryByTestId('loading-spinner')).not.toBeOnTheScreen();
  });

  it('handles 404 response', async () => {
    // Override default handler for this test
    server.use(
      http.get('/api/videos/:id', () => {
        return HttpResponse.json(
          { error: 'Video not found' },
          { status: 404 }
        );
      })
    );

    renderWithProviders(<VideoPlayer videoId="invalid" />);

    await waitFor(() => {
      expect(screen.getByText('Video not available')).toBeOnTheScreen();
    });
  });

  it('handles network error', async () => {
    server.use(
      http.get('/api/videos/:id', () => {
        return HttpResponse.error();
      })
    );

    renderWithProviders(<VideoPlayer videoId="123" />);

    await waitFor(() => {
      expect(screen.getByText('Failed to load video')).toBeOnTheScreen();
    });

    expect(screen.getByRole('button', { name: 'Retry' })).toBeOnTheScreen();
  });
});
```

### Pattern 2: Auth-Protected Features

```typescript
// src/features/profile/__tests__/ProfileIntegration.test.tsx
import { render, screen, waitFor } from '@testing-library/react-native';
import { AuthProvider } from '@/providers/AuthProvider';
import { Profile } from '../Profile';

describe('Profile Integration', () => {
  it('shows profile when authenticated', async () => {
    render(
      <AuthProvider initialState={{ token: 'mock-token', user: { id: '1', name: 'Test User' } }}>
        <Profile />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeOnTheScreen();
    });
  });

  it('redirects to login when not authenticated', async () => {
    const mockNavigate = jest.fn();
    jest.mock('@react-navigation/native', () => ({
      useNavigation: () => ({ navigate: mockNavigate }),
    }));

    render(
      <AuthProvider initialState={{ token: null, user: null }}>
        <Profile />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('Login');
    });
  });
});
```

### Pattern 3: Form Submission Flow

```typescript
// src/features/auth/__tests__/LoginFlowIntegration.test.tsx
import { render, screen, waitFor, userEvent } from '@testing-library/react-native';
import { server } from '@test/mocks/server';
import { http, HttpResponse } from 'msw';
import { LoginScreen } from '../LoginScreen';
import { AppProviders } from '@/providers/AppProviders';

describe('Login Flow Integration', () => {
  it('logs in successfully and navigates to home', async () => {
    const user = userEvent.setup();
    const mockNavigate = jest.fn();

    render(
      <AppProviders>
        <LoginScreen navigation={{ navigate: mockNavigate }} />
      </AppProviders>
    );

    // Fill form
    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password');
    await user.press(screen.getByRole('button', { name: 'Login' }));

    // Wait for API call and navigation
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('Home');
    });
  });

  it('shows error message on invalid credentials', async () => {
    const user = userEvent.setup();

    server.use(
      http.post('/api/auth/login', () => {
        return HttpResponse.json(
          { error: 'Invalid credentials' },
          { status: 401 }
        );
      })
    );

    render(
      <AppProviders>
        <LoginScreen />
      </AppProviders>
    );

    await user.type(screen.getByLabelText('Email'), 'wrong@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrong');
    await user.press(screen.getByRole('button', { name: 'Login' }));

    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeOnTheScreen();
    });
  });
});
```

### Pattern 4: State Management Integration

```typescript
// src/features/cart/__tests__/CartIntegration.test.tsx
import { render, screen, userEvent, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { createStore } from '@/store';
import { ProductCard } from '../ProductCard';
import { CartSummary } from '../CartSummary';

describe('Cart Integration', () => {
  it('updates cart summary when item added', async () => {
    const user = userEvent.setup();
    const store = createStore();

    render(
      <Provider store={store}>
        <ProductCard product={{ id: '1', name: 'Item', price: 10 }} />
        <CartSummary />
      </Provider>
    );

    // Initial state
    expect(screen.getByText('Cart (0)')).toBeOnTheScreen();

    // Add item
    await user.press(screen.getByRole('button', { name: 'Add to Cart' }));

    // Cart updates
    await waitFor(() => {
      expect(screen.getByText('Cart (1)')).toBeOnTheScreen();
    });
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
    ├── VideoCard.test.tsx              # Unit test
    ├── VideoPlayer.test.tsx            # Unit test
    ├── useVideoPlayback.test.ts        # Hook unit test
    └── VideoPlayerIntegration.test.tsx # Integration test
```

### Naming Convention

| File Pattern | Test Type | Scope |
|--------------|-----------|-------|
| `Component.test.tsx` | Unit | Single component |
| `ComponentIntegration.test.tsx` | Integration | Component + dependencies |
| `Feature.integration.test.tsx` | Integration | Feature workflow |

## API Mocking Best Practices

### Do

| Practice | Reason |
|----------|--------|
| Mock at network level (MSW) | Matches production behavior |
| Use realistic response shapes | Catches schema mismatches |
| Test error scenarios | 404, 500, timeout, network error |
| Reset handlers between tests | Prevent test pollution |
| Use `onUnhandledRequest: 'error'` | Catch missing handlers |

### Don't

| Anti-Pattern | Problem |
|--------------|---------|
| Mock imports directly | Doesn't test real HTTP layer |
| Share state between tests | Causes flaky tests |
| Skip error scenarios | Misses real-world failures |
| Hardcode response data | Duplicate with handlers |

### Error Response Testing

```typescript
// Test all error types your app handles
const errorScenarios = [
  { status: 400, body: { error: 'Bad request' } },
  { status: 401, body: { error: 'Unauthorized' } },
  { status: 403, body: { error: 'Forbidden' } },
  { status: 404, body: { error: 'Not found' } },
  { status: 500, body: { error: 'Server error' } },
];

describe('Error handling', () => {
  errorScenarios.forEach(({ status, body }) => {
    it(`handles ${status} response`, async () => {
      server.use(
        http.get('/api/resource', () => {
          return HttpResponse.json(body, { status });
        })
      );

      render(<Component />);

      await waitFor(() => {
        expect(screen.getByText(body.error)).toBeOnTheScreen();
      });
    });
  });
});
```

### Timeout Testing

```typescript
import { delay } from 'msw';

it('shows timeout error after 10 seconds', async () => {
  jest.useFakeTimers();

  server.use(
    http.get('/api/resource', async () => {
      await delay('infinite'); // Never resolves
      return HttpResponse.json({});
    })
  );

  render(<Component timeout={10000} />);

  act(() => {
    jest.advanceTimersByTime(10000);
  });

  await waitFor(() => {
    expect(screen.getByText('Request timed out')).toBeOnTheScreen();
  });

  jest.useRealTimers();
});
```

## Provider Wrapper Pattern

Create a reusable test wrapper with common providers:

```typescript
// src/test/utils.tsx
import { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/providers/AuthProvider';
import { ThemeProvider } from '@/providers/ThemeProvider';

interface WrapperProps {
  children: React.ReactNode;
}

function AllProviders({ children }: WrapperProps) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export function renderWithProviders(
  ui: ReactElement,
  options?: RenderOptions
) {
  return render(ui, { wrapper: AllProviders, ...options });
}

// Usage in tests:
// import { renderWithProviders } from '@test/utils';
// renderWithProviders(<MyComponent />);
```

## Common Integration Test Scenarios

### Video Feature Example

```typescript
describe('Video Feature Integration', () => {
  describe('Video List → Video Player flow', () => {
    it('plays video when card is tapped', async () => {
      const user = userEvent.setup();

      renderWithProviders(
        <>
          <VideoList categoryId="news" />
          <VideoPlayer />
        </>
      );

      // Wait for list to load
      await waitFor(() => {
        expect(screen.getByText('Breaking News')).toBeOnTheScreen();
      });

      // Tap video card
      await user.press(screen.getByText('Breaking News'));

      // Player should show video
      await waitFor(() => {
        expect(screen.getByTestId('video-player-active')).toBeOnTheScreen();
      });
    });
  });

  describe('Offline handling', () => {
    it('shows cached videos when offline', async () => {
      // First load - online
      renderWithProviders(<VideoList categoryId="news" />);

      await waitFor(() => {
        expect(screen.getByText('Video 1')).toBeOnTheScreen();
      });

      // Simulate offline
      server.use(
        http.get('/api/videos', () => HttpResponse.error())
      );

      // Re-render
      renderWithProviders(<VideoList categoryId="news" />);

      // Should show cached data
      expect(screen.getByText('Video 1')).toBeOnTheScreen();
      expect(screen.getByText('Offline mode')).toBeOnTheScreen();
    });
  });
});
```

---

*Last updated: 2026-02-08*
*See also: [Unit Test Guide](./unit-test-guide.md), [Component Catalog](./component-catalog.md)*
