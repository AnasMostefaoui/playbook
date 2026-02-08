# Release Automation Guide

## Overview

Fastlane provides one-command release automation for iOS and Android. This eliminates manual steps and reduces human error during releases.

| Platform | One-Command | What It Does |
|----------|-------------|--------------|
| iOS | `fastlane ship` | Bump version, build, sign, upload, submit |
| Android | `fastlane ship` | Bump version, build, sign, upload (staged) |

## Prerequisites

### iOS Requirements

- Xcode installed (latest stable version)
- Apple Developer account with App Store Connect access
- Match repository for code signing (private Git repo)
- App Store Connect API key (recommended over Apple ID for CI)

### Android Requirements

- Android SDK installed
- Java JDK 17+
- Keystore file for signing
- Google Play service account with API access

## Initial Setup

### iOS Match Setup (One-Time)

```bash
# Initialize Match (creates encrypted certs in private Git repo)
cd ios && fastlane match init

# Create certificates (do this once, read-only in CI)
fastlane match appstore --readonly false
```

**Match Repository:**
Create a private Git repository for certificates and profiles. This repository should be accessible only to the mobile team.

### Android Keystore (One-Time)

```bash
# Create keystore (if not exists)
keytool -genkey -v -keystore app.keystore \
  -alias app-key -keyalg RSA -keysize 2048 -validity 10000

# Store securely (e.g., in CI secrets)
```

**Security Note:** Never commit keystore files to the repository. Store them in CI secrets or a secure vault.

## Environment Variables

### iOS (required in CI/local .env)

```bash
# App Identity
APP_IDENTIFIER=com.company.app
TEAM_ID=ABC123DEF
ITC_TEAM_ID=12345678

# Code Signing (Match)
MATCH_GIT_URL=git@github.com:company/certificates.git
MATCH_PASSWORD=<encrypted-password>

# App Store Connect API (preferred over Apple ID)
APP_STORE_CONNECT_API_KEY_ID=<key-id>
APP_STORE_CONNECT_ISSUER_ID=<issuer-id>
APP_STORE_CONNECT_API_KEY_FILEPATH=<path-to-key>
```

### Android (required in CI/local .env)

```bash
# App Identity
PACKAGE_NAME=com.company.app

# Signing
KEYSTORE_PATH=/path/to/app.keystore
KEYSTORE_PASSWORD=<password>
KEY_ALIAS=app-key
KEY_PASSWORD=<password>

# Play Store API
GOOGLE_PLAY_JSON_KEY=/path/to/service-account.json
```

### Shared

```bash
# Notifications
SLACK_WEBHOOK=https://hooks.slack.com/services/...
```

## One-Command Release

### iOS

```bash
cd ios

# Ship patch release (1.0.0 -> 1.0.1)
fastlane ship

# Ship minor release (1.0.0 -> 1.1.0)
fastlane ship version:minor

# Ship major release (1.0.0 -> 2.0.0)
fastlane ship version:major
```

### Android

```bash
cd android

# Ship with 10% rollout (default)
fastlane ship

# Ship with specific rollout
fastlane ship rollout:0.25

# Ship with version bump
fastlane ship version:1.2.0 rollout:0.1
```

## Individual Lanes

### iOS Lanes

| Lane | Purpose | Command |
|------|---------|---------|
| sync_certs | Download certs/profiles | `fastlane sync_certs` |
| build_beta | Build for TestFlight | `fastlane build_beta` |
| build_release | Build for App Store | `fastlane build_release` |
| beta | Build + upload to TestFlight | `fastlane beta` |
| release | Build + submit to App Store | `fastlane release` |
| ship | Complete release flow | `fastlane ship` |

### Android Lanes

| Lane | Purpose | Command |
|------|---------|---------|
| build_debug | Build debug APK | `fastlane build_debug` |
| build_release | Build release APK | `fastlane build_release` |
| build_bundle | Build release AAB | `fastlane build_bundle` |
| internal | Upload to internal testing | `fastlane internal` |
| beta | Upload to beta track | `fastlane beta` |
| release | Upload to production (staged) | `fastlane release rollout:0.1` |
| promote_to_production | Promote beta to production | `fastlane promote_to_production` |
| rollout | Increase production rollout | `fastlane rollout percentage:0.5` |
| ship | Complete release flow | `fastlane ship` |

