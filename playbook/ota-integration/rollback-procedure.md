# OTA Rollback Procedure

**Purpose:** Rollback reverts users to the previous working JS bundle when an OTA update causes issues. Stallion provides both automatic (crash detection) and manual rollback capabilities.

**When to use:** Production issues requiring immediate rollback to restore stability.

---

## Overview

OTA rollback is a critical safety mechanism. When an OTA update causes crashes, errors, or degraded experience, rollback returns users to the last known stable version. Two rollback mechanisms exist:

1. **Automatic Rollback** - Stallion detects crashes and auto-reverts
2. **Manual Rollback** - Release captain triggers revert via CLI

---

## Automatic Rollback (Stallion Crash Recovery)

Stallion automatically handles rollback when it detects immediate crashes after an update.

### How It Works

```
1. User receives new OTA bundle
         |
         v
2. App downloads and installs bundle
         |
         v
3. On next app launch, Stallion monitors for immediate crashes
         |
         v
4. If crash detected within first few seconds:
   - Stallion reverts to previous stable bundle
   - Logs rollback event to console
   - Prevents crash loop
         |
         v
5. User sees previous working version
```

### Configuration

Automatic rollback is enabled via the `crashRecovery` option in the Stallion wrapper:

```typescript
// App.tsx
import { withStallion } from 'react-native-stallion';

export default withStallion(App, {
  crashRecovery: true,  // Enable auto-rollback (default: true)
  // Other options...
});
```

### What Auto-Rollback Catches

| Scenario | Auto-Rollback? |
|----------|----------------|
| App crashes on launch | Yes |
| App crashes within 5 seconds of launch | Yes |
| Crash after normal use | No (too late to attribute to update) |
| Subtle bugs (not crashes) | No |
| Performance degradation | No |
| Functional issues without crash | No |

### Limitations

- **Only catches immediate crashes** - Crashes during normal use won't trigger rollback
- **Not for subtle bugs** - Logic errors that don't crash require manual rollback
- **Not for performance** - Slow load times don't trigger automatic rollback
- **User must restart app** - Rollback happens on next app launch, not immediately

---

## Manual Rollback Triggers

Trigger manual rollback when automatic mechanisms aren't sufficient.

### When to Rollback

| Metric | Threshold | Action |
|--------|-----------|--------|
| Crash-free rate | < 99.5% | **Immediate rollback** |
| Error rate | 2x+ from baseline | Rollback within 1 hour |
| Error rate | 1.5-2x baseline | Hold rollout, investigate |
| Critical user complaints | 5+ in 1 hour | Investigate, likely rollback |
| Functional bug | Core journey affected | Rollback |
| Performance | Load time 2x+ | Rollback |

### Rollback Decision Tree

```
Issue Detected
    |
    v
Is crash-free rate < 99.5%?
    |
    +-- YES --> Immediate rollback (critical)
    |
    +-- NO --> Check error rate
                 |
                 +-- 2x+ baseline --> Rollback within 1 hour
                 |
                 +-- 1.5-2x --> Hold rollout, investigate
                 |
                 +-- Normal --> Check user complaints
                                 |
                                 +-- 5+ critical --> Investigate, likely rollback
                                 |
                                 +-- Few --> Monitor, document
```

---

## Rollback Commands

### View Current Status

```bash
# Check current release status and version
stallion status --channel production

# Output shows:
# - Current bundle version
# - Rollout percentage
# - Active user count
# - Previous stable version
```

### Immediate Rollback

```bash
# Rollback to previous stable version
stallion rollback --channel production

# Verify rollback success
stallion status --channel production
```

### Rollback to Specific Version

```bash
# Rollback to a known good version
stallion rollback --version 2.4.0-bundle.2 --channel production
```

### Halt Rollout (Partial Rollback)

```bash
# Stop rollout without reverting existing users
# Sets rollout percentage to 0% - no new users receive update
stallion rollout --percentage 0 --channel production

# Users who already have the update keep it
# New users stay on previous version
```

### Staging Environment

```bash
# Test rollback in staging first if time permits
stallion rollback --channel staging

# Verify staging is stable before production rollback
stallion status --channel staging
```

---

## Step-by-Step Rollback Procedure

### Emergency Rollback Checklist

#### Immediate Actions (< 5 minutes)

```markdown
- [ ] 1. Confirm issue warrants rollback (check decision tree above)
- [ ] 2. Execute rollback command:
        `stallion rollback --channel production`
- [ ] 3. Verify rollback success:
        `stallion status --channel production`
- [ ] 4. Notify team via Slack:
        Post to #mobile-releases: "OTA rollback initiated for [version]. Reason: [brief description]"
```

#### Follow-up Actions (< 1 hour)

