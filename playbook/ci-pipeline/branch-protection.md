# CI-06: Branch Protection and Quality Gates

Enforce quality gates before merge with GitHub branch protection rules.

## Overview

### Why Branch Protection

Branch protection ensures every change meets quality standards before reaching main:

- **Block merges on CI failures** - Tests must pass
- **Require PR approval** - Human review before merge
- **Prevent force pushes** - History is preserved
- **Require up-to-date branches** - No merge conflicts lurking

### What Gets Blocked

| Scenario | Without Protection | With Protection |
|----------|-------------------|-----------------|
| Tests failing | Merge allowed | Merge blocked until green |
| No reviews | Merge allowed | Merge blocked until approved |
| Force push to main | Allowed | Blocked |
| Stale branch | Merge allowed | Must update from main first |

## Required Settings

Navigate to: **Repository Settings > Branches > Branch protection rules > Add rule**

### Step 1: Branch Name Pattern

```
main
```

Or use a pattern for multiple branches:
- `main` - Just main branch
- `main develop` - Main and develop (separate rules)
- `release/*` - All release branches

### Step 2: Require Pull Request

Enable: **Require a pull request before merging**

Sub-options:
- **Require approvals**: Set to 1 (minimum recommended)
- **Dismiss stale pull request approvals when new commits are pushed**: Recommended
- **Require review from Code Owners**: Optional, requires CODEOWNERS file

### Step 3: Require Status Checks

Enable: **Require status checks to pass before merging**

Sub-options:
- **Require branches to be up to date before merging**: Recommended

**Add status checks:**
- `lint` - From pr-checks.yml
- `typecheck` - From pr-checks.yml
- `test` - From pr-checks.yml
- `danger` - From pr-checks.yml

### Step 4: Additional Protection

Optional but recommended:
- **Require conversation resolution before merging** - Ensures review comments are addressed
- **Do not allow bypassing the above settings** - Even admins must follow rules

Not recommended for most teams:
- **Require signed commits** - Adds friction, rarely needed
- **Require linear history** - Forces rebase workflow

## Status Check Configuration

### How Status Checks Work

Status check names come from your GitHub Actions workflow job names:

```yaml
# .github/workflows/pr-checks.yml
jobs:
  lint:        # Status check name: "lint"
    runs-on: ubuntu-latest
    # ...

  typecheck:   # Status check name: "typecheck"
    runs-on: ubuntu-latest
    # ...

  test:        # Status check name: "test"
    runs-on: ubuntu-latest
    # ...

  danger:      # Status check name: "danger"
    runs-on: ubuntu-latest
    # ...
```

### First Run Requirement

**Important:** GitHub only shows status checks that have run at least once on the protected branch.

To make checks appear:
1. Merge one PR to main with your new workflow
2. Or push the workflow file directly to main
3. Then configure branch protection

### Finding Check Names

If unsure of exact names:
1. Open a recent PR
2. Scroll to "Checks" section
3. Use the exact job names shown

### Required vs Optional Checks

**Required checks** (block merge if failing):
- `lint` - Code style
- `typecheck` - Type safety
- `test` - Unit tests

