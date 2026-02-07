# Release Health Monitoring

**Track app stability post-release with crash reporting, JS error debugging, and session analytics.**

Release health monitoring gives you visibility into how your app performs in production. For React Native apps, this means tracking both JavaScript errors (with full source maps) and native crashes (iOS/Android). Sentry is the recommended solution because it handles both with proper source map support.

## Why Sentry for React Native

| Feature | Sentry | Crashlytics | Bugsnag |
|---------|--------|-------------|---------|
| Source maps for RN | Yes | No | Yes |
| Free tier | Yes (50k errors) | Yes | No ($149+) |
| Session replay | Yes | No | Yes |
| Suspect commits | Yes | No | Yes |
| Breadcrumbs | Yes | Limited | Yes |
| Native crash handling | Yes | Yes | Yes |

**Key differentiator:** Crashlytics does not support React Native source maps. Without source maps, JavaScript errors show minified code like `bundle.js:1:12345` instead of actual file names and line numbers. This makes debugging nearly impossible.

Sentry has 538K weekly npm downloads, making it the most popular crash reporting solution for React Native.

## Installation

The Sentry wizard handles most configuration automatically:

```bash
npx @sentry/wizard -s -i reactNative
```

The wizard configures:
- SDK initialization in your app
- Xcode build phase for iOS source map upload
- Gradle plugin for Android source map upload
- Environment variables for CI

