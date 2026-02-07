# FLAG-03: Feature Flag Lifecycle Management

## Overview

Feature flags solve one problem (ship safely) but create another: flag accumulation. Without lifecycle management, flags become technical debt - stale code paths that nobody maintains but everybody fears to remove.

**Why lifecycle matters:**
- **Clarity of ownership** - Every flag has a responsible person
- **Predictable cleanup** - Flags don't live forever by accident
- **Reduced complexity** - Fewer flags = simpler codebase
- **Safer removals** - Structured process prevents accidental breakage

The goal: zero flags older than 90 days (except permanent ops flags).

## Required Metadata

Every flag in `flags.ts` MUST have these fields:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `type` | `'release' \| 'bugfix' \| 'ops' \| 'experiment'` | Yes | Determines lifecycle duration |
| `default` | `boolean` | Yes | Default value when flag not in Remote Config |
| `description` | `string` | Yes | What the flag controls (human readable) |
| `owner` | `string` | Yes | Team or individual responsible for cleanup |
| `createdAt` | `string` (ISO date) | Yes | When the flag was created |
| `expiresAt` | `string \| null` (ISO date) | Yes | When the flag should be removed (null only for ops) |
| `jiraTicket` | `string` | Recommended | Link to feature/bugfix ticket |

**Example with all metadata:**

```typescript
'release.video_new_player': {
  type: 'release' as const,
  default: false,
  description: 'Enables the new video player implementation',
  owner: 'video-team',
  createdAt: '2026-02-07',
  expiresAt: '2026-03-09',  // 30 days from creation
  jiraTicket: 'VIDEO-123',
},
```

## Lifecycle by Flag Type

Flag type determines default lifecycle duration. See [naming conventions](./naming-conventions.md) for type definitions.

### Release Flags (30-day default)

```
CREATE -----> ROLL OUT -----> FULL ON -----> CLEANUP
   |             |               |              |
 Day 0        Day 1-14       Day 15-25      Day 30
   |             |               |              |
Create flag   Gradual        100% enabled    Remove flag
with default  rollout        Remove flag     and code paths
false         (%, targeting) checks
```

**Rules:**
- Default lifecycle: 30 days from creation
- Max extension: Two 30-day extensions (90 days total max)
- Trigger cleanup when: Feature fully rolled out to 100%
- Remove: Both flag checks AND dead code paths

### Bugfix Flags (14-day default)

```
CREATE -----> ROLL OUT -----> VERIFY -----> CLEANUP
   |             |               |              |
 Day 0        Day 1-7        Day 8-12       Day 14
   |             |               |              |
Create flag   Gradual        Monitor for    Remove flag
targeting     rollout        regressions    and old path
affected
users first
```

**Rules:**
- Default lifecycle: 14 days from creation
- Max extension: One 14-day extension (28 days total max)
- Trigger cleanup when: Fix verified stable in production
- Remove: Flag checks, old buggy code path

### Ops Flags (Permanent)

```
CREATE -----> CONFIGURE -----> MAINTAIN
   |             |                |
 Day 0        Day 1+           Ongoing
   |             |                |
Create kill   Set default      Document in
switch        value (usually   runbooks
              true for
              "enabled")
```

**Rules:**
- No expiration (`expiresAt: null`)
- Must have runbook documentation
- Review annually for relevance
- Default typically `true` (feature enabled; flag exists to disable)

### Experiment Flags (30-day default)

```
CREATE -----> RUN TEST -----> ANALYZE -----> CLEANUP
   |             |               |              |
 Day 0        Day 1-21       Day 22-28      Day 30
   |             |               |              |
Create flag   Collect data   Analyze        Remove flag
Set variants  (analytics     results        Implement winner
              integration)   Decide winner  or discard
```

**Rules:**
- Default lifecycle: 30 days from creation
- Max extension: One 30-day extension (60 days total max)
- Trigger cleanup when: Experiment concluded and decision made
- Remove: All variants except winner (or all if experiment failed)

## Cleanup Process

### Weekly Review (15 minutes)

