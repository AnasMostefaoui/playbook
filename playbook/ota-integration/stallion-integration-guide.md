# Stallion SDK Integration Guide

This guide covers the complete setup of Stallion for OTA (Over-the-Air) updates in our React Native application. Stallion enables JavaScript bundle updates without requiring App Store/Play Store releases.

## Prerequisites

Before integrating Stallion, ensure you have:

| Requirement | Minimum Version | Check Command |
|-------------|-----------------|---------------|
| React Native | 0.70+ | `npx react-native --version` |
| Node.js | 18+ | `node --version` |
| CocoaPods | 1.11+ | `pod --version` |
| Xcode | 14+ | `xcodebuild -version` |
| Android Studio | Flamingo+ | Check in Android Studio |

**Additional requirements:**
- Stallion account (free tier available for development)
- Access to `STALLION_API_KEY` environment variable (stored in CI secrets)

## Installation

### 1. Install Stallion SDK

```bash
# Install the Stallion SDK package
npm install react-native-stallion@latest

# For yarn users
yarn add react-native-stallion
```

### 2. iOS Setup

```bash
# Navigate to iOS directory and install pods
cd ios && pod install && cd ..
```

Stallion uses auto-linking for iOS. No manual linking required.

### 3. Android Setup

Android uses auto-linking. No additional setup required beyond the npm install.

**Note:** If you encounter issues, ensure your `android/build.gradle` has:
```gradle
buildscript {
    ext {
        minSdkVersion = 21  // Minimum SDK 21 required
    }
}
```

## SDK Configuration

### Basic Setup

Wrap your root component with `withStallion`:

```typescript
// App.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { withStallion } from 'react-native-stallion';

function App() {
  return (
    <NavigationContainer>
      {/* Your app content */}
    </NavigationContainer>
  );
}

// Wrap with Stallion for OTA updates
export default withStallion(App, {
  checkFrequency: 'ON_APP_RESUME',  // Check for updates when app comes to foreground
  updateDialog: true,                // Show update prompt to users
  installMode: 'IMMEDIATE',          // Install updates immediately when available
  crashRecovery: true,               // Enable automatic rollback on crash
});
```

### Configuration Options

| Option | Values | Default | Description |
|--------|--------|---------|-------------|
| `checkFrequency` | `ON_APP_RESUME`, `ON_APP_START`, `MANUAL` | `ON_APP_RESUME` | When to check for updates |
| `updateDialog` | `true`, `false` | `true` | Show update dialog to users |
| `installMode` | `IMMEDIATE`, `ON_NEXT_RESTART`, `ON_NEXT_RESUME` | `IMMEDIATE` | When to install downloaded updates |
| `crashRecovery` | `true`, `false` | `true` | Auto-rollback if update causes crash |

### Advanced Configuration

For more control over the update process:

```typescript
import { withStallion, StallionSyncStatus } from 'react-native-stallion';

export default withStallion(App, {
  checkFrequency: 'MANUAL',  // Control update checks programmatically
  updateDialog: false,       // Custom UI for updates
  installMode: 'ON_NEXT_RESUME',
  crashRecovery: true,

  // Callback when sync status changes
  onSyncStatusChange: (status: StallionSyncStatus) => {
    switch (status) {
      case StallionSyncStatus.CHECKING_FOR_UPDATE:
        console.log('Checking for update...');
        break;
      case StallionSyncStatus.DOWNLOADING_PACKAGE:
        console.log('Downloading update...');
        break;
      case StallionSyncStatus.INSTALLING_UPDATE:
        console.log('Installing update...');
        break;
      case StallionSyncStatus.UP_TO_DATE:
        console.log('App is up to date');
        break;
      case StallionSyncStatus.UPDATE_INSTALLED:
        console.log('Update installed, will apply on next resume');
        break;
    }
  },
});
```

## Environment Configuration

### Development vs Production

Configure Stallion to point to different projects per environment:

```typescript
// config/stallion.ts
import { Platform } from 'react-native';
import Config from 'react-native-config';

export const stallionConfig = {
  // Project ID from Stallion console
  projectId: Config.STALLION_PROJECT_ID,

  // Channel determines which updates this build receives
  channel: __DEV__ ? 'development' : Config.STALLION_CHANNEL,

  // Platform-specific configuration if needed
  platform: Platform.OS,
};
```

### Environment Variables

Set these in your CI/CD secrets:

| Variable | Description | Example |
|----------|-------------|---------|
| `STALLION_API_KEY` | API key for Stallion CLI | `stln_xxxx...` |
| `STALLION_PROJECT_ID` | Project identifier | `proj_abc123` |
| `STALLION_CHANNEL` | Release channel | `production`, `staging` |

## Build Configuration

### Runtime Version Policy

Configure runtime versioning to ensure bundle-binary compatibility. We use the **fingerprint policy** for maximum safety:

```json
// app.json or stallion.config.js
{
  "runtimeVersion": {
    "policy": "fingerprint"
  }
}
```

The fingerprint policy:
- Automatically computes hash of `ios/`, `android/`, `package.json`
- Runtime version changes when ANY native file changes
- Bundles only deploy to builds with matching fingerprints
- Prevents accidental bundle-binary mismatches

