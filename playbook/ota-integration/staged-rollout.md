# Staged Rollout Procedure

OTA releases follow a staged rollout to limit blast radius from bad updates. Automatic deployment stops at 5% canary; manual advancement requires monitoring validation.

## Overview

When a JS-only change merges to main, the CI automatically deploys to 5% of users. Advancing to broader rollout percentages is a manual process that requires checking monitoring metrics.

**Key principle:** Better to delay full rollout than to break the app for all users.

## Rollout Stages

| Stage | Percentage | Minimum Duration | Gate Criteria |
|-------|------------|------------------|---------------|
| Canary | 5% | 4 hours | Crash-free >= 99.9% |
| Beta | 25% | 12 hours | Crash-free >= 99.95% |
| Production | 50% | 24 hours | All metrics green, no complaints |
| Full | 100% | - | Final validation |

### Stage Details

**Canary (5%)**
- First users to receive the update
- Smallest possible blast radius
- Purpose: Detect obvious crashes and major issues
- Pass criteria: Crash-free rate at least 99.9%

**Beta (25%)**
- Expanded audience for more diverse device coverage
- Purpose: Detect edge cases not caught in canary
- Pass criteria: Crash-free rate at least 99.95%

**Production (50%)**
- Half of users now receiving the update
- Purpose: Validate at scale before full rollout
- Pass criteria: All metrics stable, no user complaints

**Full (100%)**
- Complete rollout
- Purpose: Deliver update to all users
- Note: Rollback still possible after full rollout

## Automatic Deployment

The CI workflow handles canary deployment automatically:

1. Developer merges PR to main
2. CI detects change type (js-only vs native)
3. If js-only: builds bundles and deploys to 5% canary
4. Slack notification sent to #mobile-releases
5. Release captain monitors and advances manually

**Native changes skip OTA** and require store release path.

## Monitoring Gates

**Check BEFORE advancing to next stage:**

### Pre-Advancement Checklist

