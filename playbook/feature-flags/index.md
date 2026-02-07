# Feature Flags

**Enable safe merging of incomplete features to main without shipping to users.**

Feature flags (also called feature toggles) let you deploy code to production while controlling who sees it. This enables trunk-based development: merge early, merge often, release when ready.

## Quick Links

| Document | Purpose |
|----------|---------|
| [Abstraction Layer](./abstraction-layer.md) | Wrap Firebase Remote Config for testability and provider-agnostic code |
| [Build vs Runtime](./build-vs-runtime.md) | Decision framework: when to use compile-time vs dynamic flags |
| [Naming Conventions](./naming-conventions.md) | How to name flags consistently: `{type}.{area}_{description}` |
| [Lifecycle Management](./lifecycle.md) | Expiration rules, cleanup process, and ownership |
| [Testing Requirements](./testing.md) | Test both flag states before merge |
| [Multi-File Strategy](./multi-file-strategy.md) | Branch by Abstraction pattern for changes spanning multiple files |

## Flag Types at a Glance

| Type | Purpose | Default Lifetime | Example |
|------|---------|------------------|---------|
| `release` | Hide incomplete features | 30 days | `release.video_new_player` |
| `bugfix` | Control bug fix rollout | 14 days | `bugfix.checkout_validation` |
| `ops` | Kill switches, circuit breakers | Permanent | `ops.video_enabled` |
| `experiment` | A/B tests, experiments | 30 days | `experiment.onboarding_flow_v2` |

## Getting Started Checklist

Adding your first feature flag:

1. **Define the flag in `flags.ts`**
   - Use naming convention: `{type}.{area}_{description}`
   - Set expiration date based on flag type
   - Assign owner (team or individual)

2. **Add to Firebase Remote Config**
   - Create parameter with same key
   - Set default value
   - Configure targeting if needed (% rollout)

3. **Use via abstraction layer**
   - React: `useFeatureFlag('release.my_feature')`
   - Service: inject `FeatureFlagService`

4. **Test both states**
   - Use `MockFeatureFlags` in unit tests
   - Test flag ON and flag OFF paths

5. **Plan for cleanup**
   - Create ticket with due date = `expiresAt`
   - Link to feature ticket

## Related Documentation

Feature flags are foundational to trunk-based development. Related phases:

| Phase | Relationship |
|-------|-------------|
| **CI Pipeline** (Phase 2) | Runs flag expiration checks, test coverage validation |
| **Developer Workflow** (Phase 3) | Daily workflow using flags for work-in-progress |
| **Trunk-Based Development** (Phase 4) | Flags enable merging incomplete work to main |

---

*This documentation covers FLAG-01 through FLAG-06 from the feature flags roadmap.*