```markdown
- [ ] 5. Create incident ticket in Jira
        - Link to this runbook
        - Include timeline: issue detected -> rollback executed
        - Tag: ota-incident
- [ ] 6. Document timeline:
        - When issue first reported
        - When rollback decision made
        - When rollback executed
        - When stability confirmed
- [ ] 7. Verify crash-free rate stabilizing in Bugsnag
        - Should return to baseline (99.5%+) within 30 minutes
- [ ] 8. Assign root cause investigation to developer
```

#### Post-Mortem (< 24 hours)

```markdown
- [ ] 9. Complete root cause analysis
        - What caused the issue?
        - Why wasn't it caught in testing?
        - What tests/checks would have prevented it?
- [ ] 10. Document lessons learned
         - Update this runbook if process gaps found
         - Add test cases for similar issues
- [ ] 11. Fix issue on main branch
         - PR with fix
         - Include regression test
         - Get review from incident responder
- [ ] 12. Re-deploy via standard OTA process
         - Use staged rollout (5% -> 25% -> 50% -> 100%)
         - Extra monitoring during canary phase
```

---

## Post-Rollback Communication

### Slack Template for #mobile-releases

```
**OTA Rollback Complete**

**Version rolled back:** [bundle version, e.g., 2.4.0-bundle.5]
**Rollback to:** [previous bundle version, e.g., 2.4.0-bundle.4]
**Reason:** [brief description of issue]
**Impact:** [user percentage affected, e.g., "5% canary users"]
**Incident ticket:** [JIRA link]
**Status:** Investigating, users on stable version

Next update in 2 hours.
```

### Incident Ticket Template

```markdown
## OTA Incident: [Brief Description]

**Timeline:**
- [HH:MM] Issue first reported by [source]
- [HH:MM] Rollback decision made
- [HH:MM] Rollback executed
- [HH:MM] Stability confirmed

**Impact:**
- Users affected: [percentage]
- Duration of issue: [time]
- Symptoms: [what users experienced]

**Root Cause:**
[To be completed after investigation]

**Resolution:**
[To be completed after fix deployed]

**Prevention:**
[What changes will prevent recurrence]
```

---

## Who Can Trigger Rollback

| Role | Authority | When |
|------|-----------|------|
| Release captain | Primary | First point of contact for rollback |
| On-call engineer | Backup | If release captain unavailable |
| Any senior developer | Emergency | If both above unavailable and critical |

**Rollback authority is broad.** It's better to roll back unnecessarily than to delay during an incident. An unnecessary rollback has low cost (re-deploy fixed version). A delayed rollback has high cost (user impact, trust erosion).

---

## Rollback vs New Fix Decision

| Scenario | Recommended Action |
|----------|-------------------|
| Critical crash affecting many users | **Immediate rollback** |
| Minor bug, easy fix available | Consider fast fix + new OTA |
| Bug with unclear scope | **Rollback first, investigate second** |
| Performance regression | **Rollback** (can't easily diagnose under load) |
| UI glitch, non-blocking | Monitor, fix in next release |

**When in doubt, rollback.** It's easier to re-release a fixed version than to triage during an active incident.

---

## Testing Rollback (Before You Need It)

### Monthly Rollback Drill

Test the rollback procedure monthly so it's familiar when needed urgently.

```markdown
#### Rollback Drill Checklist

- [ ] 1. Deploy test bundle to staging channel
        `stallion release --channel staging --percentage 100`
- [ ] 2. Execute manual rollback
        `stallion rollback --channel staging`
- [ ] 3. Verify previous bundle restored
        `stallion status --channel staging`
- [ ] 4. Document any issues with process
        - CLI errors?
        - Authentication issues?
        - Unclear output?
- [ ] 5. Update this runbook if needed
```

### Pre-Production Checklist

Before any major OTA release, verify rollback capability:

```markdown
- [ ] Stallion CLI installed and authenticated
      Run: `stallion whoami`
- [ ] Rollback command tested in staging
      Run: `stallion rollback --channel staging`
- [ ] Team knows who can trigger rollback
      Confirm: Release captain, backup on-call
- [ ] Slack notifications working
      Verify: SLACK_WEBHOOK_RELEASES env var set
- [ ] Bugsnag dashboard accessible
      Verify: Can view crash-free rate in real-time
```

---

## Related Documentation

- [Stallion Integration Guide](./stallion-integration-guide.md) - SDK setup and configuration
- [Compatibility Matrix](./compatibility-matrix.md) - Bundle-binary version rules
- [Staged Rollout Procedure](./staged-rollout.md) - Progressive deployment with gates
- [Hotfix Fast Path](./hotfix-fast-path.md) - Emergency fix procedures

---

*Last updated: 2026-02-08*
*Owner: Mobile Team*
*Review: Monthly (with rollback drill)*
