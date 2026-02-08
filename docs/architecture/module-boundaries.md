# Module Boundaries

This document defines module boundaries for the React Native codebase. Boundaries are enforced via dependency-cruiser rules, code review, and TypeScript path aliases.

## Module Inventory

### Core Modules (`src/core/`)

Core modules provide foundational infrastructure that all other layers depend on. They have **no dependencies** on features or shared modules.

| Module | Purpose | Status |
|--------|---------|--------|
| `featureFlags/` | Feature flag service and configuration | Planned |
| `api/` | API client and request handling | Planned |
| `analytics/` | Analytics and event tracking | Planned |
| `storage/` | Persistent storage abstraction | Planned |
| `navigation/` | Navigation utilities | Planned |

### Feature Modules (`src/features/`)

Feature modules are self-contained business domains. Each feature owns its components, hooks, services, and types.

| Module | Purpose | Status |
|--------|---------|--------|
| `video/` | Video playback and streaming | Existing |
| `auth/` | Authentication and authorization | Planned |
| `profile/` | User profile management | Planned |
| `payment/` | Subscriptions and payments | Planned |
| `search/` | Search and discovery | Planned |
| `settings/` | App settings and preferences | Planned |
| `content/` | Content browsing and details | Planned |
| `offline/` | Offline content management | Planned |

### Shared Modules (`src/shared/`)

Shared modules provide reusable UI primitives and utilities. They are feature-agnostic and cannot depend on features.

| Module | Purpose | Status |
|--------|---------|--------|
| `components/` | Reusable UI components | Planned |
| `hooks/` | Reusable React hooks | Planned |
| `utils/` | Pure utility functions | Planned |
| `types/` | Shared type definitions | Planned |
| `constants/` | App-wide constants | Planned |

## Boundary Enforcement

Boundaries are enforced at multiple levels:

### 1. dependency-cruiser (Automated)

`.dependency-cruiser.js` defines forbidden dependency patterns:

```bash
# Check for violations
npx depcruise src --config .dependency-cruiser.js

# Generate dependency graph
npx depcruise src --include-only "^src" --output-type dot | dot -T svg > dependency-graph.svg
```

**Rules enforced:**
- `no-circular` - No circular dependencies
- `no-feature-to-feature` - Features cannot import from other features
- `no-shared-to-features` - Shared modules cannot import from features
- `no-core-to-higher-layers` - Core cannot import from features or shared
- `respect-feature-public-api` - Import from index.ts only (warning)

### 2. Code Review (Manual)

Reviewers verify:
- [ ] New imports follow dependency direction (features -> shared -> core)
- [ ] Cross-feature functionality uses shared services
- [ ] Feature's public API is exported via index.ts
- [ ] Internal implementation is not exported

### 3. TypeScript Path Aliases (Compile-time)

```json
// tsconfig.json
{
  "compilerOptions": {
    "baseUrl": "./src",
    "paths": {
      "@features/*": ["features/*"],
      "@shared/*": ["shared/*"],
      "@core/*": ["core/*"],
      "@app/*": ["app/*"]
    }
  }
}
```

Path aliases make dependencies explicit and enable refactoring without changing import paths.

## Adding New Features

When creating a new feature module:

### Step 1: Create Directory Structure

```
src/features/{feature-name}/
├── components/        # Feature-specific UI components
│   └── .gitkeep
├── hooks/             # Feature-specific React hooks
│   └── .gitkeep
├── services/          # Feature-specific business logic
│   └── .gitkeep
├── screens/           # Feature screens (optional)
│   └── .gitkeep
├── types.ts           # Feature type definitions
└── index.ts           # Public API exports ONLY
```

### Step 2: Create Required Files

**types.ts** - Define feature types:
```typescript
// features/my-feature/types.ts
export interface MyFeatureItem {
  id: string;
  name: string;
}

export interface MyFeatureState {
  items: MyFeatureItem[];
  loading: boolean;
  error: string | null;
}
```

