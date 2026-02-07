# Branching Strategy

**Core Principle: Main is always releasable.**

All development happens on main or short-lived feature branches. Feature branches exist only for code review and CI verification, not long-term development.

## Feature Branch Rules

### Duration

| Target | Maximum |
|--------|---------|
| Same-day or next-day merge | 48 hours (2 days) |

Branches older than 2 days violate trunk-based development principles. They accumulate merge conflicts, delay integration, and create risk.

### Scope

- **One developer** (or pair) per branch
- **One concern** per branch
- **Under 400 lines** changed (see [Small PR Guidelines](../developer-workflow/small-pr-guidelines.md))

### Lifecycle

```
1. Create branch from main
2. Develop (max 2 days)
3. Open PR for review
4. CI passes, review approved
5. Merge to main
6. Delete branch immediately
```

## Naming Convention

All branches follow the pattern: `{type}/{ticket}-{description}`

| Type | When to Use | Example |
|------|-------------|---------|
| `feature/` | New functionality | `feature/VIDEO-123-player-controls` |
| `fix/` | Bug fixes | `fix/VIDEO-456-playback-stutter` |
| `refactor/` | Code restructure | `refactor/VIDEO-789-extract-strategy` |
| `chore/` | Maintenance (no ticket required) | `chore/deps-update-react-native` |
| `docs/` | Documentation updates | `docs/api-reference-update` |

### Release Branches

Format: `release/vX.Y.Z`

Examples: `release/v2.4.0`, `release/v2.4.1`

See [Release Branch Protocol](./release-branch-protocol.md) for release branch rules.

### Hotfix Branches

Format: `hotfix/{ticket}-{description}`

Example: `hotfix/VIDEO-999-crash-on-launch`

Hotfix branches are created from main, merged to main, then cherry-picked to release.

## Breaking Down Large Work

Work exceeding 2 days must be decomposed. Use these techniques:

### 1. Feature Flags

Merge incomplete work behind a flag. The code ships to production but remains hidden until ready.

```typescript
// Merge today, enable next week
if (flags.isEnabled('release.video_new_player')) {
  return <NewVideoPlayer />;
}
return <LegacyPlayer />;
```

See [Feature Flags](../feature-flags/index.md) for implementation details.

### 2. Stacked PRs

Break dependent changes into sequential, reviewable chunks:

```
PR 1: Add data model (merge first)
  └── PR 2: Add API layer (depends on PR 1)
       └── PR 3: Add UI component (depends on PR 2)
```

Each PR is small, focused, and merges within 2 days.

### 3. Multiple Focused Branches

Split by concern, not by layer:

| Instead of... | Do this... |
|---------------|------------|
| One 5-day "video player rewrite" branch | Branch 1: Extract strategy interface (1 day) |
| | Branch 2: Implement new strategy behind flag (1 day) |
| | Branch 3: Wire up new strategy with toggle (1 day) |

### Example: 5-Day Feature to 3 Branches

**Scenario:** New video analytics feature estimated at 5 days.

**Decomposition:**

| Branch | Scope | Duration | Flag Needed? |
|--------|-------|----------|--------------|
| `feature/VIDEO-100-analytics-types` | Add TypeScript types and interfaces | 4 hours | No |
| `feature/VIDEO-100-analytics-service` | Implement analytics service | 1 day | Yes (disabled) |
| `feature/VIDEO-100-analytics-ui` | Add UI components with service calls | 1 day | Yes (still disabled) |

Enable flag when all pieces are merged and tested together on main.

## Branch Age Alerts

Branches older than 2 days are flagged:

- **Danger JS** warns in PR review when branch age exceeds 48 hours
- **Stale branches** may be closed with warning after 7 days of inactivity
- **Release blocking** branches violating age limit require tech lead approval

### What to Do If Your Branch Is Getting Old

1. **Assess scope** - Is the PR too large? Split it.
2. **Check blockers** - Is review delayed? Ping reviewers.
3. **Use flags** - Can you merge partial work behind a flag?
4. **Communicate** - If truly stuck, discuss with team.

## Why This Matters

| Without short-lived branches... | With short-lived branches... |
|--------------------------------|------------------------------|
| Merge conflicts accumulate | Conflicts are small, easy to resolve |
| Integration delayed to end | Continuous integration |
| Big-bang releases | Incremental releases |
| Long feedback loops | Fast feedback |
| Hidden integration bugs | Problems surface early |

## Related Documentation

| Document | Relationship |
|----------|-------------|
| [Small PR Guidelines](../developer-workflow/small-pr-guidelines.md) | 400-line target supports 2-day branches |
| [Feature Flags](../feature-flags/index.md) | Enable merging incomplete work |
| [PR Review Process](../developer-workflow/pr-review-process.md) | 4-hour first response prevents branch aging |
| [Release Branch Protocol](./release-branch-protocol.md) | Release branches follow stricter lifecycle |

---

*This document establishes Pattern 1 from the trunk-based development research. For release branch rules, see [Release Branch Protocol](./release-branch-protocol.md).*
