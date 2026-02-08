# Native Change Detection Guide

**Purpose:** Help developers understand which file changes trigger native builds vs OTA-eligible deployments.

## Quick Reference

| Change Type | Files | Deployment Path |
|-------------|-------|-----------------|
| JS/TS source | `src/**/*.ts`, `src/**/*.tsx` | OTA |
| Assets (images, fonts) | `assets/**` | OTA |
| iOS native | `ios/**` | Store |
| Android native | `android/**` | Store |
| CocoaPods | `Podfile`, `Podfile.lock`, `*.podspec` | Store |
| Gradle | `build.gradle`, `settings.gradle` | Store |
| Dependencies | `package.json`, `yarn.lock` | Store (conservative) |

## Native Change Indicators

### iOS Native Changes

Any changes to these files require a store release:

- `ios/` directory (any file)
- `Podfile` or `Podfile.lock`
- `*.podspec` files
- `*.xcconfig` files
- Xcode project files (`*.xcodeproj`, `*.xcworkspace`)
- `Gemfile` (Ruby dependencies for CocoaPods)

### Android Native Changes

Any changes to these files require a store release:

- `android/` directory (any file)
- `build.gradle` (project or app level)
- `settings.gradle`
- `gradle.properties`
- `proguard-rules.pro`
- Native module Java/Kotlin files

### Cross-Platform Native Indicators

Changes that affect both platforms:

- `package.json` (new dependencies may have native code)
- `package-lock.json` or `yarn.lock`
- React Native version upgrade
- Any library with native code added/updated

## Package.json Analysis

When `package.json` changes, the following indicate native changes:

1. **New `react-native-*` packages** - Most have native modules
2. **New packages with native modules** - Check library docs for native requirements
3. **React Native version change** - Always requires native rebuild
4. **Native-linked packages** - e.g., `realm`, `react-native-reanimated`, `react-native-gesture-handler`

**CI treats all dependency changes as native (conservative).** Override is possible with:
- Manual label change by developer
- PR comment explaining why change is JS-only

## JS-Only Files (OTA Eligible)

These changes can be deployed via OTA without a store release:

- `src/**/*.ts` - TypeScript source
- `src/**/*.tsx` - React components
- `src/**/*.js` - JavaScript source
- `assets/**` - Images, fonts, JSON data files
- `*.json` (except `package.json`)
- Configuration files for bundler (not native build tools)

## Edge Cases

### Case 1: JS file with `.native.*` suffix

Files like `Button.native.tsx` may contain platform-specific code that relies on native module interfaces.

**CI behavior:** Classified as native (pattern: `!src/**/*.native.*`)
**Override:** Developer can change label if truly JS-only after review

### Case 2: Dependency update (JS-only package)

Example: Updating `lodash` (pure JS library)

**CI behavior:** Classified as native (conservative default)
**Override process:**
1. Developer adds comment: "Verified JS-only dependency: lodash v4.17.21 is pure JavaScript"
2. Developer changes label to `js-only`
3. Reviewer verifies override reasoning
4. PR proceeds with manual classification

### Case 3: Native dependency with JS wrapper

Example: Updating `react-native-reanimated`

**CI behavior:** Correctly classified as native
**Note:** Must be classified as native (has native code). Requires store release.

### Case 4: Removing a native dependency

Example: Removing `react-native-maps`

**CI behavior:** Classified as native (package.json changed)
**Correct classification:** Native - removing native code still requires store release to update binary

## Override Process

If CI misclassifies a PR:

1. **Developer adds explanation comment:**
   ```
   Override: This package.json change is JS-only.
   - Updated lodash 4.17.20 -> 4.17.21 (pure JS library)
   - Verified: No native code in dependency tree
   ```

2. **Developer manually changes label:**
   - Remove `native-change` label
   - Add `js-only` label

3. **Reviewer verifies override:**
   - Confirm reasoning is valid
   - Check dependency for native code
   - Approve if correct

4. **PR proceeds with manual classification**

## Why Conservative Default?

**Misclassifying native changes as JS-only causes crashes at scale.**

When an OTA bundle references native modules that don't exist in the binary:
- App crashes immediately on affected code paths
- Users can't use the app until store release fixes it
- Crash rate spikes, potentially affecting app store rating

**Conservative classification (treating ambiguous as native) is safe:**
- Worst case: Slower release via store process
- Best case: Same outcome, just via store instead of OTA
- No production crashes from bundle/binary mismatch

## CI Workflow Reference

The PR classification workflow (`.github/workflows/pr-classify.yml`) automatically:

1. Detects native changes via `dorny/paths-filter`
2. Applies `native-change` or `js-only` label
3. Adds comment explaining the classification
4. Updates labels on subsequent pushes

### Native Patterns Detected

```yaml
native:
  - 'ios/**'
  - 'android/**'
  - 'Podfile'
  - 'Podfile.lock'
  - '*.podspec'
  - 'Gemfile'
  - 'Gemfile.lock'
  - '**/build.gradle'
  - '**/settings.gradle'
  - 'gradle.properties'
  - 'proguard-rules.pro'
  - '*.xcconfig'
dependencies:
  - 'package.json'
  - 'package-lock.json'
  - 'yarn.lock'
```

### JS-Only Patterns

```yaml
js:
  - 'src/**'
  - 'assets/**'
  - '!src/**/*.native.*'
```

## Related Playbook Pages

- [OTA Release Process](./ota-release-process.md) - How to deploy via OTA
- [Staged Rollout](./staged-rollout.md) - Gradual deployment percentages
- [Hotfix Fast Path](./hotfix-fast-path.md) - Emergency fix procedures

---
*Last updated: 2026-02-08*
*Part of Phase 7: OTA Integration*
