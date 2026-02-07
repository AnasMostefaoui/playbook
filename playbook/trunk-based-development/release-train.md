# Release Train Model

**Core Principle: "The train leaves on schedule, regardless of who is on the platform."**

Release dates are fixed. Features are variable. If a feature is not ready, it waits for the next train. This model eliminates scope-based release delays and creates predictable delivery cadence.

## Why Release Train?

| Old Approach | Release Train |
|--------------|---------------|
| "Release when feature X is done" | Release on schedule, feature X uses flag if incomplete |
| Scope determines timing | Timing is fixed, scope adapts |
| Unpredictable delivery | Predictable biweekly cadence |
| Pressure to rush incomplete features | Features either make the train or wait |

## Biweekly Cadence

Each release cycle spans two weeks with defined milestones.

| Day | Milestone | Activity |
|-----|-----------|----------|
| Week 1, Monday | Cycle Start | New development cycle begins |
| Week 1, Friday | Feature Freeze Warning | Announce upcoming freeze; incomplete features prepare flags |
| Week 2, Monday | Code Freeze / Branch Cut | Release branch created; only bug fixes allowed |
| Week 2, Tuesday | QE Testing | Smoke testing on release branch |
| Week 2, Wednesday | Store Submission | Submit to App Store and Play Store |
| Week 2, Friday | Staged Rollout | Begin 1% -> 10% -> 50% -> 100% rollout |

### Schedule Calendar

Maintain a shared calendar with all release dates:

- Plan 6 releases ahead (12 weeks visibility)
- Announce schedule at start of each quarter
- All team members subscribe to release calendar
- No surprises: everyone knows when trains leave

## Feature Freeze vs Code Freeze

Two distinct freeze points prevent last-minute chaos.

### Feature Freeze (T-3 Days)

| Allowed | Not Allowed |
|---------|-------------|
| Bug fixes | New features |
| Test improvements | New UI components |
| Documentation | New API endpoints |
| Performance fixes | Refactoring |

**Purpose:** Stop new features from destabilizing main before branch cut.

### Code Freeze (T-2 Days)

| Allowed | Not Allowed |
|---------|-------------|
| Critical bug fixes (cherry-picked) | Any direct commits to release |
| Version bumps | Features (even if "almost done") |
| Release notes | Dependency updates |

**Purpose:** Stabilize release branch for submission.

## What Happens When Features Miss the Train

Features that are not ready follow this protocol:

```
Feature not ready by Feature Freeze?
    │
    ├── Is feature behind a feature flag?
    │   ├── YES → Merge to main with flag OFF
    │   │         Feature ships disabled, enables next train
    │   │
    │   └── NO → Can you add a flag quickly?
    │       ├── YES → Add flag, merge with flag OFF
    │       │
    │       └── NO → Feature stays on branch
    │                Waits for next train (2 weeks)
    │
    └── DO NOT delay the train for incomplete features
```

### Key Points

1. **Feature stays behind feature flag** - Reference [Feature Flags](../../feature-flags/feature-flag-service.md)
2. **Feature merges to main but disabled** - Code ships, functionality waits
3. **Feature waits for next train (2 weeks)** - Predictable timeline for stakeholders
4. **No release delays for incomplete features** - Train leaves on time, always

## Captain Rotation

One release captain per train distributes knowledge and prevents bottlenecks.

### Rotation Principles

| Principle | Implementation |
|-----------|----------------|
| One captain per release | Each biweekly train has one owner |
| Rotation order defined in advance | 3 months visibility on rotation schedule |
| Swaps allowed with notice | Must swap at least 1 week in advance |
| Shadow period for new captains | New captains observe one release before solo |

### Why Rotate?

- **Knowledge distribution** - Everyone understands the release process
- **No single point of failure** - Multiple people can ship releases
- **Reduced burnout** - Captain duties are shared across team
- **Cross-training** - Team members grow their skills

### Rotation Schedule Example

| Release | Captain | Shadow |
|---------|---------|--------|
| v2.4.0 (Feb 12) | @alice | @bob |
| v2.5.0 (Feb 26) | @bob | - |
| v2.6.0 (Mar 12) | @charlie | @diana |
| v2.7.0 (Mar 26) | @diana | - |

