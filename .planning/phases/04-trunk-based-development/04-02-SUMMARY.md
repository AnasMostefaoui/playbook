---
phase: 04
plan: 02
subsystem: release-management
tags: [trunk-based-development, release-branch, cherry-pick, github-actions]
dependencies:
  requires: [04-01]
  provides: [release-branch-protocol, cherry-pick-script, release-ci]
  affects: [04-03, 04-04]
tech-stack:
  added: []
  patterns: [cherry-pick-workflow, short-lived-release-branches]
key-files:
  created:
    - playbook/trunk-based-development/release-branch-protocol.md
    - scripts/cherry-pick-to-release.sh
    - .github/workflows/release-branch.yml
  modified: []
decisions:
  - id: cherry-pick-validation
    choice: "Validate commit exists on main before cherry-pick"
    rationale: "Enforces 'fix on main first' discipline"
  - id: branch-age-warning
    choice: "Warning (not blocking) for branches exceeding 3 days"
    rationale: "Allows flexibility for exceptional cases while raising visibility"
metrics:
  duration: 4min
  completed: 2026-02-08
---

# Phase 4 Plan 2: Release Branch Protocol Summary

Release branch protocol with cherry-pick workflow, 3-day lifecycle limits, and CI enforcement for release/** branches.

## What Was Delivered

| Artifact | Purpose |
|----------|---------|
| `playbook/trunk-based-development/release-branch-protocol.md` | Comprehensive protocol for cutting, managing, and deleting release branches |
| `scripts/cherry-pick-to-release.sh` | Helper script that validates commits exist on main before cherry-pick |
| `.github/workflows/release-branch.yml` | CI workflow for release branches with validation and quality gates |

## Key Implementation Details

### Release Branch Protocol

The protocol document establishes:

1. **Naming**: `release/vX.Y.Z` using semantic versioning
2. **When to cut**: T-3 days before store submission, only from main
3. **Cherry-pick workflow**: Fix on main first, cherry-pick with `-x` flag
4. **Lifecycle**: Maximum 3 days, delete immediately after release
5. **Allowed changes**: Only bug fixes from main, version bumps, release notes

### Cherry-Pick Helper Script

```bash
./scripts/cherry-pick-to-release.sh <commit-sha> <release-branch>
```

The script:
- Validates commit exists on `origin/main` before allowing cherry-pick
- Uses `-x` flag to preserve source reference
- Provides clear error messages when validation fails
- Handles conflicts gracefully with resolution instructions

### Release Branch CI

The workflow triggers on `release/**` branches and includes:

| Job | Purpose |
|-----|---------|
| `validate` | Check cherry-pick origin markers, warn on branch age > 3 days |
| `build-and-test` | Standard quality gates: lint, typecheck, test, build |

The validate job checks for `(cherry picked from commit ...)` in commit messages.

## Decisions Made

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Cherry-pick validation | Script validates against `origin/main` | Enforces discipline, prevents orphan commits |
| Branch age check | Warning, not blocking | 3-day limit is guidance; exceptional cases need flexibility |
| CI scope | Same as main branch | Release quality should match main quality |

## Deviations from Plan

None - plan executed exactly as written.

## Files Created

| File | Lines | Purpose |
|------|-------|---------|
| `playbook/trunk-based-development/release-branch-protocol.md` | 231 | Protocol documentation |
| `scripts/cherry-pick-to-release.sh` | 110 | Cherry-pick helper with validation |
| `.github/workflows/release-branch.yml` | 122 | Release branch CI workflow |

## Task Completion

| Task | Description | Commit |
|------|-------------|--------|
| 1 | Create release branch protocol playbook | 619ff2e |
| 2 | Create cherry-pick helper script | f0f39af |
| 3 | Create release branch CI workflow | 25e3c96 |

## Verification Results

- [x] release-branch-protocol.md exists with all 5 sections
- [x] Document specifies 3-day maximum lifetime
- [x] Cherry-pick workflow documents "fix on main first" rule
- [x] cherry-pick-to-release.sh exists and is executable
- [x] Script validates commit exists on main before cherry-picking
- [x] release-branch.yml exists
- [x] Workflow triggers on release/** branches
- [x] Workflow checks for cherry-pick origin markers

## Integration Points

| Component | Relationship |
|-----------|-------------|
| `branching-strategy.md` | Protocol extends strategy with release-specific rules |
| `04-03 Release Train` | Train schedule determines when branches are cut |
| `04-04 Releasable Criteria` | Criteria must be met before store submission |

## Next Phase Readiness

**Dependencies satisfied:**
- Release branch naming documented (release/vX.Y.Z)
- Cherry-pick workflow established (main first, then cherry-pick)
- CI validation in place (cherry-pick origin, branch age)

**Blockers:** None

**Ready for:** 04-03 (Release Train Schedule) and 04-04 (Releasable Criteria)
