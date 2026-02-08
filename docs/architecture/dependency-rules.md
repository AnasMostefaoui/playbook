# Dependency Rules

## Overview

This document defines the dependency rules that govern how code in our React Native codebase can import from other parts of the codebase. These rules ensure that changes stay contained within their feature boundaries, reducing blast radius and making risk-based testing more effective.

For the architectural principles behind these rules, see [Separation of Concerns](./separation-of-concerns.md).

## Dependency Direction

Dependencies flow **inward** toward core abstractions. Higher-level code (features) depends on lower-level code (shared, core), never the reverse.

```
                         EXTERNAL
                            |
                            v
        +-------------------+-------------------+
        |                                       |
        |              features/                |
        |    (video, auth, payment, profile)    |
        |                                       |
        +-------------------+-------------------+
                            |
            +---------------+---------------+
            |                               |
            v                               v
    +---------------+               +---------------+
    |    shared/    |               |     app/      |
    |  (UI, utils)  |               | (navigation)  |
    +---------------+               +---------------+
            |
            v
    +---------------+
    |     core/     |
    | (API, flags)  |
    +---------------+
            |
            v
         (no deps)
```

### Allowed Imports

| From | Can Import From |
|------|-----------------|
| `features/*` | `shared/*`, `core/*`, `node_modules` |
| `shared/*` | `core/*`, `node_modules` |
| `core/*` | `node_modules` only |
| `app/*` | `features/*`, `shared/*`, `core/*`, `node_modules` |

## Forbidden Dependencies

### 1. Feature-to-Feature Imports

**FORBIDDEN:** Features cannot import from other features.

```typescript
// features/video/components/VideoPlayer.tsx

// FORBIDDEN
import { useAuthToken } from '@features/auth';
import { PaymentModal } from '@features/payment';
import { ProfileAvatar } from '@features/profile';
```

**Why:** Creates tight coupling between features. A change to auth could break video. Risk assessment becomes unpredictable.

**What to do instead:** Use shared services in `core/` or event-based communication (see Cross-Feature Communication below).

### 2. Shared-to-Features Imports

**FORBIDDEN:** Shared components cannot import from features.

```typescript
// shared/components/Button.tsx

// FORBIDDEN
import { VideoIcon } from '@features/video';
import { useAuthState } from '@features/auth';
```

**Why:** Shared components must be feature-agnostic. They are reusable primitives that don't know about business domains.

**What to do instead:** Pass feature-specific content as props (children, render props).

### 3. Core-to-Higher-Layers Imports

**FORBIDDEN:** Core abstractions cannot import from features or shared.

```typescript
// core/api/client.ts

// FORBIDDEN
import { formatDate } from '@shared/utils';
import { useAuth } from '@features/auth';
```

**Why:** Core is the foundation layer. It cannot depend on higher layers or circular dependencies form.

**What to do instead:** Core should be self-contained. If shared utilities are needed, move them to core.

### 4. Deep Imports (Bypassing Public API)

**FORBIDDEN:** External code cannot import feature internals directly.

```typescript
// app/screens/HomeScreen.tsx

// FORBIDDEN - bypasses public API
import { VideoControls } from '@features/video/components/VideoControls';
import { useVideoState } from '@features/video/hooks/useVideoState';

// ALLOWED - uses public API
import { VideoPlayer, useVideoPlayer } from '@features/video';
```

**Why:** Internal implementation details should be encapsulated. Only the public API (`index.ts`) is stable.

**What to do instead:** Import from the feature's `index.ts` public API only.

## Allowed Dependencies

### Features Can Import

```typescript
// features/video/components/VideoPlayer.tsx

// FROM shared/ - UI primitives and utilities
import { Button, Card, Loader } from '@shared/components';
import { useDebounce, useNetwork } from '@shared/hooks';
import { formatDuration } from '@shared/utils';

// FROM core/ - infrastructure services
import { apiClient } from '@core/api';
import { useFeatureFlag } from '@core/featureFlags';
import { analytics } from '@core/analytics';

// FROM node_modules - external packages
import { View, Text } from 'react-native';
```

### Shared Can Import

```typescript
// shared/components/Button.tsx

// FROM core/ - only if truly needed for infrastructure
import { analytics } from '@core/analytics';

// FROM node_modules
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
```

### Core Is Self-Contained

```typescript
// core/api/client.ts

// FROM node_modules only
import axios from 'axios';
```

## Cross-Feature Communication

When features need to interact, use these patterns instead of direct imports.

### Pattern 1: Shared Service in Core

Create a service in `core/` that multiple features use.

