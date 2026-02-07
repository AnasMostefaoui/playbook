# Release Branch Protocol

**Core Principle: Release branches are short-lived stabilization points, not development environments.**

Release branches exist only to stabilize code for store submission. They are cut from main, receive only cherry-picked fixes, and are deleted immediately after release.

## Naming Convention

| Format | Example |
|--------|---------|
| `release/vX.Y.Z` | `release/v2.4.0` |

Use semantic versioning. Patch releases (v2.4.1) are for hotfixes to an existing release branch.

## When to Cut

### Timing

| Milestone | Description |
|-----------|-------------|
| T-3 days | Release branch cut date (before planned store submission) |
| T-2 days | QE smoke testing begins |
| T | Store submission day |

### Prerequisites

Before cutting a release branch:

- [ ] Main branch passes all CI gates
- [ ] No critical (P0/P1) bugs open
- [ ] Release notes drafted
- [ ] QE confirms test readiness

### Rules

| Rule | Rationale |
|------|-----------|
| Only cut from `main` | Main is the source of truth; release reflects main's state |
| Never cut from another branch | Prevents divergence and unknown code entering release |
| Main must be green | CI gates ensure baseline quality before stabilization |

### Command

```bash
# From main, create release branch
git checkout main
git pull origin main
git checkout -b release/v2.4.0
git push -u origin release/v2.4.0
```

## Cherry-Pick Workflow

**CRITICAL: Never fix bugs directly on the release branch.**

All fixes must go through main first, then be cherry-picked to release. This ensures:

1. Main stays the source of truth
2. Fixes are not lost when release branch is deleted
3. Future releases automatically include the fix

### The Rule

| DO | DO NOT |
|----|--------|
| Fix bug on main with test | Fix bug directly on release branch |
| Verify CI passes on main | Skip testing on main |
| Cherry-pick to release with `-x` | Merge or rebase release branch |
| Reference the main commit | Create orphan commits on release |

### Cherry-Pick Steps

```
1. Reproduce bug on main
   └── Confirms bug exists in source of truth

2. Fix bug on main with test
   └── Prevents regression in future releases

3. Verify fix passes CI on main
   └── Ensures fix is production-quality

4. Cherry-pick to release branch
   └── git cherry-pick -x <sha>
   └── The -x flag adds source reference

5. Verify fix passes CI on release branch
   └── Confirms no cherry-pick conflicts broke anything

6. Push and verify
   └── git push origin release/vX.Y.Z
```

### Cherry-Pick Command

```bash
# The -x flag is mandatory - it adds "cherry picked from commit <sha>" to the message
git checkout release/v2.4.0
git cherry-pick -x abc123def456
git push origin release/v2.4.0
```

This produces a commit message like:

```
fix(video): resolve playback stutter on low-end devices

- Add frame rate throttling for devices with < 4GB RAM
- Debounce seek operations during buffering

(cherry picked from commit abc123def456789...)
```

### Helper Script

Use the helper script to enforce the cherry-pick discipline:

```bash
# Usage
./scripts/cherry-pick-to-release.sh <commit-sha> <release-branch>

# Example
./scripts/cherry-pick-to-release.sh abc123 release/v2.4.0
```

The script validates that the commit exists on main before allowing the cherry-pick. See [scripts/cherry-pick-to-release.sh](../../scripts/cherry-pick-to-release.sh).

## Lifecycle Limits

### Maximum Age: 3 Days

| Day | Expected Activity |
|-----|-------------------|
| Day 1 | Cut, initial smoke tests, critical fixes cherry-picked |
| Day 2 | Final testing, remaining fixes, release notes finalized |
| Day 3 | Store submission, begin staged rollout |

### What If Release Delays Beyond 3 Days?

```
Release branch > 3 days old?
    │
    ├── Is delay < 24 hours?
    │   └── YES → Proceed with caution, document reason
    │
    ├── Is main significantly ahead?
    │   └── YES → Consider re-cutting from current main
    │
    └── Are there unfixed P0/P1 bugs?
        └── YES → Fix on main, re-cut fresh branch
```

**Key insight:** A 3+ day old release branch has likely diverged significantly from main. Re-cutting is often faster than continued cherry-picking.

### Branch Deletion

Delete the release branch immediately after the store release is live:

```bash
# After release is live in stores
git branch -d release/v2.4.0
git push origin --delete release/v2.4.0
```

Do not keep old release branches "for reference." Git tags preserve the release point:

```bash
# Tag before deleting (automated via semantic-release)
git tag v2.4.0
git push origin v2.4.0
```

## What's Allowed on Release Branch

### Allowed

| Change Type | Example | Approval Needed |
|-------------|---------|-----------------|
| Bug fixes cherry-picked from main | `cherry-pick -x abc123` | Release captain |
| Version bumps | `2.4.0-rc.1` → `2.4.0` | Automated |
| Release notes updates | Changelog additions | Release captain |
| Critical security patches | From main via cherry-pick | Tech lead + captain |

### Not Allowed

| Change Type | Why Not | What to Do Instead |
|-------------|---------|-------------------|
| New features | Release branch is for stabilization | Wait for next release train |
| Refactoring | Risk of regressions, not time-critical | Merge to main for next release |
| Dependency updates | Risk of breaking changes | Unless critical security fix |
| "Quick fixes" not on main | Will be lost after release | Fix on main first, always |

## CI Enforcement

Release branches trigger the [release-branch.yml](../../.github/workflows/release-branch.yml) workflow which:

1. **Validates cherry-pick origin** - Warns if commits don't reference main
2. **Checks branch age** - Warns if branch exceeds 3 days
3. **Runs full quality gates** - Lint, typecheck, test, build

## Emergency Hotfix Process

For production issues requiring immediate fix after release:

```
1. Create hotfix branch from main
   └── hotfix/VIDEO-999-critical-crash

2. Fix on hotfix branch, open PR to main

3. After merge to main, cherry-pick to release/vX.Y.Z

4. Bump patch version: v2.4.0 → v2.4.1

5. Submit patch release to stores
```

The principle remains: main first, then release branch.

## Related Documentation

| Document | Relationship |
|----------|-------------|
| [Branching Strategy](./branching-strategy.md) | Feature branch rules and naming |
| [Release Train](./release-train.md) | Schedule and captain responsibilities |
| [Releasable Criteria](./releasable-criteria.md) | Go/no-go thresholds |
| [Conventional Commits](../developer-workflow/conventional-commits.md) | Commit message format |

---

*This document establishes Pattern 2 from the trunk-based development research. The cherry-pick workflow ensures main remains the source of truth while enabling safe release stabilization.*
