# FLAG-02: Feature Flag Naming Conventions

## Overview

Consistent flag naming is foundational to a maintainable feature flag system. Good names enable:

- **Discoverability** - Team members can search and find flags without guessing
- **Self-documentation** - The flag name tells you what it does and why it exists
- **Automation** - Tooling can enforce naming rules and detect stale flags
- **Ownership** - Feature area maps to responsible team

A flag named `test_flag` tells you nothing. A flag named `release.video_new_player` tells you it's a short-lived release flag for a new feature in the video module.

## The Convention

All feature flags follow this naming pattern:

```
{type}.{feature_area}_{description}
```

**Pattern (regex):**
```
/^(release|bugfix|ops|experiment)\.[a-z][a-z0-9_]*$/
```

**Rules:**
- All lowercase letters
- Underscores (`_`) for word separation within description
- Single dot (`.`) separating type from feature area
- No spaces, no hyphens, no camelCase, no PascalCase
- Feature area and description combined (e.g., `video_new_player` not `video.new_player`)

## Flag Types

Four flag types exist, each with different purposes and lifecycles:

### `release` - Feature Release Flags

**Purpose:** Hide incomplete features during development until ready for users.

**Lifecycle:** Short-lived, default 30 days. Remove after feature is fully rolled out.

**Examples:**
- `release.video_new_player` - New video player implementation
- `release.checkout_redesign` - Redesigned checkout flow
- `release.profile_dark_mode` - Dark mode for profile screens

**When to use:** Any new feature that ships incrementally. Allows merging to trunk while hiding work in progress.

### `bugfix` - Bug Fix Rollout Flags

**Purpose:** Control rollout of bug fixes that may have risk of regression.

**Lifecycle:** Short-lived, default 14 days. Remove after fix is stable in production.

**Examples:**
- `bugfix.checkout_validation` - Fix for checkout validation edge case
- `bugfix.payment_retry_logic` - Improved payment retry handling
- `bugfix.auth_token_refresh` - Fixed token refresh race condition

**When to use:** Bug fixes that touch multiple code paths or have regression risk. Not needed for simple, isolated fixes.

### `ops` - Operational Flags (Kill Switches)

**Purpose:** Circuit breakers and kill switches for operational control in production.

**Lifecycle:** Permanent, no expiration. These are infrastructure, not temporary.

**Examples:**
- `ops.video_enabled` - Kill switch for entire video feature
- `ops.payment_enabled` - Kill switch for payment processing
- `ops.search_enabled` - Kill switch for search functionality

**When to use:** Any feature that needs instant disable capability in production without deploying code. Critical for incident response.

### `experiment` - A/B Test and Experiment Flags

**Purpose:** Control experiments and A/B tests for data collection.

**Lifecycle:** Short-lived, default 30 days. Remove after experiment concludes and data is analyzed.

**Examples:**
- `experiment.onboarding_flow_v2` - Testing new onboarding flow
- `experiment.checkout_single_page` - Testing single-page checkout
- `experiment.search_algorithm_v3` - Testing new search ranking

**When to use:** Controlled experiments where you need to measure impact. Requires analytics integration.

## Feature Areas

Feature areas map flags to domain modules and owning teams. Define 5-7 areas based on your codebase structure.

**Suggested areas (customize to your modules):**

| Area | Description | Typical Owner |
|------|-------------|---------------|
| `video` | Video playback, player UI, streaming | Video Team |
| `auth` | Authentication, authorization, sessions | Platform Team |
| `payment` | Payment processing, subscriptions | Payments Team |
| `checkout` | Cart, checkout flow, orders | Commerce Team |
| `profile` | User profile, settings, preferences | Product Team |
| `search` | Search functionality, filters, results | Search Team |
| `onboarding` | User onboarding, tutorials, first-run | Growth Team |

**Customization guidance:**
- Each area should map to a team or individual owner
- Areas should match your codebase's module structure
- Add areas as needed, but avoid granularity explosion (keep to 5-10 max)
- Document any new areas in this file

## Examples

### Good Names