For manual setup or customization, see the [Sentry React Native documentation](https://docs.sentry.io/platforms/react-native/).

## Sentry.init Configuration

Add Sentry initialization at the root of your app, before any other code:

```typescript
// App.tsx
import * as Sentry from '@sentry/react-native';

Sentry.init({
  // Get DSN from Sentry project settings
  dsn: 'https://examplePublicKey@o0.ingest.sentry.io/0',

  // Performance monitoring (20% in production)
  tracesSampleRate: 0.2,
  enableAutoPerformanceTracing: true,

  // Release tracking
  environment: __DEV__ ? 'development' : 'production',
  release: 'my-app@1.0.0+1',  // Match your app version

  // Native crash handling
  enableNative: true,
  enableNativeCrashHandling: true,
  enableNdk: true,  // Android NDK crashes

  // iOS specific
  enableAppHangTracking: true,
  appHangTimeoutInterval: 2,

  // Session replay for debugging (100% on errors)
  replaysOnErrorSampleRate: 1.0,

  integrations: [
    Sentry.mobileReplayIntegration({
      maskAllText: true,
      maskAllImages: true,
    }),
  ],
});

export default Sentry.wrap(App);
```

### Configuration Options Explained

| Option | Purpose | Recommended Value |
|--------|---------|-------------------|
| `dsn` | Sentry project identifier | From Sentry dashboard |
| `tracesSampleRate` | Percentage of transactions to capture | 0.2 (20%) for production |
| `environment` | Distinguish dev from prod | Use `__DEV__` detection |
| `release` | Match uploaded source maps | `{app}@{version}+{build}` |
| `enableNative` | Capture iOS/Android native crashes | `true` always |
| `enableNdk` | Capture Android NDK crashes | `true` for native modules |
| `replaysOnErrorSampleRate` | Record session on error | 1.0 (all errors) |

## Source Map Upload

Without source maps, JavaScript errors show minified stack traces that are impossible to debug. Source maps translate these back to your original TypeScript/JavaScript code.

### Automatic Upload (Recommended)

The Sentry wizard configures automatic source map upload during builds:

- **iOS:** Xcode build phase runs `sentry-cli` after bundling
- **Android:** Gradle plugin uploads after `bundleRelease` task

Verify automatic upload is configured:

```bash
# iOS: Check Xcode build phases for "Upload Debug Symbols to Sentry"
# Android: Check android/app/build.gradle for sentry plugin
```

### Manual Upload

For custom build pipelines or debugging:

```bash
npx sentry-cli sourcemaps upload \
  --release my-app@1.0.0+1 \
  --dist 1 \
  ./dist
```

**Critical:** The `--release` value must match `Sentry.init({ release: ... })` exactly. Mismatched versions cause "minified stack trace" errors.

## Release Tracking

Sentry uses release versions to:
- Associate errors with specific app versions
- Match source maps to the correct build
- Track adoption rate of new releases
- Show crash-free session rate per release

### Release Format

```
{app-name}@{version}+{build-number}
```

Examples:
- `my-app@1.0.0+1` (iOS build 1)
- `my-app@1.0.0+42` (iOS build 42)
- `my-app@1.0.1+1` (version bump, reset build)

### Distribution

The `dist` parameter differentiates builds with the same version:

```typescript
Sentry.init({
  release: 'my-app@1.0.0',
  dist: '42',  // Build number
});
```

This is critical for source map matching when you have multiple builds of the same version.

## CI Integration

Add source map upload to your CI workflow:

```yaml
# .github/workflows/release.yml
- name: Upload source maps to Sentry
  env:
    SENTRY_AUTH_TOKEN: ${{ secrets.SENTRY_AUTH_TOKEN }}
    SENTRY_ORG: ${{ secrets.SENTRY_ORG }}
    SENTRY_PROJECT: ${{ secrets.SENTRY_PROJECT }}
  run: |
    npx sentry-cli sourcemaps upload \
      --release ${{ env.APP_VERSION }} \
      --dist ${{ env.BUILD_NUMBER }} \
      ./dist
```

### Required Secrets

| Secret | Where to Get |
|--------|--------------|
| `SENTRY_AUTH_TOKEN` | Sentry > Settings > Auth Tokens |
| `SENTRY_ORG` | Your Sentry organization slug |
| `SENTRY_PROJECT` | Your Sentry project slug |

### EAS Build Integration

For Expo projects, EAS handles source map upload automatically when configured:

```json
// app.json
{
  "expo": {
    "plugins": [
      [
        "@sentry/react-native/expo",
        {
          "organization": "your-org",
          "project": "your-project"
        }
      ]
    ]
  }
}
```

Set `SENTRY_AUTH_TOKEN` in EAS secrets.

## Health Monitoring Dashboard

After setup, monitor these metrics in the Sentry dashboard:

### Key Metrics

| Metric | Target | Action if Below |
|--------|--------|-----------------|
| Crash-free sessions | 99.5%+ | Prioritize top crashers |
| Crash-free users | 99.5%+ | Check if crashes are concentrated |
| Adoption rate | 50%+ in 7 days | Check update prompts |
| Error count trend | Decreasing | Investigate spikes |

### Setting Up Alerts

Configure alerts in Sentry > Alerts:

1. **Crash spike alert:** When crash rate exceeds 2% in 1 hour
2. **New error alert:** First occurrence of new error type
3. **Regression alert:** Error that was resolved reappears

Example alert rule:
- Trigger: Crash-free session rate drops below 99%
- Threshold: 5-minute window
- Action: Notify Slack channel

## Troubleshooting

### Minified Stack Traces

**Symptom:** Errors show `bundle.js:1:12345` instead of file names.

**Causes:**
1. Source maps not uploaded
2. Release version mismatch between app and upload
3. Source maps uploaded to wrong project

**Fix:**
```bash
# Verify source maps are uploaded
npx sentry-cli sourcemaps list --release my-app@1.0.0+1

# Re-upload if missing
npx sentry-cli sourcemaps upload --release my-app@1.0.0+1 ./dist
```

### Missing Native Crashes

**Symptom:** Only JavaScript errors appear, no iOS/Android crashes.

**Check:**
```typescript
Sentry.init({
  enableNative: true,  // Must be true
  enableNativeCrashHandling: true,  // Must be true
  enableNdk: true,  // For Android native crashes
});
```

Also verify iOS dSYM upload and Android ProGuard mappings are configured.

### High Sampling Rate Costs

**Symptom:** Hitting Sentry quota quickly.

**Fix:** Lower sample rates for production:
```typescript
Sentry.init({
  tracesSampleRate: 0.1,  // 10% instead of 20%
  replaysOnErrorSampleRate: 0.5,  // 50% instead of 100%
});
```

### Events Not Appearing

**Symptom:** Sentry.init runs but no events in dashboard.

**Debug steps:**
1. Check DSN is correct
2. Add `debug: true` to Sentry.init temporarily
3. Verify network requests to sentry.io succeed
4. Check if `beforeSend` hook is filtering events

```typescript
Sentry.init({
  debug: __DEV__,  // Log SDK activity in dev
  // ... other options
});
```

## Best Practices

1. **Match release versions exactly** between Sentry.init and source map upload
2. **Use environment tags** to separate dev/staging/prod
3. **Set up alerts** before launching, not after incidents
4. **Upload source maps in CI** rather than locally
5. **Track crash-free session rate** as primary health metric
6. **Review top crashers weekly** and prioritize fixes
7. **Add breadcrumbs** for context on complex user flows

---

*This documentation covers CI-05 (Release health monitoring) from the CI pipeline roadmap.*