**Alternative: appVersion policy**

For simpler versioning (less safe but easier to track):

```json
{
  "runtimeVersion": {
    "policy": "appVersion"
  }
}
```

See [Compatibility Matrix](./compatibility-matrix.md) for detailed versioning rules.

## CLI Setup

### Install Stallion CLI

```bash
# Install globally
npm install -g stallion-cli

# Or use via npx
npx stallion --version
```

### Authenticate

```bash
# Login with API key (interactive)
stallion login

# Or set environment variable
export STALLION_API_KEY=stln_your_api_key_here

# Verify authentication
stallion whoami
```

### Create Project (One-Time Setup)

```bash
# Create new project in Stallion
stallion project create --name "AppName"

# Link existing project
stallion project link --id proj_abc123
```

## Bundle Deployment

### Manual Test Deployment

For testing the integration:

```bash
# Build JS bundle for iOS
npx react-native bundle \
  --platform ios \
  --dev false \
  --entry-file index.js \
  --bundle-output ios/main.jsbundle \
  --assets-dest ios

# Build JS bundle for Android
npx react-native bundle \
  --platform android \
  --dev false \
  --entry-file index.js \
  --bundle-output android/app/src/main/assets/index.android.bundle \
  --assets-dest android/app/src/main/res

# Deploy to staging channel
stallion release \
  --channel staging \
  --percentage 100 \
  --notes "Test deployment - $(date +%Y%m%d)"
```

### Staged Rollout Deployment

For production releases, always use staged rollouts:

```bash
# Canary release (5%)
stallion release \
  --channel production \
  --percentage 5 \
  --notes "v2.4.0-bundle.3: Fix login issue"

# After validation, increase rollout
stallion rollout --percentage 25
stallion rollout --percentage 50
stallion rollout --percentage 100
```

See [Staged Rollouts](./staged-rollout.md) for monitoring gates between stages.

## Verification Checklist

After integration, verify these items:

### Installation Verification

- [ ] `npm ls react-native-stallion` shows package installed
- [ ] iOS: `pod install` completed without errors
- [ ] Android: Build succeeds with Stallion module

### Configuration Verification

- [ ] `withStallion` wrapper applied to root App component
- [ ] Runtime version policy configured in app.json
- [ ] Environment variables set (STALLION_API_KEY, etc.)

### CLI Verification

- [ ] `stallion whoami` returns authenticated user
- [ ] `stallion project list` shows linked project

### Deployment Verification

- [ ] Test bundle deployed to staging channel
- [ ] Test device receives update notification
- [ ] Update installs successfully
- [ ] Rollback triggers on simulated crash (test crashRecovery)

## Troubleshooting

### Common Issues

#### "Native module not found"

**Cause:** Pod install not run after adding Stallion.

**Solution:**
```bash
cd ios && pod install && cd ..
npx react-native start --reset-cache
```

#### "Runtime version mismatch"

**Cause:** Bundle deployed to build with different native code.

**Solution:**
1. Check runtime version in bundle: `stallion releases --channel production`
2. Check runtime version in app: Look in Stallion console
3. Ensure bundle targets correct runtime version
4. If mismatch, deploy to correct channel or cut new native build

#### "Update not received"

**Cause:** Channel configuration mismatch.

**Solution:**
1. Verify channel in app config matches deployment channel
2. Check Stallion console for deployment status
3. Force update check: `stallion sync --force`
4. Check network connectivity on device

#### "Crash after update"

**Cause:** Bundle incompatible with native binary.

**Solution:**
1. Stallion auto-rollback should trigger if `crashRecovery: true`
2. If not, manual rollback: `stallion rollback --channel production`
3. Investigate bundle compatibility before redeploying
4. See [Compatibility Matrix](./compatibility-matrix.md)

### Debug Mode

Enable verbose logging for troubleshooting:

```typescript
export default withStallion(App, {
  // ... other options
  debug: __DEV__,  // Enable debug logs in development
});
```

### Getting Help

1. Check Stallion console for deployment status
2. Review logs in Stallion dashboard
3. Contact Stallion support with project ID and release ID
4. Internal: Post in #mobile-releases Slack channel

## CI/CD Integration

Stallion CLI commands for CI pipelines:

```yaml
# .github/workflows/ota-deploy.yml (example)
- name: Deploy OTA Update
  run: |
    npm install -g stallion-cli
    stallion release \
      --channel ${{ github.ref == 'refs/heads/main' && 'production' || 'staging' }} \
      --percentage 5 \
      --notes "${{ github.event.head_commit.message }}"
  env:
    STALLION_API_KEY: ${{ secrets.STALLION_API_KEY }}
```

See [07-04-PLAN: Staged Rollouts](./staged-rollout.md) for complete CI integration.

## Related Documents

- [Compatibility Matrix](./compatibility-matrix.md) - Bundle-binary version compatibility
- [OTA Release Process](./ota-release-process.md) - Step-by-step deployment procedures
- [Rollback Procedure](./rollback-procedure.md) - Emergency rollback runbook
- [Hotfix Fast Path](./hotfix-fast-path.md) - Emergency fix procedures

---
*Guide created: 2026-02-08*
*Stallion SDK version: 2.3.x*
