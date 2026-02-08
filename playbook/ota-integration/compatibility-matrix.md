# Bundle-Binary Compatibility Matrix

## Purpose

OTA updates can only be applied to compatible native binaries. Mismatches between JavaScript bundles and native code cause crashes at scale. This document defines the compatibility model that prevents such mismatches.

**Critical Rule:** Every OTA bundle must target a specific runtime version. Bundles will only deploy to native builds with matching runtime versions.

## Version Components

Our versioning system has four distinct components:

| Component | Example | Description | Where Stored |
|-----------|---------|-------------|--------------|
| **Native Version** | 2.4.0 | App version visible in stores | iOS: CFBundleShortVersionString, Android: versionName |
| **Build Number** | 234 | Incremental build identifier | iOS: CFBundleVersion, Android: versionCode |
| **Bundle Version** | 2.4.0-bundle.3 | OTA bundle identifier | Stallion-managed, auto-incremented |
| **Runtime Version** | "abc123..." | Fingerprint hash of native code | Computed by fingerprint policy |

### Version Relationships

```
Native Version: 2.4.0
     |
     +-- Build 230 (runtime: abc123) --> Bundle 2.4.0-bundle.1
     |                                   Bundle 2.4.0-bundle.2
     |                                   Bundle 2.4.0-bundle.3
     |
     +-- Build 231 (runtime: abc123) --> All 2.4.0 bundles (same native code)

Native Version: 2.5.0
     |
     +-- Build 240 (runtime: def456) --> Bundle 2.5.0-bundle.1
                                         Bundle 2.5.0-bundle.2
```

## Runtime Version Policy

### Fingerprint Policy (Recommended)

We use the **fingerprint policy** for automatic compatibility management:

```json
{
  "runtimeVersion": {
    "policy": "fingerprint"
  }
}
```

**How fingerprint works:**
1. Computes cryptographic hash of `ios/`, `android/`, `package.json`
2. Hash changes when ANY native file changes
3. Stallion uses this hash as the runtime version
4. Bundles only deploy to builds with matching fingerprints

**Files included in fingerprint:**
- `ios/` directory (all files)
- `android/` directory (all files)
- `package.json` (dependencies affect native linking)
- `Podfile.lock` (iOS dependency versions)
- `package-lock.json` or `yarn.lock` (dependency tree)

**Files excluded from fingerprint:**
- `src/` (JavaScript source - OTA-updateable)
- `assets/` (static assets - OTA-updateable)
- `.github/`, `.husky/`, etc. (tooling, not app code)

### Why Fingerprint Over Manual Versioning

| Approach | Pros | Cons |
|----------|------|------|
| **Fingerprint** | Automatic, prevents human error, always accurate | Less predictable version strings |
| **appVersion** | Simple, predictable | Requires manual increment, easy to forget |
| **Custom string** | Full control | Highest risk of mismatch |

**Recommendation:** Use fingerprint for safety. The slight unpredictability is worth the protection against crashes.

## Compatibility Rules

### Rule 1: Bundle Targets Matching Runtime

A JavaScript bundle can ONLY deploy to native builds with an identical runtime version.

```
Bundle runtime: abc123 --> Native runtime: abc123  --> ALLOWED
Bundle runtime: abc123 --> Native runtime: def456  --> BLOCKED
```

### Rule 2: Runtime Changes on Native Code Changes

When any native file changes, the runtime version MUST change:

| Change Type | Runtime Version Change? |
|-------------|------------------------|
| JavaScript file modified | No |
| Asset added/modified | No |
| iOS native file modified | Yes |
| Android native file modified | Yes |
| Native dependency added | Yes |
| React Native version updated | Yes |
| Podfile.lock changed | Yes |
| Build.gradle changed | Yes |

### Rule 3: Multiple Bundles Per Runtime

Multiple JavaScript bundles can share one runtime version. This is the normal case for OTA updates:

```
Runtime: abc123
  ├── Bundle 2.4.0-bundle.1 (initial release)
  ├── Bundle 2.4.0-bundle.2 (hotfix)
  └── Bundle 2.4.0-bundle.3 (feature addition)
```

### Rule 4: Stallion Enforces Compatibility

Stallion automatically rejects deployments to incompatible builds:
- CLI validates runtime version before upload
- Console warns on mismatched deployments
- App SDK verifies compatibility before applying update

## Example Compatibility Matrix

This table shows a typical version progression:

| Native Version | Build | Runtime Version | Compatible Bundles | Notes |
|----------------|-------|-----------------|-------------------|-------|
| 2.4.0 | 230 | abc123 | 2.4.0-bundle.1, 2.4.0-bundle.2 | Initial 2.4.0 release |
| 2.4.0 | 231 | abc123 | All 2.4.0-bundle.* | Build-only bump (same native) |
| 2.4.1 | 232 | abc123 | All 2.4.0-bundle.*, 2.4.1-bundle.* | JS-only version bump |
| 2.5.0 | 240 | def456 | 2.5.0-bundle.* ONLY | Native dependency updated |
| 2.5.1 | 241 | def456 | All 2.5.x-bundle.* | JS-only version bump |
| 2.6.0 | 250 | ghi789 | 2.6.0-bundle.* ONLY | React Native upgraded |

**Key observations:**
- 2.4.0 through 2.4.1 share runtime `abc123` (no native changes)
- 2.5.0 introduced `def456` (native dependency change)
- 2.6.0 introduced `ghi789` (RN version upgrade)

## Practical Scenarios

