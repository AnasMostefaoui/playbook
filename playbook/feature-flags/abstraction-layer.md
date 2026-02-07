# Feature Flag Abstraction Layer

This document explains how to wrap Firebase Remote Config in a testable, provider-agnostic interface.

## Overview

**Why wrap Firebase Remote Config?**

1. **Testability** - Mock the interface in unit tests to test both flag states
2. **Provider-agnostic** - Migrate to LaunchDarkly, Unleash, or Statsig without touching feature code
3. **Clean API** - Type-safe flag access with centralized definitions
4. **Consistent evaluation** - Control when flags are evaluated (session start vs. real-time)

Direct `remoteConfig()` calls scattered throughout the codebase create tight coupling. The abstraction layer decouples application code from the flag provider.

## The Pattern

The core abstraction is the `FeatureFlagService` interface:

```typescript
// services/featureFlags/FeatureFlagService.ts

export interface FeatureFlagService {
  /**
   * Check if a boolean flag is enabled
   * @param flagKey - The flag identifier from FLAGS object
   * @returns Current boolean value of the flag
   */
  isEnabled(flagKey: string): boolean;

  /**
   * Get a typed value for complex flags (strings, numbers, JSON objects)
   * @param flagKey - The flag identifier from FLAGS object
   * @returns Parsed value of the specified type
   */
  getValue<T>(flagKey: string): T;

  /**
   * Get the source of the current flag value
   * @param flagKey - The flag identifier
   * @returns 'remote' if fetched from server, 'default' if using setDefaults(), 'static' if hardcoded
   */
  getSource(flagKey: string): 'remote' | 'default' | 'static';
}
```

**Why these three methods?**

- `isEnabled()` - 90% of flag checks are boolean on/off toggles
- `getValue<T>()` - For multivariate flags (A/B/C variants, config values)
- `getSource()` - Debugging: know if you're seeing remote values or fallbacks

## Firebase Implementation

The production implementation wraps Firebase Remote Config:

```typescript
// services/featureFlags/FirebaseFeatureFlags.ts

import remoteConfig from '@react-native-firebase/remote-config';
import { FeatureFlagService } from './FeatureFlagService';

export class FirebaseFeatureFlags implements FeatureFlagService {
  isEnabled(flagKey: string): boolean {
    return remoteConfig().getValue(flagKey).asBoolean();
  }

  getValue<T>(flagKey: string): T {
    const value = remoteConfig().getValue(flagKey);
    return JSON.parse(value.asString()) as T;
  }

  getSource(flagKey: string): 'remote' | 'default' | 'static' {
    return remoteConfig().getValue(flagKey).getSource() as 'remote' | 'default' | 'static';
  }
}
```

### Initialization

Initialize Firebase Remote Config at app startup:

```typescript
// services/featureFlags/initialize.ts

import remoteConfig from '@react-native-firebase/remote-config';
import { FLAGS } from './flags';

export async function initializeFeatureFlags(): Promise<void> {
  // 1. Set defaults before fetch (predictable initial state)
  await remoteConfig().setDefaults(
    Object.fromEntries(
      Object.entries(FLAGS).map(([key, config]) => [key, config.default])
    )
  );

  // 2. Configure fetch interval
  // - 0 for dev: Fetch every time for testing
  // - 43200000 (12 hours) for prod: Respect Firebase quotas
  await remoteConfig().setConfigSettings({
    minimumFetchIntervalMillis: __DEV__ ? 0 : 43200000,
  });

  // 3. Fetch and activate remote values
  await remoteConfig().fetchAndActivate();
}
```

**Key points:**

- Always call `setDefaults()` before `fetchAndActivate()` for predictable first-launch behavior
- Use 0 fetch interval in dev for immediate updates; 12 hours in prod to avoid quota issues
- `fetchAndActivate()` on cold start only - not mid-session (prevents inconsistent state)

## Mock Implementation

For testing, create a mock that accepts flag values in its constructor:

```typescript
// services/featureFlags/MockFeatureFlags.ts

import { FeatureFlagService } from './FeatureFlagService';

type FlagValues = Record<string, boolean | string | number | object>;

export class MockFeatureFlags implements FeatureFlagService {
  private values: FlagValues;

  constructor(flagValues: FlagValues = {}) {
    this.values = flagValues;
  }

  isEnabled(flagKey: string): boolean {
    return Boolean(this.values[flagKey] ?? false);
  }

  getValue<T>(flagKey: string): T {
    return this.values[flagKey] as T;
  }

  getSource(_flagKey: string): 'remote' | 'default' | 'static' {
    return 'static'; // Mock values are always static
  }

  // Test helper: update a flag value at runtime
  setFlag(flagKey: string, value: boolean | string | number | object): void {
    this.values[flagKey] = value;
  }
}
```

### Testing Both Flag States

Always test both the "flag on" and "flag off" paths:

```typescript
// __tests__/FeatureComponent.test.ts

import { MockFeatureFlags } from '../services/featureFlags/MockFeatureFlags';
import { VideoPlayerFactory } from '../factories/VideoPlayerFactory';
import { LegacyPlayer, NewPlayer } from '../components/video';

describe('VideoPlayerFactory', () => {
  describe('when release.new_video_player is OFF', () => {
    it('returns legacy player', () => {
      const mockFlags = new MockFeatureFlags({
        'release.new_video_player': false,
      });
      const factory = new VideoPlayerFactory(mockFlags);

      const player = factory.create();

      expect(player).toBeInstanceOf(LegacyPlayer);
    });
  });

  describe('when release.new_video_player is ON', () => {
    it('returns new player', () => {
      const mockFlags = new MockFeatureFlags({
        'release.new_video_player': true,
      });
      const factory = new VideoPlayerFactory(mockFlags);

      const player = factory.create();

      expect(player).toBeInstanceOf(NewPlayer);
    });
  });
});
```

**Why test both states?**

- Natural bias toward testing new behavior
- Old code paths become stale if not tested
- Prevents bugs when rolling back a flag

## React Integration

Use React Context to provide the service and a hook for access:

```typescript
// providers/FeatureFlagProvider.tsx

import React, { createContext, ReactNode } from 'react';
import { FeatureFlagService } from '../services/featureFlags/FeatureFlagService';

export const FeatureFlagContext = createContext<FeatureFlagService | null>(null);

interface Props {
  service: FeatureFlagService;
  children: ReactNode;
}

export function FeatureFlagProvider({ service, children }: Props): JSX.Element {
  return (
    <FeatureFlagContext.Provider value={service}>
      {children}
    </FeatureFlagContext.Provider>
  );
}
```

```typescript
// hooks/useFeatureFlag.ts

import { useContext, useMemo } from 'react';
import { FeatureFlagContext } from '../providers/FeatureFlagProvider';
import { FlagKey } from '../services/featureFlags/flags';

export function useFeatureFlag(flagKey: FlagKey): boolean {
  const service = useContext(FeatureFlagContext);

  if (!service) {
    throw new Error('useFeatureFlag must be used within FeatureFlagProvider');
  }

  // Memoize for session consistency - flag value won't change during session
  return useMemo(() => service.isEnabled(flagKey), [service, flagKey]);
}
```

**Session consistency via useMemo:**

- Flag value is evaluated once when component mounts
- Prevents UI flickering if Firebase fetches new values mid-session
- User sees consistent experience throughout their session

### Usage in Components

```typescript
// components/VideoSection.tsx

import { useFeatureFlag } from '../hooks/useFeatureFlag';
import { LegacyPlayer, NewPlayer } from './video';

export function VideoSection({ videoId }: { videoId: string }) {
  const useNewPlayer = useFeatureFlag('release.new_video_player');

  if (useNewPlayer) {
    return <NewPlayer videoId={videoId} />;
  }

  return <LegacyPlayer videoId={videoId} />;
}
```

## Centralized Flag Definitions

Define all flags in a single source of truth with metadata:

```typescript
// services/featureFlags/flags.ts

export const FLAGS = {
  // Release flags (short-lived, remove after full rollout)
  'release.new_video_player': {
    type: 'release' as const,
    default: false,
    description: 'Enables the new video player implementation',
    owner: 'video-team',
    createdAt: '2026-02-07',
    expiresAt: '2026-03-07', // 30-day lifecycle
    jiraTicket: 'VIDEO-123',
  },

  // Ops flags (permanent, circuit breakers/kill switches)
  'ops.video_playback_enabled': {
    type: 'ops' as const,
    default: true,
    description: 'Kill switch for video playback feature',
    owner: 'platform-team',
    createdAt: '2026-02-07',
    expiresAt: null, // Permanent - never expires
  },

  // Bug fix flags (short-lived, 14-day lifecycle)
  'bugfix.checkout_validation': {
    type: 'bugfix' as const,
    default: false,
    description: 'Fixes checkout validation bug across payment and cart',
    owner: 'payments-team',
    createdAt: '2026-02-07',
    expiresAt: '2026-02-21', // 14-day lifecycle for bug fixes
    jiraTicket: 'PAY-456',
    affectedModules: ['payment', 'cart', 'order'],
  },

  // Experiment flags (A/B tests)
  'experiment.onboarding_flow_v2': {
    type: 'experiment' as const,
    default: false,
    description: 'Tests new onboarding flow against control',
    owner: 'growth-team',
    createdAt: '2026-02-07',
    expiresAt: '2026-03-21', // Experiment duration
    jiraTicket: 'GROW-789',
    variants: ['control', 'treatment'],
  },
} as const;

// Type-safe flag keys
export type FlagKey = keyof typeof FLAGS;

// Flag type definitions
export type FlagType = 'release' | 'ops' | 'bugfix' | 'experiment';
```

**Naming convention:** `{type}.{feature_area}_{description}`

- `release.video_new_player` - New feature being rolled out
- `ops.video_playback_enabled` - Kill switch for video
- `bugfix.checkout_validation` - Bug fix flag
- `experiment.onboarding_flow_v2` - A/B test

**Lifecycle metadata:**

- `createdAt` - When flag was created (auto-set)
- `expiresAt` - When flag should be removed (null for ops flags)
- `owner` - Team responsible for cleanup
- `jiraTicket` - Linked ticket for tracking

See the lifecycle documentation for expiration rules and cleanup process.

## Quick Start Checklist

Adding a new feature flag:

1. **Define the flag in `flags.ts`:**
   ```typescript
   'release.my_new_feature': {
     type: 'release',
     default: false,
     description: 'Clear description of what this enables',
     owner: 'your-team',
     createdAt: '2026-02-07',
     expiresAt: '2026-03-07', // 30 days from creation
     jiraTicket: 'TICKET-123',
   },
   ```

2. **Add to Firebase Console:**
   - Go to Firebase Console > Remote Config
   - Add parameter with same key: `release.my_new_feature`
   - Set default value: `false`
   - (Optional) Configure targeting rules

3. **Use in code via hook:**
   ```typescript
   const isEnabled = useFeatureFlag('release.my_new_feature');
   ```

4. **Write tests for both states:**
   ```typescript
   // Test with flag ON
   const mockOn = new MockFeatureFlags({ 'release.my_new_feature': true });

   // Test with flag OFF
   const mockOff = new MockFeatureFlags({ 'release.my_new_feature': false });
   ```

5. **Create cleanup ticket:**
   - Create ticket for flag removal with due date matching `expiresAt`
   - Link to original feature ticket

## File Structure

```
src/
├── services/
│   └── featureFlags/
│       ├── index.ts                  # Public exports
│       ├── FeatureFlagService.ts     # Interface definition
│       ├── FirebaseFeatureFlags.ts   # Production implementation
│       ├── MockFeatureFlags.ts       # Test implementation
│       ├── initialize.ts             # Initialization function
│       ├── flags.ts                  # Centralized flag definitions
│       └── types.ts                  # Shared types
├── hooks/
│   └── useFeatureFlag.ts             # React hook
└── providers/
    └── FeatureFlagProvider.tsx       # Context provider
```

## Related Documentation

- [Build-Time vs Runtime Flags](./build-vs-runtime.md) - Decision framework for flag type
- Flag Lifecycle (coming in 01-02) - Expiration rules, cleanup process, ESLint enforcement
