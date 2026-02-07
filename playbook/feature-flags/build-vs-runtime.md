# Build-Time vs Runtime Feature Flags

This document explains when to use build-time flags (resolved at compile time) vs runtime flags (resolved from Firebase Remote Config).

## Overview

Feature flags come in two fundamental types:

| Type | Resolved | Can Change | Dead Code Elimination |
|------|----------|------------|----------------------|
| **Build-time** | At compile/bundle time | Requires new build | Yes |
| **Runtime** | At app startup | Via Firebase fetch or OTA | No |

Choosing the wrong type leads to:
- **Wrong: Runtime for dev tools** - Debug code ships in production bundle
- **Wrong: Build-time for rollout** - Cannot gradually enable without new build

## Build-Time Flags

Build-time flags are resolved when the app is built. The bundler (Metro) evaluates the condition and excludes unreachable code from the final bundle.

### Characteristics

- Resolved at compile time
- **Dead code elimination** - Unused code paths removed from bundle
- Cannot change without new build and deploy
- Values come from environment variables, Metro config, or `__DEV__`

### When to Use

- Development/debug tools (not shipped to users)
- Platform-specific code (iOS vs Android)
- Features that significantly affect bundle size
- Code that should never exist in production builds

### Implementation

#### Using `__DEV__` (React Native built-in)

```typescript
// Dev-only logging stripped from production
if (__DEV__) {
  console.log('Debug info:', data);
}

// Dev-only component
function DebugOverlay() {
  if (!__DEV__) return null;

  return (
    <View style={styles.overlay}>
      <Text>Debug Mode</Text>
      <StateInspector />
    </View>
  );
}
```

Metro strips all `__DEV__` blocks from production builds.

#### Using Environment Variables

```typescript
// .env.production
ENABLE_ANALYTICS=true

// .env.development
ENABLE_ANALYTICS=false

// In code (via react-native-config or babel-plugin-transform-inline-environment-variables)
if (process.env.ENABLE_ANALYTICS === 'true') {
  initAnalytics();
}
```

#### Metro Bundler Configuration

For advanced cases, configure Metro to replace constants:

```javascript
// metro.config.js
const { getDefaultConfig } = require('@react-native/metro-config');

const config = getDefaultConfig(__dirname);

// Add transform for build-time flags
config.transformer = {
  ...config.transformer,
  getTransformOptions: async () => ({
    transform: {
      // Enable inline requires for better tree shaking
      inlineRequires: true,
      experimentalImportSupport: false,
    },
  }),
};

module.exports = config;
```

### Bundle Size Impact

Build-time flags enable dead code elimination:

```typescript
// BUILD-TIME: This code is removed from production bundle
if (__DEV__) {
  // 50KB of dev tooling - NOT in production
  const DevTools = require('heavy-dev-tools');
  DevTools.init();
}

// RUNTIME: This code ships in production bundle
if (featureFlags.isEnabled('release.new_feature')) {
  // 50KB of code - ALWAYS in production, even when flag is off
  const NewFeature = require('./NewFeature');
  return <NewFeature />;
}
```

## Runtime Flags

Runtime flags are evaluated when the app runs, typically at startup. Values come from Firebase Remote Config via the [abstraction layer](./abstraction-layer.md).

### Characteristics

- Resolved at app startup (cold start)
- **Cannot eliminate dead code** - Both paths ship in bundle
- Can change without new build (Firebase console update, then user fetch)
- Values from Firebase Remote Config via abstraction layer

### When to Use

- Gradual/percentage rollouts
- Kill switches (instant disable without deploy)
- A/B experiments
- Features that need remote control
- Cross-platform consistency (same flag logic for iOS/Android)

### Implementation

Use the [abstraction layer](./abstraction-layer.md):

```typescript
// Using the hook in React components
import { useFeatureFlag } from '../hooks/useFeatureFlag';

function VideoSection({ videoId }: { videoId: string }) {
  const useNewPlayer = useFeatureFlag('release.new_video_player');

  if (useNewPlayer) {
    return <NewPlayer videoId={videoId} />;
  }

  return <LegacyPlayer videoId={videoId} />;
}
```

```typescript
// Using the service directly (non-React code)
import { featureFlagService } from '../services/featureFlags';

async function processPayment(payment: Payment) {
  if (featureFlagService.isEnabled('ops.payments_enabled')) {
    return await paymentProcessor.process(payment);
  }

  throw new Error('Payments are temporarily disabled');
}
```

### Firebase Console Configuration

Runtime flags are managed in Firebase Console:

1. Go to Firebase Console > Remote Config
2. Add/edit parameter with flag key (e.g., `release.new_video_player`)
3. Set default value
4. (Optional) Add conditions for targeting:
   - User in percentage (gradual rollout)
   - App version (target specific builds)
   - Platform (iOS vs Android)
   - Custom user properties

## Decision Matrix

Use this matrix to determine which type of flag to use:

| Question | If YES | If NO |
|----------|--------|-------|
| Need to change flag without new build? | **Runtime** | Either |
| Need gradual % rollout? | **Runtime** | Either |
| Is it dev/debug only? | **Build-time** | Runtime |
| Does unused code affect bundle size significantly? | **Build-time** | Runtime |
| Need instant propagation (kill switch)? | **Runtime** | Either |
| Is it platform-specific code? | **Build-time** | Either |
| Need A/B experiment with analytics? | **Runtime** | Either |

### Decision Flowchart

```
START
  |
  v
Is this dev/debug tooling only?
  |
  +-- YES --> BUILD-TIME (__DEV__ or env var)
  |
  +-- NO
       |
       v
     Does the feature significantly affect bundle size?
       |
       +-- YES --> BUILD-TIME (dead code elimination matters)
       |
       +-- NO
            |
            v
          Need to change without deploying new build?
            |
            +-- YES --> RUNTIME (Firebase Remote Config)
            |
            +-- NO
                 |
                 v
               Need gradual rollout or kill switch?
                 |
                 +-- YES --> RUNTIME
                 |
                 +-- NO --> EITHER (prefer runtime for flexibility)
```

## Examples

### Example 1: Debug Overlay

**Scenario:** Developer tools showing state inspector, network monitor.

**Decision:** BUILD-TIME (`__DEV__`)

**Why:** Debug tools should never ship to users. Dead code elimination removes entirely from production.

```typescript
function App() {
  return (
    <View>
      <MainContent />
      {__DEV__ && <DebugOverlay />}
    </View>
  );
}
```

### Example 2: New Video Player Rollout

**Scenario:** New video player being rolled out to 5%, 25%, 50%, 100% of users.

**Decision:** RUNTIME (Firebase Remote Config)

**Why:** Gradual rollout requires changing percentage without new builds.

```typescript
const useNewPlayer = useFeatureFlag('release.new_video_player');
// Firebase configured with percentage-based targeting
```

### Example 3: Payment Kill Switch

**Scenario:** Ability to instantly disable payments if payment provider has issues.

**Decision:** RUNTIME (Firebase Remote Config)

**Why:** Kill switch must propagate immediately without deploy.

```typescript
if (!featureFlags.isEnabled('ops.payments_enabled')) {
  return <PaymentsUnavailable />;
}
```

### Example 4: Heavy Analytics SDK

**Scenario:** Analytics SDK adds 200KB to bundle, only needed for A/B test users.

**Decision:** BUILD-TIME (separate builds)

**Why:** 200KB is significant bundle impact. Create separate A/B builds.

```typescript
// In a/b build config, not runtime flag
if (process.env.INCLUDE_HEAVY_ANALYTICS === 'true') {
  require('heavy-analytics').init();
}
```

### Example 5: iOS-Only Feature

**Scenario:** Feature only available on iOS due to platform APIs.

**Decision:** BUILD-TIME (Platform check)

**Why:** Android code path never needed on iOS bundle.

```typescript
import { Platform } from 'react-native';

if (Platform.OS === 'ios') {
  // iOS-only code path
}
```

## Anti-Patterns

### Anti-Pattern 1: Runtime Flag for Dev Tools

**Wrong:**
```typescript
if (featureFlags.isEnabled('dev.debug_mode')) {
  // 100KB of debug tools shipped to ALL users
  return <DebugPanel />;
}
```

**Right:**
```typescript
if (__DEV__) {
  // Debug tools stripped from production bundle
  return <DebugPanel />;
}
```

### Anti-Pattern 2: Build-Time for Gradual Rollout

**Wrong:**
```typescript
// .env
NEW_CHECKOUT=true

// Forces new build to change rollout percentage
if (process.env.NEW_CHECKOUT === 'true') {
  return <NewCheckout />;
}
```

**Right:**
```typescript
// Change percentage in Firebase console, no build needed
const useNewCheckout = useFeatureFlag('release.new_checkout');
if (useNewCheckout) {
  return <NewCheckout />;
}
```

### Anti-Pattern 3: Checking Same Runtime Flag Everywhere

**Wrong:**
```typescript
// Flag checked in 15 different files
// VideoPlayer.tsx, VideoControls.tsx, VideoAnalytics.tsx, etc.
if (featureFlags.isEnabled('release.new_video_player')) { ... }
```

**Right:**
```typescript
// Single flag check at factory/entry point
class VideoPlayerFactory {
  create(): VideoPlayer {
    if (this.flags.isEnabled('release.new_video_player')) {
      return new NewVideoPlayer();
    }
    return new LegacyVideoPlayer();
  }
}
```

## Summary Table

| Use Case | Flag Type | Implementation |
|----------|-----------|----------------|
| Dev tools, debug UI | Build-time | `__DEV__` |
| Platform-specific code | Build-time | `Platform.OS` |
| Heavy optional dependencies | Build-time | `process.env.FEATURE` |
| Gradual feature rollout | Runtime | Firebase Remote Config |
| Kill switch / circuit breaker | Runtime | Firebase Remote Config |
| A/B experiment | Runtime | Firebase Remote Config |
| Feature for specific app versions | Runtime | Firebase with version targeting |

## Related Documentation

- [Abstraction Layer](./abstraction-layer.md) - FeatureFlagService interface and Firebase implementation
- Flag Lifecycle (coming in 01-02) - Expiration rules and cleanup process