### Scenario A: JS-Only Hotfix

**Situation:** Critical bug in login button, need to fix immediately.

**Current state:**
- Native: 2.4.0, Build: 231, Runtime: abc123
- Latest bundle: 2.4.0-bundle.2

**Fix path:**
1. Fix bug in `src/components/LoginButton.tsx`
2. Create PR, pass tests
3. Merge to main
4. Build bundle 2.4.0-bundle.3
5. Deploy via OTA to runtime abc123
6. All 2.4.x users receive update within hours

**Result:** Fix deployed to all users without store release.

### Scenario B: Native Dependency Update

**Situation:** Need to update `react-native-video` to fix playback issue.

**Current state:**
- Native: 2.4.0, Runtime: abc123
- Package: react-native-video@5.x

**Fix path:**
1. Update package.json: `react-native-video@6.x`
2. Run `pod install` (native files change)
3. Runtime version changes from abc123 to def456
4. Cut native release 2.5.0 with new runtime
5. Submit to App Store / Play Store
6. Wait for store approval
7. NOW you can OTA-deploy bundles to 2.5.0 users

**Result:** 2.4.x users must update via store before receiving OTA updates for 2.5.0+ bundles.

### Scenario C: Mixed Change (Feature + Native Requirement)

**Situation:** New feature requires a new native module.

**Current state:**
- Native: 2.4.0, Runtime: abc123

**Path:**
1. Add native module to package.json
2. Implement feature in JavaScript
3. Runtime version changes to def456
4. Cut store release 2.5.0 with the native module
5. Submit to stores, wait for approval
6. Once 2.5.0 is live, OTA bundles work for 2.5.0+ users
7. 2.4.x users see feature after store update

**Timeline:**
- Store approval: 2-7 days
- OTA for new users: After store approval
- Full rollout: Gradual as users update

### Scenario D: Emergency Rollback

**Situation:** OTA update 2.4.0-bundle.3 causing crashes.

**Recovery path:**
1. Stallion auto-rollback triggers (if crashRecovery enabled)
2. Users auto-revert to 2.4.0-bundle.2
3. If manual intervention needed:
   ```bash
   stallion rollback --channel production --version 2.4.0-bundle.2
   ```
4. Investigate issue before redeploying

## CI Validation

Our CI pipeline enforces compatibility through:

### 1. PR Classification

Every PR is classified as `native-change` or `js-only`:
- Native changes trigger runtime version increment warning
- JS-only changes are eligible for OTA deployment

### 2. Bundle Deployment Validation

Before OTA deployment, CI validates:
- Bundle targets a known runtime version
- At least one native build exists with that runtime
- Deployment channel has compatible builds

### 3. Mismatch Prevention

```yaml
# Example CI check
- name: Validate Runtime Compatibility
  run: |
    BUNDLE_RUNTIME=$(stallion bundle info --format json | jq -r '.runtimeVersion')
    BUILDS=$(stallion builds --runtime $BUNDLE_RUNTIME --format json | jq '. | length')
    if [ "$BUILDS" -eq 0 ]; then
      echo "ERROR: No builds found for runtime $BUNDLE_RUNTIME"
      echo "Cut a native release first, then deploy OTA bundles."
      exit 1
    fi
```

## Maintaining the Matrix

### Weekly Review

During release planning:
1. Review active runtime versions in Stallion console
2. Check bundle-to-runtime mappings
3. Identify stale versions with no active users
4. Plan deprecation of old runtime versions

### Dashboard Monitoring

Stallion console provides:
- Active runtime versions and user counts
- Bundle deployment history per runtime
- Compatibility warnings on attempted mismatches

### Automated Alerts

Configure alerts for:
- New runtime version created (native release)
- Bundle deployed to runtime with low user count
- Rollback events (potential compatibility issue)

## Recovery from Mismatch

If a mismatch is somehow deployed (rare with fingerprint policy):

### Immediate Actions

1. **Automatic rollback** should trigger via crash detection
2. If not, **manual rollback**:
   ```bash
   stallion rollback --channel production --immediate
   ```
3. **Verify users recovered**: Check crash-free rate in monitoring

### Post-Incident

1. Create incident ticket
2. Investigate how mismatch passed CI checks
3. Add additional validation to prevent recurrence
4. Document in post-mortem

### Common Causes

| Cause | Prevention |
|-------|------------|
| Manual version override | Always use fingerprint policy |
| CI cache stale | Clear cache on native changes |
| Parallel deployments | Serialize deployments per channel |
| Wrong channel targeting | Validate channel in deployment script |

## Version Tracking Commands

### Check Current Runtime Version

```bash
# From project root
stallion info --runtime

# From Stallion console
# Navigate to Project > Builds > Runtime Versions
```

### List Compatible Builds

```bash
# List builds for a runtime version
stallion builds --runtime abc123

# List bundles for a runtime version
stallion releases --runtime abc123
```

### Check User Distribution

```bash
# Users per runtime version
stallion analytics --by-runtime

# Active users on each bundle
stallion analytics --by-bundle
```

## Related Documents

- [Stallion Integration Guide](./stallion-integration-guide.md) - SDK setup and configuration
- [Staged Rollout](./staged-rollout.md) - Progressive deployment with monitoring gates
- [Rollback Procedure](./rollback-procedure.md) - Emergency rollback runbook
- [Native Change Guide](./native-change-guide.md) - What triggers native builds

---
*Matrix created: 2026-02-08*
*Policy: fingerprint*
