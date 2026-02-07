# CI-04: Preview Builds for QE

Enable QE and stakeholders to test changes before merge with automated preview builds.

## Overview

### Why Preview Builds

Preview builds provide testable app versions before code merges to main:

- **QE can test changes** before they reach the main branch
- **Stakeholders can review features** in progress
- **Reduces "it worked in dev" issues** by testing on real devices
- **Internal distribution only** - not store releases

### Build Distribution Options

| Approach | Best For | Pros | Cons |
|----------|----------|------|------|
| EAS Build | Expo-based projects | Built-in distribution, managed signing | Expo ecosystem lock-in |
| Fastlane + Firebase | Bare React Native | Flexible, industry standard | More setup complexity |
| Fastlane + TestFlight | iOS-only teams | Apple ecosystem native | iOS only, slower approval |

## Choose Your Approach

| Project Type | Recommended Approach |
|--------------|---------------------|
| Expo (managed or bare with prebuild) | EAS Build with internal distribution |
| Bare React Native | Fastlane + Firebase App Distribution |
| Hybrid / Complex native modules | Fastlane + Firebase (more control) |
| iOS-focused team | Fastlane + TestFlight |

**Decision criteria:**
- Using Expo? Start with EAS - it's simpler
- Need fine-grained control over native builds? Use Fastlane
- Already have Firebase? Firebase App Distribution integrates easily
- App Center migration? Both EAS and Firebase are good replacements

## EAS Build Setup (Expo Projects)

### 1. Install EAS CLI

```bash
npm install -g eas-cli
```

### 2. Login to Expo

```bash
eas login
```

### 3. Configure Project

```bash
eas build:configure
```

This creates `eas.json` with default profiles.

### 4. Configure Preview Profile

Update `eas.json` with a preview profile for internal distribution:

```json
{
  "cli": {
    "version": ">= 5.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "ios": {
        "simulator": true
      }
    },
    "preview": {
      "distribution": "internal",
      "channel": "preview",
      "ios": {
        "simulator": false,
        "resourceClass": "m-medium"
      },
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "channel": "production",
      "autoIncrement": true
    }
  },
  "submit": {
    "production": {}
  }
}
```

**Profile explanation:**
- `distribution: "internal"` - For registered devices only (not store)
- `channel: "preview"` - Separate OTA update channel
- `android.buildType: "apk"` - Direct install (no Play Store)
- `ios.simulator: false` - Real device build

### 5. Register Test Devices (iOS)

For iOS internal distribution, test devices must be registered:

```bash
# Register your device
eas device:create

# Or register multiple devices via URL
eas device:list
```

Testers visit the registration URL and install the Expo profile.

### 6. Build Preview

```bash
# Build for both platforms
eas build --profile preview --platform all

# Build for specific platform
eas build --profile preview --platform ios
eas build --profile preview --platform android
```

### 7. Distribute to Testers

