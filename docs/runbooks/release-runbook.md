# Release Runbook

Operational procedures for standard releases, hotfixes, and rollbacks. Follow step-by-step; verification confirms each step succeeded.

> **Detailed context:** Each section links to playbook docs for background. This runbook focuses on _what to do_, playbook docs explain _why_.

---

## Standard Release

Biweekly release following the [Release Train Model](../../playbook/trunk-based-development/release-train.md).

### Timeline

```mermaid
flowchart LR
    A[Week 1<br/>Development] --> B[Friday T-3<br/>Feature Freeze]
    B --> C[Monday T-2<br/>Branch Cut]
    C --> D[Tuesday T-1<br/>QE Smoke]
    D --> E[Wednesday T<br/>Submit]
    E --> F[Friday<br/>Staged Rollout]
```

### Prerequisites

- [ ] Captain assigned (check rotation in [Release Train](../../playbook/trunk-based-development/release-train.md#captain-rotation))
- [ ] Handoff with previous captain complete
- [ ] Release captain issue created from [template](../../.github/ISSUE_TEMPLATE/release-captain.md)

### Procedure

#### Step 1: Announce Freeze (T-3)

Post to #mobile-releases:
```
Release vX.Y.Z freeze begins Friday.
- Feature freeze: Friday EOD
- Branch cut: Monday morning
- Incomplete features: Use feature flag or wait for next train
```

**Verification:** Team acknowledges in channel

---

#### Step 2: Verify Main Health (T-2 Morning)

```bash
# Check CI status
gh run list --branch main --limit 5

# Check for open P0/P1 bugs
# Use your issue tracker CLI or web interface
```

**Verification:** All CI gates green, zero P0/P1 bugs open

---

#### Step 3: Cut Release Branch (T-2)

```bash
git checkout main
git pull origin main
git checkout -b release/vX.Y.Z
git push -u origin release/vX.Y.Z
```

**Verification:** `git branch -a | grep release/vX.Y.Z` shows remote branch

See: [Release Branch Protocol](../../playbook/trunk-based-development/release-branch-protocol.md)

---

#### Step 4: Version Bump

Update version numbers in:
- `package.json` (version field)
- `ios/App.xcodeproj/project.pbxproj` (MARKETING_VERSION)
- `android/app/build.gradle` (versionName)

```bash
git add -A
git commit -m "chore(release): bump version to vX.Y.Z"
git push origin release/vX.Y.Z
```

**Verification:** CI passes on release branch

---

#### Step 5: Announce Cut (T-2)

Post to #mobile-releases:
```
Release branch cut: release/vX.Y.Z
- Release notes: [link]
- Cherry-picks: Contact captain (@username)
- Submit target: Wednesday
```

**Verification:** QE confirms smoke test start

---

#### Step 6: Monitor and Cherry-Pick (T-2 to T)

For bugs found during stabilization:

1. Fix on main first (always)
2. Cherry-pick to release:
   ```bash
   git checkout release/vX.Y.Z
   git cherry-pick -x <commit-sha>
   git push origin release/vX.Y.Z
   ```

**Verification:** Cherry-pick commit includes "(cherry picked from commit ...)"

See: [Cherry-Pick Workflow](../../playbook/trunk-based-development/release-branch-protocol.md#cherry-pick-workflow)

---

#### Step 7: Verify Releasable Criteria (T Morning)

Check all thresholds before submission:

| Criterion | Threshold | Actual | Pass |
|-----------|-----------|--------|------|
| Crash-free sessions | >= 99.95% | ___% | [ ] |
| P0/P1 bugs | 0 | ___ | [ ] |
| P2 bugs | <= 3 | ___ | [ ] |
| Smoke tests | 100% pass | ___% | [ ] |
| QE sign-off | Required | ___ | [ ] |

**Verification:** All checkboxes marked, QE sign-off documented

See: [Releasable Criteria](../../playbook/trunk-based-development/releasable-criteria.md)

---

#### Step 8: Submit to Stores (T)

**iOS:**
```bash
cd ios && fastlane ship
```

**Android:**
```bash
cd android && fastlane ship rollout:0.1
```

**Verification:**
- iOS: App Store Connect shows "Waiting for Review"
- Android: Play Console shows release in "Internal testing" or "Production (10%)"

See: [Release Automation Guide](../../playbook/ota-integration/release-automation-guide.md)

---

#### Step 9: Staged Rollout (T to T+3)

Track rollout progression:

| Stage | % | Duration | Crash-Free Threshold | Status |
|-------|---|----------|---------------------|--------|
| Initial | 1-10% | 24h | >= 99.9% | [ ] |
| Expand | 50% | 24h | >= 99.95% | [ ] |
| Full | 100% | - | >= 99.95% | [ ] |

**Advancement command (Android):**
```bash
cd android && fastlane rollout percentage:0.5
```

**Verification:** Play Console shows new percentage, crash-free metrics hold

See: [Staged Rollout](../../playbook/ota-integration/staged-rollout.md)

---

#### Step 10: Complete Release

- [ ] 100% rollout stable for 24h
- [ ] Release branch deleted
- [ ] Handoff to next captain complete
- [ ] Retro notes added to captain issue

```bash
# Delete release branch
git branch -d release/vX.Y.Z
git push origin --delete release/vX.Y.Z
```

**Verification:** `git branch -a | grep release/vX.Y.Z` returns empty

---

## Hotfix

Emergency fix for production bugs. Path depends on whether fix is JS-only or native.

### Decision: OTA or Native?

```
Does the fix touch ios/ or android/ directories?
    YES --> Native Path (24-48h)
    NO  --> Does it change package.json dependencies?
              YES with native --> Native Path
              YES with JS-only --> OTA Path
              NO --> OTA Path (2-4h)
```

See: [Hotfix Fast Path](../../playbook/ota-integration/hotfix-fast-path.md)

---

### OTA Hotfix (JS-Only)

Timeline: 2-4 hours from report to production

#### Step 1: Confirm Qualification

- [ ] Severity: S0 or S1
- [ ] Impact: >5% users OR P0 journey blocked
- [ ] Fix: JS-only (no native changes)

**Verification:** All boxes checked, bug qualifies as hotfix

---

#### Step 2: Create Hotfix Branch

```bash
git checkout main
git pull origin main
git checkout -b hotfix/TICKET-123-description
```

**Verification:** Branch created from latest main

---

#### Step 3: Implement Fix

- Single-focus fix (one bug only)
- Add regression test
- Open PR with labels: `hotfix`, `priority-critical`

**Verification:** PR has correct labels, tests pass

---

#### Step 4: Fast-Track Review

- 1 reviewer sufficient for hotfixes
- Reviewer confirms: fix addresses bug, no scope creep, tests pass

**Verification:** PR approved and merged to main

---

#### Step 5: OTA Deployment

CI automatically deploys to 5% canary on merge.

Wait 1 hour, then advance:
```bash
stallion rollout --percentage 100 --channel production
```

**Verification:**
- `stallion status --channel production` shows 100%
- Crash-free rate >= 99.95%

See: [Staged Rollout - Compressed](../../playbook/ota-integration/staged-rollout.md#compressed-rollout-hotfixes)

---

#### Step 6: Close Out

- [ ] Bug reproduction fails (confirmed fixed)
- [ ] Close incident ticket
- [ ] Post resolution to #mobile-releases
- [ ] Schedule post-mortem (required for S0)

**Verification:** Incident ticket closed, team notified

---

### Native Hotfix (Store Release)

Timeline: 4-12 hours Android, 24-48 hours iOS

#### Step 1: Confirm Qualification

- [ ] Severity: S0 or S1
- [ ] Requires native code change
- [ ] iOS/Android leads notified

**Verification:** Platform leads acknowledged in #mobile-releases

---

#### Step 2: Create and Merge Fix

```bash
git checkout main
git pull origin main
git checkout -b hotfix/TICKET-123-native-fix
```

- Implement native fix
- Test on physical devices
- Open PR with labels: `hotfix`, `native-change`, `priority-critical`
- Platform-specific review required

**Verification:** PR approved and merged to main

---

#### Step 3: Cut Hotfix Release Branch

```bash
git checkout -b release/vX.Y.Z main
```

Bump patch version (e.g., 2.4.0 -> 2.4.1)

**Verification:** Version incremented in all config files

---

#### Step 4: Build and Submit

**iOS:**
```bash
cd ios && fastlane ship
```
Then: App Store Connect > Request Expedited Review

**Android:**
```bash
cd android && fastlane ship rollout:1.0
```

**Verification:**
- iOS: Expedited review requested with justification
- Android: Release uploaded to production track

See: [Release Automation Guide](../../playbook/ota-integration/release-automation-guide.md#hotfix-usage)

---

#### Step 5: Monitor Store Approval

| Platform | Expected Timeline |
|----------|-------------------|
| iOS (expedited) | 24-48 hours |
| Android | 4-12 hours |

**Verification:** Store approval notification received

---

#### Step 6: Post-Deployment

- [ ] Verify fix in production (both platforms)
- [ ] Close incident ticket
- [ ] Post resolution to #mobile-releases
- [ ] Post-mortem scheduled (required for S0)

**Verification:** Incident closed, post-mortem on calendar

---

## Rollback

Revert to previous version when an update causes production issues.

### When to Rollback

| Metric | Threshold | Action |
|--------|-----------|--------|
| Crash-free rate | < 99.5% | **Immediate rollback** |
| Error rate | 2x+ baseline | Rollback within 1 hour |
| Critical complaints | 5+ in 1 hour | Investigate, likely rollback |
| Core journey blocked | Any | Rollback |

See: [Rollback Procedure](../../playbook/ota-integration/rollback-procedure.md)

---

### OTA Rollback

For JS bundle issues deployed via Stallion.

#### Step 1: Confirm Rollback Decision

- [ ] Metrics exceed threshold (see table above)
- [ ] Release captain or on-call approves rollback

**Verification:** Decision documented with reason

---

#### Step 2: Execute Rollback

```bash
# Check current status
stallion status --channel production

# Execute rollback
stallion rollback --channel production

# Verify rollback complete
stallion status --channel production
```

**Verification:** `stallion status` shows previous bundle version

---

#### Step 3: Notify Team

Post to #mobile-releases:
```
OTA Rollback Complete

Version rolled back: [bundle version]
Rolled back to: [previous version]
Reason: [description]
Incident ticket: [link]
```

**Verification:** Team acknowledged notification

---

#### Step 4: Create Incident Ticket

Include:
- Timeline (issue detected -> rollback executed)
- Users affected (percentage)
- Symptoms (what users experienced)

**Verification:** Incident ticket created and linked to rollback message

---

#### Step 5: Root Cause and Re-deploy

- [ ] Root cause identified
- [ ] Fix merged to main
- [ ] Regression test added
- [ ] Re-deploy via standard OTA process (with staged rollout)

**Verification:** New bundle deployed, metrics stable

---

### Store Rollback

For native app issues. Options are limited compared to OTA.

#### Option 1: Halt Rollout (Android)

If still in staged rollout:

```bash
# Stop rollout progression
cd android && fastlane rollout percentage:0
```

**Verification:** Play Console shows 0% rollout for new version

---

#### Option 2: Expedited Hotfix

Ship a new version that reverts the problematic change:

1. Revert problematic commit on main
2. Cut new release branch
3. Submit with expedited review

**Verification:** New version submitted with revert

---

#### Option 3: Pause Release (iOS)

In App Store Connect:
1. Go to app version
2. Click "Pause" on phased release (if applicable)

**Verification:** App Store Connect shows release paused

---

## Quick Reference

### Fastlane Commands

| Action | iOS | Android |
|--------|-----|---------|
| Full release | `fastlane ship` | `fastlane ship` |
| Build only | `fastlane build_release` | `fastlane build_bundle` |
| TestFlight/Internal | `fastlane beta` | `fastlane internal` |
| Sync certs | `fastlane sync_certs` | N/A |
| Increase rollout | N/A | `fastlane rollout percentage:0.5` |

### Stallion Commands

| Action | Command |
|--------|---------|
| Check status | `stallion status --channel production` |
| Advance rollout | `stallion rollout --percentage 25 --channel production` |
| Full rollout | `stallion rollout --percentage 100 --channel production` |
| Rollback | `stallion rollback --channel production` |
| Rollback to version | `stallion rollback --version X.Y.Z-bundle.N --channel production` |
| Halt rollout | `stallion rollout --percentage 0 --channel production` |

### Key Thresholds

| Metric | Target | Critical |
|--------|--------|----------|
| Crash-free sessions | >= 99.95% | < 99.5% = rollback |
| P0/P1 bugs | 0 | Any = blocks release |
| P2 bugs | <= 3 | Document as known issues |
| Smoke tests | 100% pass | Any failure = investigate |

---

## Related Documents

| Document | Purpose |
|----------|---------|
| [Release Train Model](../../playbook/trunk-based-development/release-train.md) | Biweekly cadence, captain rotation |
| [Release Branch Protocol](../../playbook/trunk-based-development/release-branch-protocol.md) | Branch cutting, cherry-picks |
| [Releasable Criteria](../../playbook/trunk-based-development/releasable-criteria.md) | Go/no-go thresholds |
| [Hotfix Fast Path](../../playbook/ota-integration/hotfix-fast-path.md) | OTA vs native hotfix paths |
| [Rollback Procedure](../../playbook/ota-integration/rollback-procedure.md) | OTA rollback details |
| [Staged Rollout](../../playbook/ota-integration/staged-rollout.md) | Rollout stages and gates |
| [Release Automation Guide](../../playbook/ota-integration/release-automation-guide.md) | Fastlane commands |
| [Release Captain Template](../../.github/ISSUE_TEMPLATE/release-captain.md) | Captain checklist |

---

*Last updated: 2026-02-08*
*Owner: Mobile Team*