## Captain Responsibilities

### Before Cut (T-3 to T-2)

- [ ] Announce upcoming freeze in #mobile-releases
- [ ] Review main branch health (all CI gates passing)
- [ ] Confirm no critical bugs (P0/P1) blocking release
- [ ] Draft release notes from merged PRs
- [ ] Coordinate with QE on test readiness
- [ ] Complete handoff call with previous captain

### Day of Cut (T-2)

- [ ] Verify main passes all CI gates
- [ ] Create release branch: `release/vX.Y.Z`
- [ ] Commit version bump
- [ ] Announce cut in #mobile-releases with release notes link
- [ ] Confirm QE has started smoke testing

### Release Branch Active (T-2 to T)

- [ ] Monitor for bug reports from QE and team
- [ ] Triage incoming issues (P0/P1 = cherry-pick, P2+ = next train)
- [ ] Approve/reject cherry-pick requests
- [ ] Monitor release branch CI (must stay green)
- [ ] Coordinate with QE on blocking issues

### Submission Day (T)

- [ ] Verify releasable criteria met (see [Releasable Criteria](./releasable-criteria.md))
- [ ] Confirm QE sign-off received
- [ ] Submit to App Store
- [ ] Submit to Play Store
- [ ] Announce submission in #mobile-releases

### Post-Submission (T to T+3)

- [ ] Monitor staged rollout metrics (crash-free rate, ANR rate)
- [ ] Coordinate hotfix if needed (see [Release Branch Protocol](./release-branch-protocol.md))
- [ ] Announce full rollout when 100% reached
- [ ] Delete release branch after successful rollout
- [ ] Handoff to next captain
- [ ] Add retro notes (what went well, what to improve)

## Handoff Protocol

Smooth handoffs prevent context loss between captains.

### Outgoing Captain Responsibilities

1. **Brief incoming captain** on:
   - Current release status (submitted? rolling out?)
   - Any known issues or callouts
   - Lessons learned from this release

2. **Share artifacts**:
   - Link to release captain issue
   - Link to release notes
   - Any draft retro notes

3. **Remain available** for questions during incoming captain's first 2 days

### Incoming Captain Responsibilities

1. **Accept handoff meeting** before your release cycle starts
2. **Review previous release captain issue** for context
3. **Update rotation calendar** if any changes needed
4. **Create your release captain issue** from template

### Shadow Period

New captains shadow for one complete release before going solo:

| Release | New Captain Role | Experienced Captain Role |
|---------|------------------|--------------------------|
| First release | Shadow (observe, ask questions) | Primary (do everything, explain why) |
| Second release | Primary (do everything) | Available for escalation |

### Escalation Path

When captains encounter issues:

```
Issue encountered?
    │
    ├── Is it covered in documentation?
    │   └── YES → Follow documented process
    │
    ├── Is previous captain available?
    │   └── YES → Consult previous captain
    │
    └── Neither available?
        └── Escalate to tech lead or senior engineer
```

## Time Allocation

Captaining takes real time. Plan for it.

| Phase | Expected Time | Notes |
|-------|---------------|-------|
| Pre-cut | 1-2 hours | Announcement, coordination |
| Cut day | 1-2 hours | Branch creation, verification |
| Active period | 2-3 hours (spread) | Monitoring, triaging |
| Submission + rollout | 1-2 hours | Submission, monitoring |
| **Total** | **4-8 hours per release** | Spread over 5 days |

### Sprint Planning Impact

- Reduce captain's feature work by 1 story point during release week
- Captain should not own critical path items during release week
- Team should expect captain availability for release duties

## Related Documentation

| Document | Relationship |
|----------|-------------|
| [Release Branch Protocol](./release-branch-protocol.md) | How to cut and manage release branches |
| [Releasable Criteria](./releasable-criteria.md) | Go/no-go thresholds for submission |
| [Branching Strategy](./branching-strategy.md) | Feature branch and naming conventions |
| [Release Captain Checklist](../../.github/ISSUE_TEMPLATE/release-captain.md) | Issue template for tracking duties |

---

*This document establishes Pattern 3 (Release Train) and Pattern 4 (Captain Rotation) from the trunk-based development research. The train model decouples feature readiness from release timing, enabling predictable delivery.*
