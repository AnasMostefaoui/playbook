# Hotfix Fast Path Procedure

Hotfixes are emergency fixes for critical production bugs. The deployment path depends on whether the fix is JS-only (OTA eligible) or requires native changes (store submission).

## Quick Reference

| Path | Timeline | Use When |
|------|----------|----------|
| OTA Fast Path | 2-4 hours | JS-only fix, no native changes |
| Native Fast Path | 24-48 hours | iOS/Android code changes required |

## Hotfix Qualification

A bug qualifies for hotfix treatment when:

- **Severity:** S0 (critical crash) or S1 (major functionality broken)
- **Impact:** Affects >5% of users OR blocks core journey (P0)
- **Urgency:** Cannot wait for next scheduled release

### NOT a Hotfix

Use the normal release process for:

- Minor bugs (S2/S3)
- Feature enhancements
- Performance improvements (unless severe)
- Localization fixes

---

## Step 1: Hotfix Triage

Before starting work, complete this triage to determine the correct path.

### Severity Assessment

- [ ] Is this S0 (app crash) or S1 (core feature broken)?
- [ ] What percentage of users are affected?
- [ ] Which user journeys are blocked?

### Path Determination

Answer these questions to determine path:

**1. Does the fix touch `ios/` or `android/` directories?**
- YES -> Native Path
- NO -> Continue to question 2

**2. Does the fix add/update dependencies in `package.json`?**
- YES with native deps -> Native Path
- YES with JS-only deps -> OTA Path (likely)
- NO -> Continue to question 3

**3. Is the fix purely in `src/`, `assets/`, or config files?**
- YES -> OTA Path
- NO -> Native Path

> **When in doubt:** Check PR classification labels after creating the fix. CI will auto-label as `js-only` or `native-change`.

---

## OTA Fast Path

**For JS-only fixes. Timeline: 2-4 hours from report to production.**

### Hour 0: Issue Reported

- [ ] Verify bug reproduction
- [ ] Confirm S0/S1 severity
- [ ] Notify release captain in #mobile-releases

### Hour 0-1: Fix Development

1. Create hotfix branch from main:
   ```bash
   git checkout -b hotfix/VIDEO-999-crash-fix main
   ```

2. Implement fix (single-focus, minimal changes)

3. Add/update tests for the fix

4. Open PR with labels: `hotfix`, `priority-critical`

### Hour 1-2: Review and Merge

**Fast-track review:** 1 reviewer sufficient for hotfixes.

Reviewer verifies:
- [ ] Fix addresses the bug
- [ ] No scope creep (single-focus)
- [ ] Tests pass
- [ ] PR has `js-only` classification label

Merge to main after approval.

### Hour 2-3: OTA Deployment

1. CI automatically deploys to 5% canary on merge to main

2. Release captain monitors crash-free rate in Bugsnag

3. After 1 hour at 5% with stable metrics (compressed timeline for hotfixes):
   ```bash
   stallion rollout --percentage 100 --channel production
   ```

### Hour 3-4: Verification

- [ ] Crash-free rate stable (>= 99.95%)
- [ ] Bug reproduction fails (fixed)
- [ ] User complaints stopped
- [ ] Close incident ticket

---

## Native Fast Path

**For fixes requiring iOS/Android code changes. Timeline: 24-48 hours (iOS), 4-12 hours (Android).**

### Hour 0: Issue Reported

- [ ] Verify bug reproduction
- [ ] Confirm requires native fix
- [ ] Notify release captain + iOS/Android leads in #mobile-releases

### Hour 0-2: Fix Development

1. Create hotfix branch from main:
   ```bash
   git checkout -b hotfix/VIDEO-999-native-crash main
   ```

2. Implement native fix

3. Test on physical devices (both platforms if cross-platform issue)

4. Open PR with labels: `hotfix`, `native-change`, `priority-critical`

### Hour 2-4: Review and Merge

- Platform-specific review (iOS lead for iOS changes, Android lead for Android)
- Merge to main after approval

### Hour 4-6: Build and Sign

1. Cut release branch:
   ```bash
   git checkout -b release/v2.4.1 main
   ```