## Release Train Usage

### Biweekly Schedule

#### Monday: Release Cut

1. Release captain cuts release branch
2. Run iOS release:
   ```bash
   cd ios && fastlane ship
   ```
3. Run Android release:
   ```bash
   cd android && fastlane ship rollout:0.1
   ```
4. Monitor store submissions in App Store Connect / Play Console

#### Wednesday: Production Rollout

- **iOS:** Approved releases go live automatically (or wait for manual release)
- **Android:** Increase rollout progressively:
  ```bash
  # Increase to 50%
  cd android && fastlane rollout percentage:0.5

  # After monitoring, increase to 100%
  cd android && fastlane rollout percentage:1.0
  ```

## Hotfix Usage

### JS-Only Hotfix (OTA Fast Path)

For JavaScript-only fixes, use Stallion OTA instead of Fastlane. See `ota-release-process.md` for details.

### Native Hotfix

```bash
# iOS hotfix
cd ios && fastlane ship

# Request expedited review in App Store Connect
# (Not automatable - requires manual request via App Store Connect)

# Android hotfix (faster review process)
cd android && fastlane ship rollout:1.0
# Android reviews faster, can often skip staged rollout
```

**Timeline:**
- iOS: 24-48 hours (with expedited review)
- Android: 4-12 hours (faster review process)

## Troubleshooting

### iOS Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| Code signing error | Certs out of sync | Run `fastlane sync_certs` |
| App Store Connect API error | Invalid/expired key | Regenerate API key in App Store Connect |
| Build failed | Scheme configuration | Check Xcode scheme is set to Release |
| "No eligible devices" | Provisioning profile | Run `fastlane match appstore --force` |
| 2FA prompt in CI | Using Apple ID auth | Switch to App Store Connect API key |

### Android Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| Signing failed | Wrong keystore path/password | Verify `KEYSTORE_PATH` and passwords |
| Upload rejected | Version code not incremented | Ensure version code > current Play Store |
| API access denied | Service account permissions | Grant "Release manager" role in Play Console |
| AAB build failed | Missing signing config | Check `signing_properties` in Fastfile |
| "App not found" | Wrong package name | Verify `PACKAGE_NAME` matches Play Console |

### General Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| Slack notification failed | Invalid webhook | Check `SLACK_WEBHOOK` URL |
| Git tag failed | No push access | Ensure CI has repository write access |
| "Fastlane not found" | Ruby path issue | Run `gem install fastlane` or check PATH |

## CI Integration

Fastlane lanes integrate with GitHub Actions for automated releases.

**Workflow file:** `.github/workflows/store-build.yml`

```yaml
# Example CI integration
name: Store Build

on:
  push:
    branches: [release/*]

jobs:
  ios:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Ruby
        uses: ruby/setup-ruby@v1
        with:
          ruby-version: '3.2'
          bundler-cache: true
      - name: Build iOS
        run: cd ios && bundle exec fastlane beta
        env:
          MATCH_PASSWORD: ${{ secrets.MATCH_PASSWORD }}
          APP_STORE_CONNECT_API_KEY_FILEPATH: ${{ secrets.ASC_KEY }}

  android:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Java
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'
      - name: Build Android
        run: cd android && bundle exec fastlane beta
        env:
          KEYSTORE_PATH: ${{ secrets.KEYSTORE_PATH }}
          KEYSTORE_PASSWORD: ${{ secrets.KEYSTORE_PASSWORD }}
          KEY_ALIAS: ${{ secrets.KEY_ALIAS }}
          KEY_PASSWORD: ${{ secrets.KEY_PASSWORD }}
          GOOGLE_PLAY_JSON_KEY: ${{ secrets.PLAY_SERVICE_ACCOUNT }}
```

## Related Documentation

- `ota-release-process.md` - OTA deployment for JS-only changes
- `hotfix-fast-path.md` - Emergency fix procedures
- `staged-rollout.md` - Rollout percentages and monitoring gates
- `compatibility-matrix.md` - JS bundle and native version mapping

---

*Last updated: Phase 7 Plan 07 (07-07)*