**index.ts** - Export public API only:
```typescript
// features/my-feature/index.ts

// Public components
export { MyFeatureScreen } from './screens/MyFeatureScreen';
export { MyFeatureCard } from './components/MyFeatureCard';

// Public hooks
export { useMyFeature } from './hooks/useMyFeature';

// Public types
export type { MyFeatureItem, MyFeatureState } from './types';

// DO NOT EXPORT:
// - Internal components (MyFeatureInternal.tsx)
// - Internal hooks (useMyFeatureInternal.ts)
// - Service implementations
// - Constants unless needed externally
```

### Step 3: Register Path Alias (Optional)

If using path aliases for the feature:

```json
// tsconfig.json
{
  "paths": {
    "@features/my-feature": ["features/my-feature"]
  }
}
```

### Step 4: Verify Boundaries

```bash
# Run dependency analysis
npx depcruise src/features/my-feature --config .dependency-cruiser.js
```

## Boundary Violations

When you need cross-feature functionality, evaluate options in this order:

### 1. Question the Coupling

Ask: "Is this cross-feature dependency truly necessary?"

Often, what seems like a cross-feature need is actually:
- A shared UI component that belongs in `@shared/components/`
- A utility function that belongs in `@shared/utils/`
- A core service that belongs in `@core/`

### 2. Create Shared Service

If cross-feature communication is genuinely needed, create a shared service in `@core/`:

```typescript
// core/services/UserContext.ts
// Provides user state to multiple features without direct coupling

export interface UserContext {
  userId: string;
  isAuthenticated: boolean;
  preferences: UserPreferences;
}

export const UserContextService = {
  getCurrentUser: (): UserContext => { ... },
  subscribe: (callback: (user: UserContext) => void) => { ... },
};
```

Features depend on the shared service, not on each other:

```
features/video/  --->  core/UserContext  <---  features/profile/
```

### 3. Use Event-Based Communication

For loose coupling, use an event bus pattern:

```typescript
// core/events/EventBus.ts
export type AppEvent =
  | { type: 'USER_LOGGED_IN'; payload: { userId: string } }
  | { type: 'VIDEO_COMPLETED'; payload: { videoId: string } }
  | { type: 'PAYMENT_SUCCESS'; payload: { planId: string } };

export const EventBus = {
  emit: (event: AppEvent) => { ... },
  subscribe: (type: AppEvent['type'], handler: (event: AppEvent) => void) => { ... },
};
```

### 4. Document in ADR

If the cross-feature pattern is significant, document it in an ADR:

```
docs/adr/000X-cross-feature-pattern.md
```

See [ADR Process](../adr/README.md) for template and guidelines.

## Dependency Direction

Dependencies flow inward toward core abstractions:

```
                    +------------------+
                    |     features     |
                    |  (business logic)|
                    +--------+---------+
                             |
              +--------------+--------------+
              |                             |
              v                             v
       +------+-------+            +--------+-------+
       |    shared    |            |      app       |
       | (UI, utils)  |            |  (shell, nav)  |
       +------+-------+            +--------+-------+
              |                             |
              +--------------+--------------+
                             |
                             v
                    +--------+--------+
                    |      core       |
                    | (no deps)       |
                    +-----------------+
```

**Allowed:**
- `features/*` -> `shared/*`
- `features/*` -> `core/*`
- `shared/*` -> `core/*`
- `app/*` -> `features/*`, `shared/*`, `core/*`

**Forbidden:**
- `features/a/*` -> `features/b/*` (use shared service)
- `shared/*` -> `features/*` (keeps shared feature-agnostic)
- `core/*` -> `features/*` or `shared/*` (keeps core independent)

## Migration Guide

For existing code that violates boundaries:

1. **Identify violations:** Run `npx depcruise src --config .dependency-cruiser.js`
2. **Categorize:** Is it feature-to-feature, shared-to-feature, etc.?
3. **Plan extraction:** Move shared logic to appropriate layer
4. **Create ticket:** Track in issue tracker with "architecture" label
5. **Incremental fix:** Fix one violation at a time, verify tests pass

See [Refactoring Roadmap](./refactoring-roadmap.md) for prioritized list.

---
*Last updated: 2026-02-08*
*See also: [Separation of Concerns](./separation-of-concerns.md), [Dependency Rules](./dependency-rules.md)*