2. Build iOS:
   ```bash
   cd ios && fastlane build_release
   ```

3. Build Android:
   ```bash
   cd android && fastlane build_release
   ```

### Hour 6+: Submit to Stores

**iOS Submission:**
1. Upload to App Store Connect
2. Select "Request Expedited Review"
3. Provide justification: "Critical bug fix - [brief description]"
4. Expected timeline: 24-48 hours

**Android Submission:**
1. Upload to Google Play Console
2. Use "Managed Publishing" for faster review
3. Expected timeline: 4-12 hours

### Hour 24-48: Store Approval

- Monitor store submission status
- Respond to any store review questions immediately
- Once approved, verify fix in production
- Close incident ticket

---

## Expedited Review Guidelines

### When to Request Expedited Review

Request expedited review ONLY for:

- Critical crash affecting many users
- Security vulnerability
- Legal/compliance issue
- Core functionality completely broken

### When NOT to Request Expedited

Do NOT request expedited for:

- Minor bugs
- Feature launches (unless blocking critical functionality)
- Performance improvements
- Localization fixes

### Apple Expedited Review

- Submit via App Store Connect -> App Review -> Request Expedited Review
- Include clear justification with specific impact metrics
- Response typically within 24 hours
- **Do not abuse** - Apple tracks frequency and may reject future requests

### Google Play Expedited

- Use "Managed Publishing" in Play Console
- Provide clear release notes explaining the fix
- Response typically within 4-12 hours
- More lenient than Apple, but still reserve for true emergencies

---

## Hotfix Scope Rules

Hotfixes must be **single-focus**:

- One bug, one fix
- No "while we're at it" changes
- No feature additions
- No refactoring

If other fixes are ready, they go in the next scheduled release, not the hotfix.

---

## Parallel iOS + Android Hotfixes

When both platforms need native fixes:

1. Use same hotfix branch for both platforms
2. Build both platforms in parallel
3. Submit to both stores simultaneously
4. Track each platform's store status separately
5. Android often approves faster - this is normal

---

## Post-Hotfix Actions

After hotfix is deployed and verified:

- [ ] Verify fix in production (both platforms if applicable)
- [ ] Close incident ticket
- [ ] Update #mobile-releases with resolution
- [ ] Schedule post-mortem (required for S0 bugs)
- [ ] Document lessons learned
- [ ] Review: Could this have been caught earlier?

---

## Communication Template

Post to #mobile-releases when hotfix begins:

```
HOTFIX IN PROGRESS

Issue: [JIRA-123] - [brief description]
Severity: S0/S1
Impact: [user percentage], [affected journeys]
Path: OTA / Native (iOS) / Native (Android)
ETA: [estimated completion time]

Status Updates:
- [timestamp]: Fix development started
- [timestamp]: PR opened for review
- [timestamp]: Merged to main
- [timestamp]: Deployed to production

Lead: @[release captain]
```

Update the thread as status changes.

---

## Hotfix Flowchart

```
                    Bug Reported
                         |
                         v
              +---------------------+
              | Is S0/S1 severity?  |
              +---------------------+
                    |           |
                   YES          NO
                    |           |
                    v           v
            +------------+   Normal Release
            | Hotfix     |   Process
            | Triage     |
            +------------+
                    |
                    v
         +-------------------+
         | Touches native?   |
         +-------------------+
               |         |
              YES        NO
               |         |
               v         v
      +------------+  +------------+
      | Native     |  | OTA Fast   |
      | Fast Path  |  | Path       |
      +------------+  +------------+
               |         |
               v         v
      Store Submit    Stallion OTA
      (24-48 hrs)     (2-4 hrs)
               |         |
               +----+----+
                    |
                    v
              Post-Mortem
```

---

## Related Documents

- [OTA Strategy](./ota-strategy.md) - Overall OTA deployment approach
- [Native Change Guide](./native-change-guide.md) - What constitutes native changes
- [Compatibility Matrix](./compatibility-matrix.md) - JS bundle and native version compatibility
- [Bug Triage Framework](../risk-based-qe/bug-triage.md) - Severity classification (S0-S3)
