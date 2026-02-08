# Separation of Concerns: React Native Architecture

## Overview

This document establishes the separation of concerns principles for our React Native codebase. The goal is to reduce coupling between features so that changes have a smaller blast radius, making risk-based testing (Phase 5) more effective.

### Why Feature-Based Organization?

We adopt **feature-based modular architecture** rather than layer-based organization. This decision is based on industry best practices documented by Martin Fowler's [Modularizing React Applications](https://martinfowler.com/articles/modularizing-react-apps.html).

**Layer-based organization (what we avoid):**
```
src/
  components/       # All components mixed together
  hooks/            # All hooks mixed together
  services/         # All services mixed together
```

This creates cross-cutting dependencies where unrelated features share folders. A change to video playback might touch files in the same directories as authentication, making it hard to isolate blast radius.

**Feature-based organization (what we use):**
```
src/
  features/
    video/          # Video feature is self-contained
    auth/           # Auth feature is self-contained
    payment/        # Payment feature is self-contained
```

Each feature is a self-contained module. Changes to video stay in `features/video/`. The blast radius is visible from the folder structure.

## Project Structure

```
src/
  app/                      # App shell, navigation, providers
    App.tsx                 # Root component
    navigation/             # Navigation configuration
    providers/              # Global providers (theme, error boundary)

  features/                 # Feature modules (one per bounded context)
    video/                  # Video playback feature
    auth/                   # Authentication feature
    profile/                # User profile feature
    payment/                # Payment and subscription
    search/                 # Search and discovery
    [feature-name]/         # Additional features

  shared/                   # Reusable UI primitives and utilities
    components/             # Design system components (Button, Input, Card)
    hooks/                  # Reusable hooks (useDebounce, useNetwork)
    utils/                  # Pure utility functions
    types/                  # Shared type definitions

  core/                     # Core abstractions (no business logic)
    featureFlags/           # Feature flag service (Phase 1)
    api/                    # API client and configuration
    analytics/              # Analytics tracking service
```

### Directory Purposes

| Directory | Purpose | Contains | Does NOT Contain |
|-----------|---------|----------|------------------|
| `app/` | Application shell | Navigation, providers, root layout | Business logic, feature components |
| `features/` | Feature modules | Domain-specific components, hooks, services | Shared UI primitives |
| `shared/` | Reusable primitives | UI components, utility hooks, pure functions | Business logic, feature-specific code |
| `core/` | Infrastructure | API client, feature flags, analytics | Business logic, UI components |

## Feature Module Anatomy

Each feature is a self-contained module with the following structure:

```
features/[feature-name]/
  components/               # Feature-specific components
    FeatureScreen.tsx       # Main screen component
    FeatureCard.tsx         # Feature-specific UI
    FeatureList.tsx
  hooks/                    # Feature-specific hooks
    useFeatureState.ts      # Local state management
    useFeatureActions.ts    # Feature operations
  services/                 # Feature-specific business logic
    FeatureService.ts       # Domain logic
    FeatureAnalytics.ts     # Feature-specific analytics
  types.ts                  # Feature-specific types
  index.ts                  # PUBLIC API ONLY
```

### Example: Video Feature

```
features/video/
  components/
    VideoPlayer.tsx         # Main player component
    VideoControls.tsx       # Player controls (internal)
    VideoQualitySelector.tsx
  hooks/
    useVideoPlayer.ts       # Player state and controls
    useVideoState.ts        # Internal state (not exported)
  services/
    VideoAnalytics.ts       # Video-specific analytics
    VideoBuffering.ts       # Buffering logic
  types.ts
  index.ts
```

## Layer Responsibilities

### Features Layer

**Owns:** Business logic, domain-specific UI, feature state

**Responsibilities:**
- Implement feature-specific business rules
- Compose shared components into feature screens
- Manage feature-specific state
- Handle feature-specific navigation
- Integrate with core services (API, analytics, feature flags)

**Does NOT:**
- Implement reusable UI primitives (use `shared/`)
- Manage global application state
- Implement infrastructure concerns (use `core/`)
- Import from other features

