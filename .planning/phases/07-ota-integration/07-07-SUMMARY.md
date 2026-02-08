---
phase: 07-ota-integration
plan: 07
subsystem: release-automation
tags: [fastlane, ios, android, app-store, play-store, code-signing, match]
requires: [07-02]
provides: [one-command-release, ios-automation, android-automation]
affects: [07-06, 09-01]
tech-stack:
  added: [fastlane, match]
  patterns: [lane-based-automation, staged-rollout, git-based-signing]
key-files:
  created:
    - ios/fastlane/Fastfile
    - ios/fastlane/Appfile
    - ios/fastlane/Matchfile
    - android/fastlane/Fastfile
    - android/fastlane/Appfile
    - playbook/ota-integration/release-automation-guide.md
decisions:
  - id: 07-07-01
    decision: "One-command ship lane for both platforms"
    rationale: "Reduces release friction to single command"
  - id: 07-07-02
    decision: "Match for iOS code signing with Git storage"
    rationale: "Team certificate sync, avoids manual cert management"
  - id: 07-07-03
    decision: "Staged rollout default 10% for Android"
    rationale: "Matches OTA staged rollout pattern, reduces blast radius"
  - id: 07-07-04
    decision: "App Store Connect API over Apple ID auth"
    rationale: "Avoids 2FA issues in CI environments"
metrics:
  duration: 3min
  completed: 2026-02-08
---

# Phase 7 Plan 07: Fastlane Release Automation Summary

**One-liner:** One-command Fastlane release automation for iOS (App Store) and Android (Play Store) with Match code signing and staged rollouts.

## What Was Done

### Task 1: iOS Fastlane Configuration

Created complete iOS Fastlane setup with:

- **Appfile:** App identifier and team configuration with environment variable support
- **Matchfile:** Git-based code signing via Match (readonly in CI)
- **Fastfile:** Full automation lanes:
  - `sync_certs` - Download certificates and profiles
  - `build_beta` / `build_release` - Build with proper signing
  - `beta` - Upload to TestFlight
  - `release` - Submit to App Store for review
  - `ship` - One-command: bump version, build, sign, upload, submit, tag

### Task 2: Android Fastlane Configuration

Created complete Android Fastlane setup with:

- **Appfile:** Package name and Google Play service account configuration
- **Fastfile:** Full automation lanes:
  - `build_debug` / `build_release` / `build_bundle` - Build variants
  - `internal` / `beta` - Upload to testing tracks
  - `release` - Production upload with staged rollout
  - `promote_to_production` - Promote beta to production
  - `rollout` - Increase production rollout percentage
  - `ship` - One-command: bump version, build, sign, upload (staged)

### Task 3: Release Automation Guide

Comprehensive documentation covering:

- Prerequisites for iOS and Android
- Initial setup (Match, keystore)
- Environment variables for CI and local
- One-command release instructions
- Individual lane reference tables
- Release train integration (biweekly schedule)
- Hotfix usage (native path)
- Troubleshooting for common issues
- CI integration example

## Key Artifacts

| Artifact | Purpose |
|----------|---------|
| `ios/fastlane/Fastfile` | iOS release lanes with ship command |
| `ios/fastlane/Matchfile` | Git-based code signing |
| `android/fastlane/Fastfile` | Android release lanes with staged rollout |
| `playbook/ota-integration/release-automation-guide.md` | Setup and usage documentation |

## Decisions Made

| ID | Decision | Rationale |
|----|----------|-----------|
| 07-07-01 | One-command ship lane | Reduces release friction to `fastlane ship` |
| 07-07-02 | Match for iOS code signing | Team sync, no manual cert management, readonly in CI |
| 07-07-03 | 10% default staged rollout | Consistent with OTA rollouts, reduces blast radius |
| 07-07-04 | App Store Connect API preferred | Avoids 2FA prompts in CI environments |

## Integration Points

### With Release Train (04-03)

```bash
# Monday: Release cut
cd ios && fastlane ship      # iOS to App Store
cd android && fastlane ship  # Android with 10% rollout

# Wednesday: Increase rollout
cd android && fastlane rollout percentage:0.5
cd android && fastlane rollout percentage:1.0
```

### With Hotfix Fast Path (07-06)

- **JS-only hotfix:** Use Stallion OTA (not Fastlane)
- **Native hotfix:** `fastlane ship` with expedited review request

### With OTA (07-04)

- Fastlane handles native builds/submissions
- Stallion handles JS bundle deployments
- Staged rollout patterns aligned (10% -> 25% -> 50% -> 100%)

## Verification Results

| Check | Status |
|-------|--------|
| iOS Fastfile has ship lane with upload_to_app_store | PASS |
| iOS Matchfile has code signing configuration | PASS |
| Android Fastfile has ship lane with upload_to_play_store | PASS |
| Android Fastfile includes staged rollout support | PASS |
| Guide has complete setup and usage documentation | PASS |
| Guide includes environment variable requirements | PASS |
| Guide includes troubleshooting section | PASS |

## Deviations from Plan

None - plan executed exactly as written.

## Next Phase Readiness

**Ready for:**
- 07-06 (Hotfix Fast Path) - Fastlane lanes ready for native hotfix path
- 08-xx (Architecture) - Release automation in place
- 09-01 (Release Runbook) - Fastlane commands documented

**Environment setup required:**
- iOS: Match repository, App Store Connect API key
- Android: Keystore file, Google Play service account
- CI: Secrets for all environment variables

---

*Completed: 2026-02-08 | Duration: 3 minutes*