Every week, review flags approaching expiration:

1. **Query flags expiring in 7 days:**
   ```typescript
   // In flags.ts or separate script
   const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
   const now = new Date();

   const expiringFlags = Object.entries(FLAGS)
     .filter(([_, config]) => {
       if (!config.expiresAt) return false;
       const expiry = new Date(config.expiresAt);
       const daysUntil = (expiry.getTime() - now.getTime()) / (24 * 60 * 60 * 1000);
       return daysUntil <= 7 && daysUntil > 0;
     });
   ```

2. **For each expiring flag, owner must:**
   - Confirm rollout is complete (if release/bugfix)
   - Confirm experiment concluded (if experiment)
   - Create cleanup ticket if ready
   - Request extension if not ready (with justification)

### Cleanup Ticket Template

```markdown
## Flag Cleanup: {flag_name}

**Flag:** `{type}.{feature_area}_{description}`
**Owner:** {owner}
**Created:** {createdAt}
**Expires:** {expiresAt}
**JIRA:** {jiraTicket}

### Checklist

- [ ] Verify flag is 100% rolled out (or experiment concluded)
- [ ] Remove all flag checks from code (search for flag key)
- [ ] Remove dead code path (the "off" branch for release flags)
- [ ] Update tests that mock this flag
- [ ] Remove flag from `flags.ts`
- [ ] Remove from Firebase Remote Config console
- [ ] PR reviewed and merged
```

### PR Requirements for Cleanup

Cleanup PRs MUST:

1. **Remove ALL references** - No orphaned flag checks
2. **Remove dead code** - Don't leave the "off" branch
3. **Update tests** - Remove both-state tests, keep behavior tests
4. **Update flags.ts** - Remove the flag definition
5. **Document in PR** - Why this flag is being removed

**Cleanup PR template:**
```markdown
## Flag Removal: `release.video_new_player`

### Summary
Removing feature flag after successful rollout. Feature has been 100% enabled
for 7 days with no issues.

### Changes
- Removed flag checks from VideoPlayer.tsx, VideoScreen.tsx
- Removed legacy player code (old path is now dead code)
- Updated tests to only test new behavior
- Removed flag from flags.ts

### Verification
- [ ] No remaining references to `release.video_new_player` in codebase
- [ ] Tests pass
- [ ] Feature still works as expected
```

## Stale Flag Detection

### ESLint Rule (Conceptual)

```typescript
// Warn on flags past expiresAt
// Add to CI to fail builds on expired flags (after grace period)

const GRACE_PERIOD_DAYS = 7; // Allow 7 days past expiration before failing

function checkFlagExpiration(flags: typeof FLAGS) {
  const now = new Date();
  const staleFlags = [];

  for (const [key, config] of Object.entries(flags)) {
    if (!config.expiresAt) continue;

    const expiry = new Date(config.expiresAt);
    const daysPastExpiry = (now.getTime() - expiry.getTime()) / (24 * 60 * 60 * 1000);

    if (daysPastExpiry > GRACE_PERIOD_DAYS) {
      staleFlags.push({ key, daysPastExpiry: Math.floor(daysPastExpiry) });
    }
  }

  return staleFlags;
}
```

### CI Check

Add to CI pipeline:

```yaml
# Example GitHub Actions step
- name: Check for expired flags
  run: |
    node scripts/check-expired-flags.js
    # Fails if any flags are more than 7 days past expiresAt
```

### Notification System

Configure alerts for:

| Trigger | Action | Channel |
|---------|--------|---------|
| Flag expires in 7 days | Notify owner | Slack/Teams DM |
| Flag expires in 3 days | Notify owner + team | Team channel |
| Flag expired (grace period) | Alert + block CI | Team channel + CI |

## Flag Review Meeting

**Cadence:** Weekly or biweekly (15-30 minutes)
**Attendees:** Tech leads or flag owners
**Agenda:**

1. **Review current flags** (5 min)
   - How many active flags?
   - Any without owners?

2. **Expiring flags** (10 min)
   - Which flags expire this week?
   - Status of each (ready to clean up? need extension?)

