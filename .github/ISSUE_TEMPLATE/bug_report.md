---
name: Bug Report
about: Report a bug with triage classification
title: "[Bug] "
labels: bug, needs-triage
assignees: ''
---

## Bug Description

<!-- A clear and concise description of what the bug is -->

## Steps to Reproduce

1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

## Expected Behavior

<!-- What you expected to happen -->

## Actual Behavior

<!-- What actually happened -->

## Screenshots/Videos

<!-- If applicable, add screenshots or screen recordings to help explain the problem -->

---

## Environment

| Field | Value |
|-------|-------|
| **Device** | <!-- e.g., iPhone 14 Pro, Samsung Galaxy S23 --> |
| **OS Version** | <!-- e.g., iOS 17.2, Android 14 --> |
| **App Version** | <!-- e.g., v2.5.1 (build 234) --> |
| **Network** | <!-- WiFi, 4G, 5G, Offline --> |

## Reproducibility

- [ ] Always reproducible
- [ ] Intermittent (happens ~X% of the time)
- [ ] Only once (cannot reproduce)

---

## Triage Classification

> Reference: [Bug Triage Framework](../../playbook/quality-engineering/bug-triage-framework.md)

### Severity (Technical Impact)

<!-- Select ONE severity level based on the criteria below -->

- [ ] **S0 - Critical**: Crash on launch, data loss, security issue, core feature broken
- [ ] **S1 - High**: Crash during use, core feature degraded, >10% users affected
- [ ] **S2 - Medium**: Non-critical feature issue, UX problem, 1-10% users affected
- [ ] **S3 - Low**: Cosmetic, minor annoyance, <1% users affected

### Priority (Business Urgency)

<!-- Priority may be adjusted after initial triage. Select best estimate. -->

- [ ] **P0 - Immediate**: Production incident, needs hotfix
- [ ] **P1 - This Sprint**: Must fix before next release
- [ ] **P2 - Next Sprint**: Important but has workaround
- [ ] **P3 - Backlog**: Fix when convenient

---

## Release Impact

### Affected User Journeys

<!-- Which core user flows does this impact? -->

- [ ] App launch/startup
- [ ] User authentication
- [ ] Video browsing/discovery
- [ ] Video playback
- [ ] Live streaming
- [ ] Downloads/offline
- [ ] Search
- [ ] User profile/settings
- [ ] Subscriptions/payments
- [ ] Other: _______________

### Workaround Available?

- [ ] **Yes** - Describe: <!-- How can users work around this? -->
- [ ] **No** - User is blocked

### Is this a regression?

- [ ] **Yes** - Worked in version: <!-- Which version worked? -->
- [ ] **No** - New behavior
- [ ] **Unknown** - Cannot determine

---

## Additional Context

<!-- Add any other context about the problem here: logs, crash reports, related issues -->

---

**For QE Use:**

| Field | Value |
|-------|-------|
| Triage Date | |
| Triaged By | |
| Final Severity | |
| Final Priority | |
| Release Blocking? | |
| Target Release | |
