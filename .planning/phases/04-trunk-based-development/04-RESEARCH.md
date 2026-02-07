# Phase 4: Trunk-Based Development - Research

**Researched:** 2026-02-07
**Domain:** Trunk-based development, release branching, release train model, and release captain rotation for mobile apps
**Confidence:** HIGH

## Summary

Phase 4 establishes the trunk-based development workflow that transforms how the team manages code and releases. This phase builds on feature flags (Phase 1), CI gates (Phase 2), and developer workflow practices (Phase 3) to create a system where main is always releasable, release branches are short-lived, and releases follow a predictable train schedule.

The research confirms that trunk-based development with short-lived release branches is the industry standard for high-performing mobile teams. The key insight is that the "release train" model decouples feature readiness from release timing: the train leaves on schedule, and only completed work (or work hidden behind feature flags) boards. This eliminates the current pain of long-lived RC branches and the QE restart problem.

For mobile apps specifically, the cherry-pick workflow is preferred over backmerges: fixes go to main first, then get cherry-picked to the release branch. This maintains main as the source of truth and prevents regression when fixes are made only on the release branch.

**Primary recommendation:** Implement trunk-based development with biweekly release train, short-lived release branches (2-3 days max), cherry-pick hotfix workflow, rotating release captain role, and documented releasable criteria (99.95% crash-free sessions, zero critical bugs, 95%+ test pass rate).

## Standard Stack

This phase is primarily about process and documentation, not tooling. The "stack" consists of Git workflows, GitHub features, and playbook documents.

### Core

| Tool/Practice | Version | Purpose | Why Standard |
|---------------|---------|---------|--------------|
| Git | 2.x | Version control with trunk-based workflow | Universal, supports cherry-pick, branch management |
| GitHub Branch Protection | N/A | Enforce main branch quality gates | Integrates with CI, prevents direct pushes |
| GitHub CODEOWNERS | N/A | Automatic reviewer assignment | Enforces review before merge |
| Release Train Calendar | N/A | Fixed biweekly release schedule | Decouples feature completion from release timing |

### Supporting

| Tool/Practice | Version | Purpose | When to Use |
|---------------|---------|---------|-------------|
| GitHub Projects/Issues | N/A | Release tracking and captain checklist | Track release status and handoffs |
| Slack/Teams Integration | N/A | Release notifications | Announce cuts, submissions, releases |
| Sentry/Crashlytics | N/A | Crash-free rate monitoring | Validate releasable criteria |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Cherry-pick workflow | Backmerge workflow | Backmerge is simpler but risks forgetting to merge back, causing sync issues |
| Manual release captain | Automated release tools (Runway) | Automation reduces burden but has cost; start manual, automate later |
| Biweekly train | Weekly train | Weekly is faster but more demanding; start biweekly, shorten later |

**No new package installation required** - this phase creates process documentation, not code.

## Architecture Patterns

### Recommended Playbook Structure

```
playbook/
├── trunk-based-development/
│   ├── branching-strategy.md       # TBD principles, branch conventions
│   ├── release-branch-protocol.md  # Cutting, cherry-picks, lifecycle
│   ├── release-train.md            # Schedule, captain rotation, handoffs
│   └── releasable-criteria.md      # Go/no-go gates, thresholds
```

### Pattern 1: Short-Lived Feature Branches (Max 2 Days)

**What:** Feature branches exist only for code review and CI verification, not for long-term development. They merge to main within 1-2 days maximum.

**When to use:** Always. Any branch lasting longer than 2 days becomes a "long-lived feature branch" and violates trunk-based development principles.