### Shared Layer

**Owns:** Reusable UI primitives, utility functions

**Responsibilities:**
- Provide design system components (Button, Input, Card, Modal)
- Provide reusable hooks (useDebounce, useNetwork, useKeyboard)
- Provide pure utility functions (formatDate, validateEmail)
- Define shared type interfaces

**Does NOT:**
- Contain business logic
- Know about specific features
- Import from `features/`
- Make API calls or analytics tracking

### Core Layer

**Owns:** Infrastructure abstractions

**Responsibilities:**
- Provide feature flag service interface
- Provide API client with error handling
- Provide analytics tracking interface
- Provide configuration management

**Does NOT:**
- Contain business logic
- Contain UI components
- Import from `features/` or `shared/`

## Public API Enforcement

Each feature's `index.ts` exports ONLY the public API. Internal components are NOT exported.

### Correct Pattern

```typescript
// features/video/index.ts - PUBLIC API

// Exported: Other code CAN use these
export { VideoPlayer } from './components/VideoPlayer';
export { useVideoPlayer } from './hooks/useVideoPlayer';
export type { VideoPlayerProps, VideoState } from './types';

// NOT exported (internal implementation):
// - VideoControls (internal component)
// - VideoQualitySelector (internal component)
// - useVideoState (internal hook)
// - VideoBuffering (internal service)
```

### Why This Matters

When external code imports from a feature, it can ONLY use the public API:

```typescript
// CORRECT: Import from public API
import { VideoPlayer, useVideoPlayer } from '@features/video';

// FORBIDDEN: Deep import bypasses public API
import { VideoControls } from '@features/video/components/VideoControls';
```

This ensures:
1. **Encapsulation**: Internal implementation can change without breaking external code
2. **Clear contracts**: Public API is explicitly defined and documented
3. **Easier refactoring**: Internal structure changes don't cascade
4. **Blast radius control**: Changes to internal components don't affect external consumers

## Good vs Bad Organization

### Good: Feature-Contained Change

```
Change: Add quality selector to video player

Files modified:
  features/video/components/VideoQualitySelector.tsx (new)
  features/video/components/VideoPlayer.tsx (updated)
  features/video/hooks/useVideoPlayer.ts (updated)
  features/video/types.ts (updated)

Blast radius: 1 feature (video)
Risk assessment: Low (contained to single module)
```

### Bad: Cross-Cutting Change (Layer-Based)

```
Change: Add quality selector to video player

Files modified:
  components/VideoQualitySelector.tsx (new)
  components/VideoPlayer.tsx (updated)
  hooks/useVideoPlayer.ts (updated)
  hooks/useVideoQuality.ts (new)
  types/video.ts (updated)
  services/videoService.ts (updated)

Blast radius: 6 directories
Risk assessment: Medium (touches shared directories)
```

### Good: Shared Component Usage

```typescript
// features/video/components/VideoPlayer.tsx
import { Button, Card, Loader } from '@shared/components';
import { useDebounce } from '@shared/hooks';

// Uses shared primitives, contains video-specific logic
```

### Bad: Feature-to-Feature Import

```typescript
// features/video/components/VideoPlayer.tsx
import { useAuthToken } from '@features/auth/hooks/useAuth';  // FORBIDDEN

// Creates coupling between video and auth features
```

### Correct: Cross-Feature Communication

```typescript
// features/video/components/VideoPlayer.tsx
import { useAuthService } from '@core/auth';  // Uses core abstraction

// Video doesn't depend on auth feature directly
// Uses shared service in core layer
```

## Migration Guidelines

For existing code that doesn't follow these principles:

1. **Identify boundaries**: Which files logically belong together?
2. **Create feature folder**: Move related files into `features/[name]/`
3. **Establish public API**: Create `index.ts` with explicit exports
4. **Update imports**: Change deep imports to public API imports
5. **Verify encapsulation**: Ensure internal components aren't used externally

See [dependency-rules.md](./dependency-rules.md) for specific rules that will be enforced.

---

*Document established: 2026-02-08*
*Related: [Dependency Rules](./dependency-rules.md)*