```typescript
// core/auth/authService.ts
export const authService = {
  getToken: () => string | null,
  isAuthenticated: () => boolean,
  onAuthChange: (callback: () => void) => void,
};

// features/video/hooks/useVideoPlayer.ts
import { authService } from '@core/auth';

function useVideoPlayer() {
  const isAuthenticated = authService.isAuthenticated();
  // ...
}

// features/payment/hooks/usePayment.ts
import { authService } from '@core/auth';

function usePayment() {
  const token = authService.getToken();
  // ...
}
```

### Pattern 2: Event-Based Communication

Use an event bus for loosely coupled communication.

```typescript
// core/events/eventBus.ts
export const eventBus = {
  emit: (event: string, data?: unknown) => void,
  on: (event: string, handler: (data?: unknown) => void) => void,
  off: (event: string, handler: (data?: unknown) => void) => void,
};

// features/auth/services/AuthService.ts
import { eventBus } from '@core/events';

function login() {
  // ... login logic
  eventBus.emit('auth:login', { userId });
}

// features/video/hooks/useVideoPlayer.ts
import { eventBus } from '@core/events';

useEffect(() => {
  const handler = () => {
    // Refresh video state when user logs in
  };
  eventBus.on('auth:login', handler);
  return () => eventBus.off('auth:login', handler);
}, []);
```

### Pattern 3: Composition at App Level

Let the `app/` layer compose features together.

```typescript
// app/screens/HomeScreen.tsx
import { VideoPlayer } from '@features/video';
import { AuthGuard } from '@features/auth';
import { ProfileBadge } from '@features/profile';

function HomeScreen() {
  return (
    <AuthGuard>
      <ProfileBadge />
      <VideoPlayer />
    </AuthGuard>
  );
}
```

Features don't know about each other. The app layer composes them.

## Dependency Diagram

```
+------------------------------------------------------------------+
|                          FORBIDDEN                               |
|                                                                  |
|   features/video ----X----> features/auth                        |
|   features/auth  ----X----> features/payment                     |
|   shared/        ----X----> features/*                           |
|   core/          ----X----> features/* or shared/*               |
|   external       ----X----> features/*/components/* (deep)       |
|                                                                  |
+------------------------------------------------------------------+

+------------------------------------------------------------------+
|                          ALLOWED                                 |
|                                                                  |
|   features/* ---------> shared/*                                 |
|   features/* ---------> core/*                                   |
|   features/* ---------> node_modules                             |
|   shared/*   ---------> core/*                                   |
|   shared/*   ---------> node_modules                             |
|   core/*     ---------> node_modules                             |
|   app/*      ---------> features/* (public API only)             |
|   app/*      ---------> shared/*, core/*, node_modules           |
|                                                                  |
+------------------------------------------------------------------+
```

## Enforcement Roadmap

These rules will be enforced through automated tooling.

### Phase 8-03: Dependency-Cruiser Integration

The following rules will be added to CI:

```javascript
// .dependency-cruiser.js (preview)
module.exports = {
  forbidden: [
    {
      name: "no-feature-to-feature",
      severity: "error",
      from: { path: "^src/features/([^/]+)/" },
      to: { path: "^src/features/(?!$1)[^/]+/" }
    },
    {
      name: "no-shared-to-features",
      severity: "error",
      from: { path: "^src/shared/" },
      to: { path: "^src/features/" }
    },
    {
      name: "no-core-to-higher-layers",
      severity: "error",
      from: { path: "^src/core/" },
      to: { path: "^src/(features|shared)/" }
    },
    {
      name: "no-circular",
      severity: "error",
      from: {},
      to: { circular: true }
    }
  ]
};
```

### Enforcement Timeline

1. **Now (08-01):** Documentation only, team awareness
2. **Soon (08-03):** dependency-cruiser in CI, warning mode
3. **Later (08-03+):** Hard enforcement, PRs blocked on violations

## Quick Reference Card

```
+------------------+------------------------------------------+
| IF YOU'RE IN     | YOU CAN IMPORT FROM                      |
+------------------+------------------------------------------+
| features/video/  | shared/*, core/*, node_modules           |
| features/auth/   | shared/*, core/*, node_modules           |
| shared/          | core/*, node_modules                     |
| core/            | node_modules ONLY                        |
| app/             | features/* (index.ts), shared/*, core/*  |
+------------------+------------------------------------------+

+------------------+------------------------------------------+
| IF YOU NEED TO   | DO THIS INSTEAD                          |
+------------------+------------------------------------------+
| feature A uses   | Create shared service in core/           |
| feature B logic  |                                          |
+------------------+------------------------------------------+
| shared component | Pass as props/children                   |
| shows feature UI |                                          |
+------------------+------------------------------------------+
| features react   | Use event bus in core/events             |
| to each other    |                                          |
+------------------+------------------------------------------+
```

---

*Document established: 2026-02-08*
*Related: [Separation of Concerns](./separation-of-concerns.md)*
*Enforcement: See 08-03-PLAN.md for dependency-cruiser setup*