**Rules:**
```markdown
## Feature Branch Rules

### Duration
- Maximum lifetime: 2 days (48 hours)
- Target: Same-day or next-day merge

### Naming Convention
- Format: `{type}/{ticket}-{description}`
- Types: feature/, fix/, refactor/, chore/
- Examples:
  - `feature/VIDEO-123-new-player-controls`
  - `fix/VIDEO-456-playback-stutter`
  - `refactor/VIDEO-789-extract-strategy`

### Scope
- One developer per branch (or pair)
- One concern per branch
- Under 400 lines changed (from Phase 3)

### Lifecycle
1. Create branch from main
2. Develop (max 2 days)
3. Open PR for review
4. CI passes, review approved
5. Merge to main
6. Delete branch immediately

### Breaking Down Large Work
For work exceeding 2 days:
- Use feature flags to merge incomplete work
- Use stacked PRs for dependent changes
- Split into multiple focused branches
```

**Source:** [Trunk Based Development - Short-Lived Feature Branches](https://trunkbaseddevelopment.com/short-lived-feature-branches/)

### Pattern 2: Release Branch Protocol

**What:** Release branches are cut from main just-in-time before release, live 2-3 days maximum, receive only cherry-picked bug fixes, and are deleted after release.

**When to use:** Every release. This is the mobile app standard for store submission stability.

**Rules:**
```markdown
## Release Branch Protocol

### Naming Convention
- Format: `release/vX.Y.Z`
- Examples: `release/v2.4.0`, `release/v2.4.1`
- Use semantic versioning (from Phase 3 conventional commits)

### When to Cut
- Cut date: T-3 days before planned store submission
- Only cut from main (never from another branch)
- Main must pass all CI gates before cutting

### Cherry-Pick Workflow (CRITICAL)
1. Reproduce bug on main
2. Fix bug on main with test
3. Verify fix passes CI on main
4. Cherry-pick to release branch: `git cherry-pick -x <SHA>`
5. Verify fix passes CI on release branch
6. Delete cherry-pick PR after merge

RULE: Never fix bugs directly on release branch.
RULE: Always fix on main first, then cherry-pick.

### Cherry-Pick Command
```bash
# From release branch
git checkout release/v2.4.0
git cherry-pick -x <commit-sha>  # -x adds source reference
git push origin release/v2.4.0
```

### Lifecycle Limits
- Maximum age: 3 days
- If release delays beyond 3 days, reassess and possibly re-cut
- Delete branch immediately after store release is live

### What Goes on Release Branch
ALLOWED:
- Bug fixes cherry-picked from main
- Version bumps
- Release notes updates

NOT ALLOWED:
- New features
- Refactoring
- Dependencies updates (unless critical fix)
```

**Source:** [Runway - Cherry-Picks vs Backmerges](https://www.runway.team/blog/cherry-picks-vs-backmerges-whats-the-right-way-to-get-fixes-into-your-release-branch)

### Pattern 3: Release Train Model

**What:** Releases happen on a fixed schedule regardless of feature readiness. Features either make the train or wait for the next one.

**When to use:** Always. This is the core principle that eliminates scope-based release delays.

**Rules:**
```markdown
## Release Train Model

### Core Principle
"The train leaves on schedule, regardless of who is on the platform."
- Release dates are fixed
- Features are variable
- If a feature isn't ready, it waits for the next train

### Biweekly Cadence
| Day | Activity |
|-----|----------|
| Week 1, Monday | New development cycle begins |
| Week 1, Friday | Feature freeze warning |
| Week 2, Monday | Code freeze / release branch cut |
| Week 2, Tuesday | QE smoke testing |
| Week 2, Wednesday | Store submission |
| Week 2, Friday | Staged rollout begins |

### Feature Freeze vs Code Freeze
- **Feature Freeze (T-3 days):** No new features merge to main
- **Code Freeze (T-2 days):** Release branch cut, only bug fixes allowed

### What Happens When Features Miss the Train
1. Feature stays behind feature flag (from Phase 1)
2. Feature merges to main but disabled
3. Feature waits for next train (2 weeks)
4. No release delays for incomplete features

### Release Schedule Calendar
- Maintain shared calendar with all release dates
- Plan 6 releases ahead (12 weeks visibility)
- Announce schedule at start of quarter
```

**Source:** [Runway - Mobile Releases: Feature-Based or Release Train?](https://www.runway.team/blog/mobile-releases-feature-based-or-release-train)

### Pattern 4: Release Captain Rotation

**What:** A rotating role responsible for shepherding a specific release from cut to rollout. Each captain owns one release, then hands off.

**When to use:** Every release. Distributes knowledge and prevents single points of failure.

**Rules:**
```markdown
## Release Captain Rotation

### Rotation Schedule
- One captain per release (biweekly)
- Rotation order defined 3 months in advance
- Posted on shared calendar
- Swaps allowed with advance notice (>1 week)

### Captain Responsibilities

**Before Cut (T-3 to T-2):**
- [ ] Announce upcoming freeze in Slack
- [ ] Review main branch health (CI green, no critical bugs)
- [ ] Confirm release notes drafted
- [ ] Coordinate with QE on test readiness

**Day of Cut (T-2):**
- [ ] Verify main passes all CI gates
- [ ] Create release branch: `release/vX.Y.Z`
- [ ] Update version numbers (automated via semantic-release)
- [ ] Announce cut in Slack with release notes link

**Release Branch Active (T-2 to T):**
- [ ] Triage incoming bug reports
- [ ] Approve/reject cherry-pick requests
- [ ] Monitor release branch CI
- [ ] Coordinate with QE on blocking issues

**Submission Day (T):**
- [ ] Final smoke test pass verified
- [ ] Releasable criteria met (see criteria doc)
- [ ] Submit to App Store and Play Store
- [ ] Announce submission in Slack

**Post-Submission (T to T+3):**
- [ ] Monitor staged rollout metrics
- [ ] Coordinate hotfix if needed
- [ ] Announce full rollout when complete
- [ ] Delete release branch
- [ ] Handoff to next captain

### Handoff Protocol
- Outgoing captain briefs incoming captain
- Share any callouts or tips
- Incoming captain shadows for one release before going solo
- Senior team member available for escalation

### Time Allocation
- Allocate 4-6 hours per release for captain duties
- Account for this in sprint planning
- Captain may have reduced feature work during release week
```

**Source:** [Runway - Mobile Release Rotations: Pitfalls and How to Overcome Them](https://www.runway.team/blog/mobile-release-rotations-pitfalls-how-to-overcome)

### Pattern 5: Releasable Criteria Definition

**What:** Documented thresholds that must be met before store submission. Provides objective go/no-go decision framework.

**When to use:** Every release. Eliminates subjective "is it ready?" debates.

**Rules:**
```markdown
## Definition of Releasable

A release is ready for store submission when ALL criteria are met.

### Stability (Crash-Free Rate)
| Metric | Threshold | Source |
|--------|-----------|--------|
| Crash-free sessions | >= 99.95% | Sentry/Crashlytics |
| Crash-free users | >= 99.0% | Sentry/Crashlytics |
| ANR rate (Android) | < 0.47% | Play Console |

### Quality (Bug Counts)
| Severity | Allowed Count | Notes |
|----------|---------------|-------|
| Critical (P0) | 0 | Blocks release |
| High (P1) | 0 | Blocks release |
| Medium (P2) | <= 3 | Documented in release notes |
| Low (P3) | Unlimited | Tracked for next release |

### Testing
| Metric | Threshold | Notes |
|--------|-----------|-------|
| Smoke test pass rate | 100% | All critical paths pass |
| Unit test pass rate | >= 95% | CI gate from Phase 2 |
| Manual test coverage | 100% of changed areas | Risk-based scope |

### Process
| Requirement | Status |
|-------------|--------|
| Release notes written | Required |
| Known issues documented | Required |
| Rollback plan documented | Required |
| QE sign-off | Required |

### Escalation Path
If criteria not met:
1. Captain assesses gap (how far from threshold?)
2. If close (e.g., 99.93% vs 99.95%), senior approval can override
3. If far, delay submission (max 24 hours)
4. If still not met, consider re-cutting from main
```

**Source:** [Alphabin - Mobile App Testing Crash Rates](https://www.alphabin.co/blog/mobile-app-testing-crash-rates), [Luciq - Crash-Free Sessions Benchmark](https://www.luciq.ai/blog/benchmarking-crash-free-sessions-for-mobile-apps-whats-a-good-crash-free-rate)

### Anti-Patterns to Avoid

- **Long-lived RC branches:** The current pain point. Release branches must be 2-3 days max.
- **Fixing bugs on release branch first:** Always fix on main, then cherry-pick.
- **Feature-based releases:** "We'll release when X is done" leads to unbounded delays.
- **Single release manager:** Creates bottleneck and single point of failure. Rotate.
- **Subjective releasable decisions:** "Feels ready" is not a criterion. Use thresholds.
- **Skipping handoffs:** Incoming captain must be briefed. Document the handoff.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Release checklist tracking | Custom scripts | GitHub Issues with checklist | Visible, trackable, assignable |
| Release calendar | Spreadsheet | Shared calendar (Google/Outlook) | Integrates with team workflows |
| Crash-free rate monitoring | Custom dashboard | Sentry/Crashlytics | Already integrated, industry standard |
| Version bumping | Manual edits | semantic-release (Phase 3) | Automated, consistent, auditable |
| Cherry-pick automation | Custom scripts | Standard git cherry-pick | Well-understood, documented |
| Release notifications | Manual Slack posts | GitHub Actions + Slack integration | Automated, consistent |

**Key insight:** The value is in the process and discipline, not in custom tooling. Use existing tools (Git, GitHub, Sentry) with documented conventions.

## Common Pitfalls

### Pitfall 1: "Just This Once" Long-Lived Branch

**What goes wrong:** Team allows one feature branch to live 2 weeks "because it's complex." Other branches follow. Soon back to long-lived RC problem.

**Why it happens:** Path of least resistance; splitting work feels like overhead.

**How to avoid:**
- Strict 2-day limit enforced in PR review
- Use feature flags for incomplete work
- Train team on stacked PRs for complex features

**Warning signs:** Branch age alerts; increasing merge conflict frequency.

### Pitfall 2: Cherry-Pick Discipline Breakdown

**What goes wrong:** Developer fixes bug directly on release branch "to save time." Fix never makes it to main. Next release has same bug.

**Why it happens:** Cherry-pick feels like extra work; pressure to fix release quickly.

**How to avoid:**
- Document cherry-pick as non-negotiable rule
- Captain rejects direct-to-release fixes
- CI check: release branch commits must trace to main commits

**Warning signs:** Bugs recurring across releases; release branch has commits not on main.

### Pitfall 3: Release Train Exceptions

**What goes wrong:** "Critical" feature delays train. Train becomes scope-based again. Schedule slips.

**Why it happens:** Business pressure; "this release is special."

**How to avoid:**
- Train schedule is sacred; no exceptions
- Features use flags if not ready
- Business stakeholders trained on train model

**Warning signs:** Release dates slipping; increasing "critical" exceptions.

### Pitfall 4: Captain Burnout

**What goes wrong:** Same senior person becomes de facto captain every release. Knowledge doesn't spread.

**Why it happens:** "It's easier if I just do it"; others don't volunteer.

**How to avoid:**
- Mandatory rotation; no opt-outs
- Shadow period for new captains
- Document everything in runbook

**Warning signs:** Same person captaining multiple consecutive releases; others saying "I don't know how to release."

### Pitfall 5: Releasable Criteria Gaming

**What goes wrong:** Team marks bugs as P3 to meet "zero P1/P2" threshold. Quality suffers.

**Why it happens:** Pressure to release; threshold becomes checkbox exercise.

**How to avoid:**
- Severity definitions are objective (see criteria doc)
- QE has veto power on severity downgrade
- Post-release review checks for gaming

**Warning signs:** Spike in P3 bugs; user complaints about "known issues."

### Pitfall 6: QE Restart on Bug Fixes

**What goes wrong:** Every bug fix triggers full regression restart on release branch. QE bottleneck returns.

**Why it happens:** Old process habits; fear of missing regressions.

**How to avoid:**
- Risk-based testing (Phase 5): only test changed areas + blast radius
- CI gates catch regressions automatically
- Smoke test suite covers critical paths

**Warning signs:** QE taking 3+ days on release branch; release branch living beyond 3 days.

## Code Examples

### Branch Naming Convention (CONTRIBUTING.md)

```markdown
## Branch Naming Convention

All branches must follow this naming pattern:

### Feature/Development Branches
```
{type}/{ticket}-{description}
```

| Type | When to Use | Example |
|------|-------------|---------|
| feature/ | New functionality | feature/VIDEO-123-player-controls |
| fix/ | Bug fixes | fix/VIDEO-456-playback-stutter |
| refactor/ | Code restructure | refactor/VIDEO-789-strategy-pattern |
| chore/ | Maintenance | chore/deps-update-react-native |
| docs/ | Documentation | docs/api-reference-update |

### Release Branches
```
release/vX.Y.Z
```
Examples: `release/v2.4.0`, `release/v2.4.1`

### Hotfix Branches
```
hotfix/{ticket}-{description}
```
Example: `hotfix/VIDEO-999-crash-on-launch`

Hotfix branches are created from main, merged to main, then cherry-picked to release.
```

### Cherry-Pick Workflow Script

```bash
#!/bin/bash
# scripts/cherry-pick-to-release.sh
# Usage: ./cherry-pick-to-release.sh <commit-sha> <release-branch>

COMMIT_SHA=$1
RELEASE_BRANCH=$2

if [ -z "$COMMIT_SHA" ] || [ -z "$RELEASE_BRANCH" ]; then
  echo "Usage: ./cherry-pick-to-release.sh <commit-sha> <release-branch>"
  echo "Example: ./cherry-pick-to-release.sh abc123 release/v2.4.0"
  exit 1
fi

# Verify commit exists on main
if ! git branch --contains "$COMMIT_SHA" | grep -q "main"; then
  echo "ERROR: Commit $COMMIT_SHA is not on main branch."
  echo "Fix bugs on main first, then cherry-pick to release."
  exit 1
fi

# Checkout release branch
git checkout "$RELEASE_BRANCH"
git pull origin "$RELEASE_BRANCH"

# Cherry-pick with -x to add source reference
git cherry-pick -x "$COMMIT_SHA"

if [ $? -ne 0 ]; then
  echo "Cherry-pick failed. Resolve conflicts, then:"
  echo "  git cherry-pick --continue"
  exit 1
fi

echo "Cherry-pick successful. Push with:"
echo "  git push origin $RELEASE_BRANCH"
```

### Release Captain Checklist (GitHub Issue Template)

```markdown
<!-- .github/ISSUE_TEMPLATE/release-captain.md -->
---
name: Release Captain Checklist
about: Track release captain duties for a specific release
title: "Release Captain: vX.Y.Z"
labels: release
assignees: ''
---

## Release Info
- **Version:** vX.Y.Z
- **Captain:** @username
- **Cut Date:** YYYY-MM-DD
- **Submit Date:** YYYY-MM-DD
- **Previous Captain:** @previous-username

## Pre-Cut (T-3 to T-2)
- [ ] Announce upcoming freeze in #mobile-releases
- [ ] Review main branch health (CI passing)
- [ ] Confirm no critical bugs blocking release
- [ ] Draft release notes
- [ ] Coordinate with QE on test readiness
- [ ] Handoff call with previous captain complete

## Day of Cut (T-2)
- [ ] Verify main passes all CI gates
- [ ] Create release branch: `release/vX.Y.Z`
- [ ] Version bump committed
- [ ] Announce cut in #mobile-releases
- [ ] Link to release notes: [Release Notes](url)

## Release Branch Active (T-2 to T)
- [ ] Monitor for bug reports
- [ ] Cherry-pick approved fixes (list below)
- [ ] Release branch CI green
- [ ] QE smoke tests passing

### Cherry-Picks Applied
| PR | Commit | Reason |
|----|--------|--------|
| #123 | abc123 | Fix crash on video playback |

## Submission Day (T)
- [ ] Releasable criteria verified (see below)
- [ ] Submit to App Store
- [ ] Submit to Play Store
- [ ] Announce submission in #mobile-releases

### Releasable Criteria Check
- [ ] Crash-free sessions >= 99.95%: _____%
- [ ] Zero P0/P1 bugs
- [ ] Smoke test pass rate: 100%
- [ ] Unit test pass rate >= 95%: _____%
- [ ] QE sign-off received

## Post-Submission (T to T+3)
- [ ] Monitor staged rollout (1% -> 10% -> 50% -> 100%)
- [ ] No hotfix needed (or hotfix completed)
- [ ] Full rollout announced
- [ ] Delete release branch
- [ ] Handoff to next captain: @next-username
- [ ] Retro notes added (what went well, what to improve)

## Notes
<!-- Any callouts for this release -->
```

### GitHub Actions: Release Branch CI

```yaml
# .github/workflows/release-branch.yml
name: Release Branch CI

on:
  push:
    branches:
      - 'release/**'
  pull_request:
    branches:
      - 'release/**'

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Check cherry-pick origin
        run: |
          # Verify all commits on release branch exist on main
          RELEASE_COMMITS=$(git log --oneline origin/main..HEAD --format=%H)
          for COMMIT in $RELEASE_COMMITS; do
            # Check if commit message contains cherry-pick reference
            if ! git log -1 --format=%B $COMMIT | grep -q "cherry picked from commit"; then
              echo "WARNING: Commit $COMMIT may not be a cherry-pick from main"
              echo "Verify this commit exists on main branch"
            fi
          done

      - name: Verify branch age
        run: |
          # Alert if branch is older than 3 days
          BRANCH_AGE_DAYS=$(( ($(date +%s) - $(git log -1 --format=%ct origin/main..HEAD | tail -1)) / 86400 ))
          if [ "$BRANCH_AGE_DAYS" -gt 3 ]; then
            echo "::warning::Release branch is $BRANCH_AGE_DAYS days old. Max age is 3 days."
          fi

  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Type check
        run: npm run typecheck

      - name: Unit tests
        run: npm test -- --coverage

      - name: Build
        run: npm run build
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Long-lived RC branches (weeks) | Short-lived release branches (2-3 days) | Industry standard by 2020 | Eliminates QE restart problem |
| Feature-based releases | Time-based release train | Mainstream by 2018 | Predictable schedule, no scope creep |
| Single release manager | Rotating release captain | Best practice by 2022 | Knowledge sharing, reduced burnout |
| Subjective release decisions | Documented releasable criteria | Established practice | Objective go/no-go, fewer debates |
| Backmerge workflow | Cherry-pick workflow | TBD standard | Main stays source of truth |
| Full regression on every fix | Risk-based testing | Emerging best practice | QE velocity increases |

**Current trends (2026):**
- Release automation platforms (Runway, Tramline) gaining adoption
- 99.95% crash-free sessions becoming minimum threshold
- Weekly release trains for mature teams
- AI-assisted release notes generation
- Automated cherry-pick verification in CI

**Deprecated/outdated:**
- GitFlow for mobile apps: Too many long-lived branches, conflicts with store release needs
- Full regression restart: Doesn't scale, creates QE bottleneck
- Single release manager: Creates knowledge silos and burnout

## Open Questions

1. **Exact Biweekly Schedule**
   - What we know: Biweekly is recommended starting point
   - What's unclear: Which days of week work best for this team
   - Recommendation: Start with Monday cut, Wednesday submission; adjust based on team feedback

2. **Captain Time Allocation**
   - What we know: 4-6 hours per release typical
   - What's unclear: How this impacts sprint velocity for captain
   - Recommendation: Reduce captain's feature work by 1 story point during release week

3. **Staged Rollout Percentages**
   - What we know: 1% -> 10% -> 50% -> 100% is common pattern
   - What's unclear: How long to wait at each stage
   - Recommendation: Start with 24 hours at each stage; adjust based on user base size

4. **ANR Threshold for Android**
   - What we know: Google penalizes apps above 1.09% user-perceived crash rate
   - What's unclear: Team's current ANR rate baseline
   - Recommendation: Check Play Console for current metrics before setting target

5. **Integration with Existing Release Process**
   - What we know: Team currently has 4 releases queued with long-lived RC
   - What's unclear: How to transition without disrupting current queue
   - Recommendation: Complete current queue with old process; start fresh with next planned release

## Sources

### Primary (HIGH confidence)
- [Trunk Based Development](https://trunkbaseddevelopment.com/) - Authoritative source on TBD principles
- [Trunk Based Development - Short-Lived Feature Branches](https://trunkbaseddevelopment.com/short-lived-feature-branches/) - 2-day maximum, naming conventions
- [Trunk Based Development - Branch for Release](https://trunkbaseddevelopment.com/branch-for-release/) - Release branch lifecycle, cherry-pick workflow
- [Runway - Cherry-Picks vs Backmerges](https://www.runway.team/blog/cherry-picks-vs-backmerges-whats-the-right-way-to-get-fixes-into-your-release-branch) - Cherry-pick workflow best practices
- [Runway - Mobile Release Rotations](https://www.runway.team/blog/mobile-release-rotations-pitfalls-how-to-overcome) - Captain rotation, handoffs
- [Runway - Choosing the Right Branching Strategy for Mobile](https://www.runway.team/blog/choosing-the-right-branching-strategy-for-mobile-development) - Mobile-specific TBD patterns

### Secondary (MEDIUM confidence)
- [Runway - Best Practices for Evolving Your Mobile App Release Process](https://www.runway.team/blog/best-practices-for-evolving-your-mobile-app-release-process) - Cadence recommendations
- [Alphabin - Mobile App Testing Crash Rates](https://www.alphabin.co/blog/mobile-app-testing-crash-rates) - 99.95% crash-free threshold, industry benchmarks
- [Luciq - Benchmarking Crash-Free Sessions](https://www.luciq.ai/blog/benchmarking-crash-free-sessions-for-mobile-apps-whats-a-good-crash-free-rate) - Crash-free rate targets
- [LaunchDarkly - Release Management Checklist](https://launchdarkly.com/blog/release-management-checklist/) - Release checklist patterns
- [Atlassian - Trunk-Based Development](https://www.atlassian.com/continuous-delivery/continuous-integration/trunk-based-development) - TBD overview
- [Unleash - How to Implement Trunk-Based Development](https://www.getunleash.io/blog/how-to-implement-trunk-based-development-a-practical-guide) - Practical implementation guide
- [Graphite - Git Branch Naming Conventions](https://graphite.com/guides/git-branch-naming-conventions) - Naming patterns

### Tertiary (LOW confidence)
- Various blog posts on release train implementation
- Community discussions on captain rotation schedules

## Metadata

**Confidence breakdown:**
- Trunk-based development principles: HIGH - Authoritative source (trunkbaseddevelopment.com)
- Release branch workflow: HIGH - Multiple credible sources agree (Runway, TBD.com)
- Release train model: HIGH - Industry standard, well-documented
- Captain rotation: MEDIUM - Best practices documented, team-specific adaptation needed
- Releasable criteria thresholds: MEDIUM - Industry benchmarks exist, may need team calibration
- Transition strategy: LOW - Team-specific, needs validation

**Research date:** 2026-02-07
**Valid until:** 2026-04-07 (60 days - process documentation is stable)