**Optional checks** (informational, don't block):
- Code coverage reporting
- Bundle size comparison
- Dependency scanning (may have false positives)

Configure required checks in branch protection. Optional checks run but don't block.

## Approval Requirements

### Minimum Approvals

**1 approval (recommended for most teams):**
- Balance between quality and velocity
- Works well for 3-10 person teams
- Author cannot self-approve

**2 approvals:**
- For security-sensitive code
- Regulated industries
- Very large teams

### Dismiss Stale Approvals

When enabled, new commits to a PR invalidate existing approvals.

**Enable when:**
- Authors might push risky changes after approval
- Compliance requires re-review

**Disable when:**
- Trust is high and re-review adds friction
- Minor fixes shouldn't require full re-review

### Code Owners

Require specific reviewers for specific paths:

```
# .github/CODEOWNERS

# Security team reviews auth changes
/src/auth/  @security-team

# Mobile leads review native code
/ios/       @ios-lead
/android/   @android-lead

# Default owners for everything
*           @your-team
```

## Bypass Rules

### Strict Mode (Recommended)

Enable: **Do not allow bypassing the above settings**

Benefits:
- Admins follow the same rules as everyone
- No "just this once" exceptions
- Audit trail is complete

### Admin Bypass (Rare Cases)

Disable strict mode to allow admin bypass for:
- Critical hotfixes during outages
- Recovering from broken main branch
- Very small teams with high trust

**If using bypass, document policy:**
```markdown
## Bypass Policy

Admin bypass is allowed only for:
1. Production outages requiring immediate fix
2. Recovering from CI system failures
3. Must be documented in #incidents channel
```

## Conversation Resolution

Enable: **Require conversation resolution before merging**

What it does:
- Review comments must be marked "Resolved"
- Prevents merging with unaddressed feedback
- Author and reviewer can resolve

When to skip:
- Very small PRs where comments are minor suggestions
- Teams that discuss feedback out-of-band

## Protected Branch List

### Always Protect

| Branch | Why |
|--------|-----|
| `main` | Production code, must be stable |

### Consider Protecting

| Branch | When |
|--------|------|
| `develop` | If using GitFlow (note: trunk-based is preferred) |
| `release/*` | During active releases, remove protection after |
| `staging` | If staging deploys from specific branch |

### Don't Protect

- Feature branches (`feature/*`)
- Personal branches (`username/*`)
- Experiment branches

## Verification Checklist

After setting up branch protection, verify it works:

### Test 1: Create Test PR

```bash
git checkout -b test-branch-protection
echo "test" > test-file.txt
git add test-file.txt
git commit -m "test: verify branch protection"
git push -u origin test-branch-protection
```

Open PR on GitHub.

### Test 2: Verify Status Checks

On the PR page, check:
- [ ] Status checks section appears
- [ ] All expected checks are listed (lint, typecheck, test, danger)
- [ ] Checks are running or queued

### Test 3: Verify Merge Block

Before checks complete:
- [ ] "Merge" button is disabled
- [ ] Message shows "Waiting for status checks"

### Test 4: Verify Approval Required

With checks passing:
- [ ] "Merge" button still disabled (if no approval)
- [ ] Message shows "Review required"

### Test 5: Complete Flow

- [ ] Get approval from teammate
- [ ] Verify merge is now allowed
- [ ] Clean up: `git push origin --delete test-branch-protection`

## GitHub UI Navigation

### Finding Branch Protection Settings

1. Go to repository on GitHub
2. Click **Settings** tab (requires admin access)
3. Left sidebar: **Code and automation** > **Branches**
4. Under "Branch protection rules", click **Add rule**

### Settings Screen Layout

```
Branch protection rule

Branch name pattern: [main                    ]

☐ Require a pull request before merging
  ├─ ☐ Require approvals: [1 ▼]
  ├─ ☐ Dismiss stale approvals when new commits are pushed
  └─ ☐ Require review from Code Owners

☐ Require status checks to pass before merging
  ├─ ☐ Require branches to be up to date before merging
  └─ Search for status checks: [lint, typecheck, test...]

☐ Require conversation resolution before merging

☐ Require signed commits

☐ Require linear history

☐ Do not allow bypassing the above settings

☐ Allow force pushes (DANGER: leave unchecked)

☐ Allow deletions (DANGER: leave unchecked)
```

## Troubleshooting

### "Required check not found"

**Cause:** Check hasn't run on the protected branch yet.

**Fix:**
1. Push workflow to main (or merge PR with workflow)
2. Let workflow run once
3. Refresh branch protection settings
4. Check should now appear

### "Waiting for status" But Check Not Running

**Cause:** Workflow trigger doesn't match the PR event.

**Fix:** Verify workflow triggers include pull_request:
```yaml
on:
  pull_request:
    branches: [main]
```

### Can Merge Despite Failed Checks

**Cause:** Check is not in the "required" list.

**Fix:**
1. Settings > Branches > Edit rule
2. Add the check name to required list
3. Use exact job name from workflow

### Admin Can Still Force Push

**Cause:** "Do not allow bypassing" is not enabled.

**Fix:** Enable "Do not allow bypassing the above settings"

## Related

- [CI-01: PR Checks Workflow](./pr-workflow.md) - The checks that branch protection requires
- [CI-03: Danger.js](./danger-js.md) - Automated PR feedback before review
- [GitHub Docs: Protected Branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches)