- [ ] Minimum duration elapsed for current stage
- [ ] Crash-free rate >= threshold (check Bugsnag)
- [ ] No increase in error rate vs baseline
- [ ] No critical user complaints (#mobile-support)
- [ ] No automatic rollback events detected
- [ ] App performance metrics stable (load time, memory)

### Where to Check Metrics

| Metric | Source | How to Check |
|--------|--------|--------------|
| Crash-free rate | Bugsnag | Dashboard > Stability > Crash-free sessions |
| Error rate | Bugsnag | Dashboard > Errors > Rate trend |
| Rollback events | Stallion | Console > Releases > Rollback events |
| User complaints | Slack | #mobile-support channel |
| Performance | Analytics | Dashboard > Performance > Load time, Memory |

## Manual Advancement Commands

### Check Current Status

```bash
# Verify current rollout status
stallion status --channel production

# Output example:
# Channel: production
# Current Version: 2.4.0-bundle.5
# Rollout: 5%
# Deployed: 2 hours ago
# Rollback events: 0
```

### Advance to Next Stage

```bash
# Advance to 25% (after 4h at 5%)
stallion rollout --percentage 25 --channel production

# Advance to 50% (after 12h at 25%)
stallion rollout --percentage 50 --channel production

# Advance to 100% (after 24h at 50%)
stallion rollout --percentage 100 --channel production
```

### Post-Advancement

After each advancement:
1. Post update to #mobile-releases
2. Continue monitoring for next stage duration
3. Be prepared to rollback if issues arise

## Monitoring Integration

### Automated Crash-Free Check

```bash
# Check crash-free rate via Bugsnag API
# Replace with your project ID and API token

curl -s "https://api.bugsnag.com/projects/$BUGSNAG_PROJECT_ID/stability_trend" \
  -H "Authorization: Bearer $BUGSNAG_API_TOKEN" | \
  jq '.stability_trend.crash_free_rate'

# Expected output: 99.95 or higher
```

### Quick Status Script

```bash
#!/bin/bash
# ota-status.sh - Quick OTA rollout status check

echo "=== OTA Rollout Status ==="
echo ""

# Stallion status
echo "Stallion Deployment:"
stallion status --channel production
echo ""

# Crash-free rate (if Bugsnag API available)
if [ -n "$BUGSNAG_API_TOKEN" ]; then
  echo "Crash-Free Rate:"
  CRASH_FREE=$(curl -s "https://api.bugsnag.com/projects/$BUGSNAG_PROJECT_ID/stability_trend" \
    -H "Authorization: Bearer $BUGSNAG_API_TOKEN" | jq '.stability_trend.crash_free_rate')
  echo "  Current: $CRASH_FREE%"
  echo "  Threshold: 99.95%"
fi
```

## Decision Tree for Advancement

```
Current Stage Complete?
    |
    v
Check crash-free rate
    |
    +-- >= 99.95% --> Check error rate
    |                    |
    |                    +-- Stable --> Check user complaints
    |                    |                  |
    |                    |                  +-- None --> ADVANCE
    |                    |                  |
    |                    |                  +-- Some --> Investigate first
    |                    |
    |                    +-- Increased --> HOLD (investigate)
    |
    +-- 99.9% - 99.95% --> HOLD (investigate, may advance with caution)
    |
    +-- < 99.9% --> ROLLBACK (critical issue)
```

## Hold vs Rollback

### When to HOLD

Pause at current stage, don't advance. Metrics concerning but not critical.

**Hold Signals:**
- Crash-free 99.8%-99.95% (below target but not critical)
- Error rate increased but not doubled
- Few user complaints (not widespread)
- Investigating an anomaly

**Hold Actions:**
1. Don't advance to next stage
2. Investigate the issue
3. If issue is real: fix on main, deploy new canary
4. If issue is noise: document and continue monitoring
5. Advance once metrics stabilize

### When to ROLLBACK

Return to previous version. Metrics indicate production issue.

**Rollback Signals:**
- Crash-free < 99.5%
- Error rate 2x+ baseline
- Multiple critical user complaints
- Automatic rollback event detected
- Core functionality broken (auth, video, payment)

**Rollback Actions:**
1. Execute rollback immediately (see Rollback Procedure)
2. Notify team in #mobile-releases
3. Create incident ticket
4. Investigate root cause
5. Fix and redeploy via normal process

## Rollout Timeline Example

### Normal Rollout (3 days)

```
Day 1:
- 09:00 - PR merged to main
- 09:05 - OTA deploys to 5% canary (automatic)
- 09:10 - Slack notification: "OTA Canary Release (5%)"
- 13:00 - 4h check: crash-free 99.98%, no complaints
- 13:05 - Release captain advances to 25%

Day 2:
- 01:05 - 12h check: crash-free 99.96%, error rate stable
- 01:10 - Release captain advances to 50%

Day 3:
- 01:05 - 24h check: crash-free 99.97%, all green
- 01:10 - Release captain advances to 100%
- 01:15 - Slack notification: "OTA Full Rollout Complete"
```

### Rollout with Hold

```
Day 1:
- 09:00 - PR merged to main
- 09:05 - OTA deploys to 5% canary
- 13:00 - 4h check: crash-free 99.92% (below 99.95%)
- 13:05 - HOLD: Investigate anomaly

Day 2:
- 09:00 - Investigation complete: edge case on older Android
- 09:05 - Fix PR merged to main
- 09:10 - New canary deployed (supersedes previous)
- 13:10 - 4h check: crash-free 99.99%
- 13:15 - Advance to 25%
```

## Compressed Rollout (Hotfixes)

For critical hotfixes, compressed timeline:

| Stage | Percentage | Duration |
|-------|------------|----------|
| Canary | 5% | 1 hour |
| Full | 100% | - |

### Compressed Rollout Requirements

- [ ] PR has `hotfix` label
- [ ] Release captain approval
- [ ] Single-focus fix (no bundled changes)
- [ ] Continuous monitoring during 1-hour canary
- [ ] Ready to rollback immediately if issues

### Compressed Rollout Commands

```bash
# Deploy hotfix to canary
stallion release --channel production --percentage 5 --notes "HOTFIX: [description]"

# After 1 hour, if metrics green
stallion rollout --percentage 100 --channel production

# Post to #mobile-releases
# "HOTFIX deployed to 100%. Monitoring actively."
```

## Notifications

### Automatic Notifications

| Event | Channel | Content |
|-------|---------|---------|
| Canary deploy | #mobile-releases | Commit, message, 5% rollout |
| Deployment failed | #mobile-releases | Error details, workflow link |
| Auto-rollback | #mobile-releases | Alert, previous version |

### Manual Notifications

Release captain posts these manually:

**Stage Advancement:**
```
OTA Update: Advanced to [25%/50%/100%]
Version: [bundle version]
Metrics: Crash-free [X]%, Error rate [stable/increased X%]
Next check: [time]
```

**Hold Decision:**
```
OTA Update: HOLDING at [5%/25%/50%]
Reason: [description]
Investigating: [what]
ETA: [when next update]
```

**Rollback:**
```
[URGENT] OTA Rollback Executed
Rolled back from: [version]
Rolled back to: [previous version]
Reason: [description]
Incident ticket: [link]
```

## Frequently Asked Questions

**Q: What if I need to deploy urgently?**
A: Use compressed rollout for hotfixes. Still requires 1-hour canary minimum.

**Q: Can I skip the canary stage?**
A: No. Even hotfixes must go through canary. The 1-hour minimum is non-negotiable.

**Q: What if crash-free rate is borderline (99.94%)?**
A: HOLD and investigate. Don't advance until confident it's noise, not a real issue.

**Q: Who can advance the rollout?**
A: Release captain or on-call engineer. Document in #mobile-releases who is advancing.

**Q: What if it's Friday afternoon?**
A: Don't start a new rollout. Let existing rollouts complete but don't advance past 50% until Monday.

---
*Last updated: Phase 07-04 (OTA Integration)*
*See also: stallion-integration-guide.md, compatibility-matrix.md, rollback-procedure.md*