3. **Extensions** (5 min)
   - Any extension requests?
   - Justification required

4. **Actions** (5 min)
   - Assign cleanup tickets
   - Schedule any needed code changes

## Extension Process

When a flag needs more time:

### Requirements

1. **Update expiresAt in flags.ts:**
   ```typescript
   'release.video_new_player': {
     // ... other fields
     expiresAt: '2026-04-07',  // Extended from 2026-03-07
   },
   ```

2. **Add extension comment:**
   ```typescript
   'release.video_new_player': {
     // ... other fields
     expiresAt: '2026-04-07',
     // EXTENSION 1 (2026-03-07): Waiting for iOS approval
   },
   ```

3. **Create tracking ticket** for the extended timeline

### Extension Limits

| Flag Type | Default | Max Extensions | Max Total Lifetime |
|-----------|---------|----------------|-------------------|
| release | 30 days | 2 x 30 days | 90 days |
| bugfix | 14 days | 1 x 14 days | 28 days |
| ops | Permanent | N/A | N/A |
| experiment | 30 days | 1 x 30 days | 60 days |

**If max extensions exceeded:** Escalate to tech lead. Flag may need architectural review - why can't this ship?

## flags.ts Complete Template

```typescript
// src/services/featureFlags/flags.ts

/**
 * Centralized feature flag definitions
 *
 * RULES:
 * - All flags MUST be defined here (no inline strings)
 * - All flags MUST have complete metadata
 * - Flag names follow: {type}.{feature_area}_{description}
 * - Only ops flags may have null expiresAt
 *
 * See: playbook/feature-flags/naming-conventions.md
 * See: playbook/feature-flags/lifecycle.md
 */

export interface FlagConfig {
  type: 'release' | 'bugfix' | 'ops' | 'experiment';
  default: boolean;
  description: string;
  owner: string;
  createdAt: string;      // ISO date: YYYY-MM-DD
  expiresAt: string | null; // ISO date or null for ops
  jiraTicket?: string;
}

export const FLAGS: Record<string, FlagConfig> = {
  // ============================================
  // RELEASE FLAGS (30-day lifecycle)
  // ============================================

  'release.video_new_player': {
    type: 'release',
    default: false,
    description: 'Enables the new video player implementation',
    owner: 'video-team',
    createdAt: '2026-02-07',
    expiresAt: '2026-03-09',
    jiraTicket: 'VIDEO-123',
  },

  // ============================================
  // BUGFIX FLAGS (14-day lifecycle)
  // ============================================

  'bugfix.checkout_validation': {
    type: 'bugfix',
    default: false,
    description: 'Fixes checkout validation bug spanning payment and cart',
    owner: 'payments-team',
    createdAt: '2026-02-07',
    expiresAt: '2026-02-21',
    jiraTicket: 'PAY-456',
  },

  // ============================================
  // OPS FLAGS (permanent kill switches)
  // ============================================

  'ops.video_enabled': {
    type: 'ops',
    default: true,  // Feature ON by default; flag exists to disable
    description: 'Kill switch for video playback feature',
    owner: 'platform-team',
    createdAt: '2026-02-07',
    expiresAt: null,  // Permanent
  },

  'ops.payment_enabled': {
    type: 'ops',
    default: true,
    description: 'Kill switch for payment processing',
    owner: 'payments-team',
    createdAt: '2026-02-07',
    expiresAt: null,
  },

  // ============================================
  // EXPERIMENT FLAGS (30-day lifecycle)
  // ============================================

  'experiment.onboarding_flow_v2': {
    type: 'experiment',
    default: false,
    description: 'A/B test for new onboarding flow',
    owner: 'growth-team',
    createdAt: '2026-02-07',
    expiresAt: '2026-03-09',
    jiraTicket: 'GROWTH-789',
  },
} as const;

export type FlagKey = keyof typeof FLAGS;
```

---

**See also:**
- [FLAG-02: Naming Conventions](./naming-conventions.md) - Flag type determines lifecycle duration