After build completes:
1. Go to [expo.dev](https://expo.dev) > Your Project > Builds
2. Share the build link with QE
3. Testers install via Expo dashboard or direct link

## Fastlane + Firebase Setup (Bare React Native)

### 1. Install Fastlane

```bash
# macOS
brew install fastlane

# Or via Bundler (recommended for CI)
bundle init
echo 'gem "fastlane"' >> Gemfile
bundle install
```

### 2. Initialize Fastlane

```bash
cd ios && fastlane init
cd ../android && fastlane init
```

### 3. Install Firebase App Distribution Plugin

```bash
fastlane add_plugin firebase_app_distribution
```

### 4. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create or select a project
3. Add iOS and Android apps
4. Note the App IDs (you'll need them for Fastlane)

### 5. Configure Fastfile for iOS

```ruby
# ios/fastlane/Fastfile

default_platform(:ios)

platform :ios do
  desc "Build preview for Firebase App Distribution"
  lane :preview do
    # Ensure CI environment is set up
    setup_ci if ENV['CI']

    # Sync signing certificates using Match
    match(
      type: 'adhoc',
      readonly: is_ci,
      app_identifier: 'com.yourcompany.yourapp'
    )

    # Increment build number
    increment_build_number(
      build_number: ENV['BUILD_NUMBER'] || Time.now.strftime('%Y%m%d%H%M')
    )

    # Build the app
    build_app(
      scheme: "YourApp",
      export_method: "ad-hoc",
      output_directory: "./build",
      output_name: "YourApp.ipa",
      clean: true
    )

    # Upload to Firebase App Distribution
    firebase_app_distribution(
      app: ENV['FIREBASE_IOS_APP_ID'],
      groups: "internal-testers",
      release_notes: changelog_from_git_commits(
        commits_count: 10,
        pretty: "- %s"
      )
    )
  end

  desc "Build for TestFlight"
  lane :beta do
    setup_ci if ENV['CI']
    match(type: 'appstore', readonly: is_ci)
    build_app(scheme: "YourApp")
    upload_to_testflight(skip_waiting_for_build_processing: true)
  end
end
```

### 6. Configure Fastfile for Android

```ruby
# android/fastlane/Fastfile

default_platform(:android)

platform :android do
  desc "Build preview APK for Firebase App Distribution"
  lane :preview do
    # Build release APK
    gradle(
      task: "assemble",
      build_type: "Release",
      project_dir: "./"
    )

    # Upload to Firebase App Distribution
    firebase_app_distribution(
      app: ENV['FIREBASE_ANDROID_APP_ID'],
      groups: "internal-testers",
      android_artifact_path: "./app/build/outputs/apk/release/app-release.apk",
      release_notes: changelog_from_git_commits(
        commits_count: 10,
        pretty: "- %s"
      )
    )
  end
end
```

### 7. Set Up Code Signing (iOS)

Use Fastlane Match for team code signing:

```ruby
# ios/fastlane/Matchfile

git_url("git@github.com:yourcompany/certificates.git")
storage_mode("git")
type("adhoc")  # For preview builds
app_identifier("com.yourcompany.yourapp")
```

Initialize Match:
```bash
cd ios && fastlane match init
fastlane match adhoc  # Creates/downloads adhoc certificates
```

### 8. Firebase Service Account

For CI, create a service account:
1. Firebase Console > Project Settings > Service Accounts
2. Generate new private key
3. Save as `FIREBASE_SERVICE_ACCOUNT_JSON` secret in GitHub

## Trigger Strategy

### Label-Triggered Builds (Recommended)

Only build previews when explicitly requested to save costs:

```yaml
# Trigger on label
on:
  pull_request:
    types: [labeled]

jobs:
  preview:
    if: github.event.label.name == 'needs-preview'
```

**Benefits:**
- Control build costs (builds only when needed)
- QE explicitly requests what to test
- Developers don't wait for unnecessary builds

### Comment-Triggered Builds

Alternative using PR comments:

```yaml
on:
  issue_comment:
    types: [created]

jobs:
  preview:
    if: |
      github.event.issue.pull_request &&
      contains(github.event.comment.body, '/preview')
```

### Every PR (Not Recommended)

Building every PR gets expensive and slow:

```yaml
# Avoid this for mobile apps
on:
  pull_request:
    branches: [main]
```

**Why avoid:** Mobile builds take 10-30 minutes and cost per minute.

## GitHub Actions Workflow

### EAS Build Workflow

```yaml
# .github/workflows/preview-build.yml

name: Preview Build

on:
  pull_request:
    types: [labeled]

jobs:
  eas-preview:
    if: github.event.label.name == 'needs-preview'
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'yarn'

      - name: Setup EAS
        uses: expo/expo-github-action@v8
        with:
          eas-version: latest
          token: ${{ secrets.EXPO_TOKEN }}

      - name: Install dependencies
        run: yarn install --frozen-lockfile

      - name: Build preview
        run: eas build --profile preview --platform all --non-interactive

      - name: Comment build link
        uses: actions/github-script@v7
        with:
          script: |
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: '🏗️ Preview builds started! Check [expo.dev](https://expo.dev/accounts/your-account/projects/your-project/builds) for progress.'
            })
```

### Fastlane + Firebase Workflow

```yaml
# .github/workflows/preview-build.yml

name: Preview Build

on:
  pull_request:
    types: [labeled]

jobs:
  ios-preview:
    if: github.event.label.name == 'needs-preview'
    runs-on: macos-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Ruby
        uses: ruby/setup-ruby@v1
        with:
          ruby-version: '3.2'
          bundler-cache: true

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'yarn'

      - name: Install dependencies
        run: yarn install --frozen-lockfile

      - name: Install CocoaPods
        run: cd ios && pod install

      - name: Build and distribute iOS
        run: cd ios && bundle exec fastlane preview
        env:
          MATCH_PASSWORD: ${{ secrets.MATCH_PASSWORD }}
          FIREBASE_IOS_APP_ID: ${{ secrets.FIREBASE_IOS_APP_ID }}
          FIREBASE_TOKEN: ${{ secrets.FIREBASE_TOKEN }}
          BUILD_NUMBER: ${{ github.run_number }}

  android-preview:
    if: github.event.label.name == 'needs-preview'
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Java
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Setup Ruby
        uses: ruby/setup-ruby@v1
        with:
          ruby-version: '3.2'
          bundler-cache: true

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'yarn'

      - name: Install dependencies
        run: yarn install --frozen-lockfile

      - name: Build and distribute Android
        run: cd android && bundle exec fastlane preview
        env:
          FIREBASE_ANDROID_APP_ID: ${{ secrets.FIREBASE_ANDROID_APP_ID }}
          GOOGLE_APPLICATION_CREDENTIALS: ${{ secrets.FIREBASE_SERVICE_ACCOUNT_JSON }}
```

## QE Access

### EAS Internal Distribution

1. **Tester Registration:**
   - Run `eas device:create` to get registration URL
   - Share URL with testers
   - Testers install Expo device profile (iOS)

2. **Accessing Builds:**
   - Log in to [expo.dev](https://expo.dev)
   - Navigate to project builds
   - Download and install on registered device

### Firebase App Distribution

1. **Create Tester Groups:**
   - Firebase Console > App Distribution > Testers & Groups
   - Create "internal-testers" group
   - Add tester emails

2. **Invite Testers:**
   - Testers receive email invitation
   - Install Firebase App Tester app (optional but recommended)
   - Accept invitation

3. **Device Registration (iOS):**
   - Testers' UDIDs must be in provisioning profile
   - Use Firebase's UDID collection: Distribution > Testers > Get UDIDs
   - Re-run Match to update profile: `fastlane match adhoc --force`

## Common Issues

### iOS Code Signing Errors

**Error:** "No signing certificate" or "provisioning profile"

**Causes:**
- Certificates not in CI environment
- UDID not registered in profile
- Match password incorrect

**Fixes:**
```bash
# Regenerate certificates (run locally first)
fastlane match adhoc --force

# Verify in CI
echo $MATCH_PASSWORD | base64  # Should not be empty
```

### Build Timeouts

**Error:** GitHub Actions job times out

**Fixes:**
```yaml
jobs:
  ios-preview:
    timeout-minutes: 60  # Increase from default 30
```

For EAS, builds happen on Expo's servers so timeouts are less common.

### Artifact Too Large

**Error:** Build artifact exceeds GitHub's limits

**Fix:** Don't store artifacts in GitHub - upload directly to Firebase/EAS:
```yaml
# Don't do this for mobile apps:
# - uses: actions/upload-artifact@v4
#   with:
#     path: build/*.ipa

# Instead, upload to distribution platform in Fastlane
```

### EAS Build Queue

**Issue:** Builds take long to start on EAS free tier

**Fixes:**
- Upgrade EAS plan for priority queue
- Run during off-peak hours
- Use `--local` for development testing

### Firebase Token Expired

**Error:** "Authentication failed" in Firebase upload

**Fixes:**
```bash
# Generate new token
firebase login:ci

# Update FIREBASE_TOKEN secret in GitHub
```

For service accounts (recommended), ensure JSON key is valid and not expired.

## Related

- [CI-01: PR Checks Workflow](./pr-workflow.md) - Quality checks that run before preview builds
- [CI-03: Danger.js](./danger-js.md) - Can notify when preview is ready
- [EAS Build Docs](https://docs.expo.dev/build/)
- [Fastlane Docs](https://docs.fastlane.tools/)
- [Firebase App Distribution](https://firebase.google.com/docs/app-distribution)