| Flag Name | Breakdown | Why It's Good |
|-----------|-----------|---------------|
| `release.video_new_player` | type=release, area=video, desc=new_player | Clear: releasing new player in video module |
| `bugfix.checkout_validation` | type=bugfix, area=checkout, desc=validation | Clear: fixing validation in checkout |
| `ops.payment_enabled` | type=ops, area=payment, desc=enabled | Clear: kill switch for payments |
| `experiment.onboarding_flow_v2` | type=experiment, area=onboarding, desc=flow_v2 | Clear: testing v2 of onboarding flow |
| `release.auth_biometric_login` | type=release, area=auth, desc=biometric_login | Clear: releasing biometric login feature |

### Bad Names (With Corrections)

| Bad Name | Problem | Corrected Name |
|----------|---------|----------------|
| `new_feature` | No type prefix, vague description | `release.{area}_specific_feature` |
| `release.NewVideoPlayer` | camelCase violates convention | `release.video_new_player` |
| `test_flag` | Vague, no type, non-descriptive | `experiment.{area}_specific_test` |
| `release.video-player` | Hyphen instead of underscore | `release.video_player` |
| `VIDEO_PLAYER` | All caps, no type, no area | `release.video_player` |
| `release.video.new.player` | Multiple dots (only one allowed) | `release.video_new_player` |
| `ff_video_player` | Custom prefix, no standard type | `release.video_player` |

## Enforcement

### Code Review Checklist

During PR review, verify:

- [ ] Flag name follows `{type}.{feature_area}_{description}` pattern
- [ ] Type is one of: `release`, `bugfix`, `ops`, `experiment`
- [ ] Feature area is from the defined list (or documented if new)
- [ ] Description is lowercase with underscores only
- [ ] Flag is added to centralized `flags.ts` (not inline strings)

### ESLint Rule (Conceptual)

```typescript
// Custom ESLint rule to enforce naming convention at CI time
const VALID_FLAG_PATTERN = /^(release|bugfix|ops|experiment)\.[a-z][a-z0-9_]*$/;

// Rule validates all flag keys in flags.ts match the pattern
// Fails CI if naming convention is violated
```

### Central flags.ts

All flags MUST be defined in a single source of truth file:

```typescript
// src/services/featureFlags/flags.ts

export const FLAGS = {
  'release.video_new_player': {
    type: 'release' as const,
    default: false,
    description: 'Enables the new video player implementation',
    owner: 'video-team',
    createdAt: '2026-02-07',
    expiresAt: '2026-03-07',
    jiraTicket: 'VIDEO-123',
  },
  // ... all other flags
} as const;

export type FlagKey = keyof typeof FLAGS;
```

**Benefits of centralization:**
- Type-safe flag keys (compile-time error for typos)
- Single grep/search location
- Metadata attached to every flag
- Easy to audit and review

## Quick Reference Card

```
+----------------------------------------------------------+
|            FEATURE FLAG NAMING CONVENTION                 |
+----------------------------------------------------------+
|                                                          |
|  Pattern: {type}.{feature_area}_{description}            |
|                                                          |
|  TYPES:                                                  |
|    release   - New features (30 days)                    |
|    bugfix    - Bug fix rollout (14 days)                 |
|    ops       - Kill switches (permanent)                 |
|    experiment- A/B tests (30 days)                       |
|                                                          |
|  AREAS (customize to your modules):                      |
|    video | auth | payment | checkout | profile |         |
|    search | onboarding                                   |
|                                                          |
|  RULES:                                                  |
|    - All lowercase                                       |
|    - Underscores for word separation                     |
|    - One dot between type and area_description           |
|    - No hyphens, no camelCase                            |
|                                                          |
|  EXAMPLES:                                               |
|    release.video_new_player                              |
|    bugfix.checkout_validation                            |
|    ops.payment_enabled                                   |
|    experiment.onboarding_flow_v2                         |
|                                                          |
+----------------------------------------------------------+
```

---

**See also:**
- [FLAG-03: Flag Lifecycle Management](./lifecycle.md) - Expiration rules and cleanup process
