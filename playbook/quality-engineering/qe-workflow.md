# QE Workflow in Trunk-Based Development

> QE tests continuous builds from main, not batch RC builds. Every merge is a testing opportunity, not a release event.

## The Transformation: Batch to Continuous

### Old Model: Batch RC Testing

```
Week 1: Development (no QE involvement)
         |
         v
Week 2: Release branch cut
         |
         v
         QE starts full regression (3-5 days)
         |
         Bug found -----+
         |              |
         v              |
         Fix merged     |
         |              |
         v              |
         Restart full regression <----+
         |
         (Repeat until no bugs or deadline wins)
```

**Problems with batch testing:**
- QE discovers issues late, when fixes are expensive
- Full regression restarts after every fix
- 3-5 day testing cycles delay releases
- Pressure to skip testing under deadline stress
- QE becomes a bottleneck, not a partner

### New Model: Continuous QE on Main

```
Developer merges to main (feature flagged if needed)
         |
         v
Smoke tests run automatically (10 min)
         |
         +-- Pass --> QE notified with blast radius
         |                    |
         |                    v
         |            Scoped testing based on risk
         |                    |
         |                    v
         |            Bug found? Fix merged to main
         |                    |
         |                    v
         |            Scoped retest (fix + blast radius only)
         |
         +-- Fail --> Block merge, developer fixes
```

**Benefits of continuous testing:**
- QE tests every change at the right level of effort
- No full regression restarts
- Bugs found hours after merge, not days
- Release week is sign-off, not testing crunch
- QE is a partner throughout the cycle

## Daily QE Activities

### Morning Ritual (15-20 minutes)

| Time | Activity | Purpose |
|------|----------|---------|
| 0-5 min | Check overnight smoke results | Identify any regressions from yesterday's merges |
| 5-10 min | Review Slack #mobile-merges | See what changed, prioritize testing queue |
| 10-15 min | Check bug tracker | Any new bugs? Any severity changes? |
| 15-20 min | Plan day | Set testing priorities based on blast radius |

### On-Merge Workflow

When a PR merges to main, this flow is triggered:

```
PR merged to main
         |
         v
CI runs smoke suite (automatic, 10 min)
         |
         +-- Smoke fails --> Developer notified, must fix before next merge
         |
         +-- Smoke passes --> QE receives notification
                                    |
                                    v
                            Check blast radius assessment (from PR)
                                    |
                                    v
                    +---------------+---------------+
                    |               |               |
                 Low Risk       Medium Risk      High Risk
                    |               |               |
                    v               v               v
               Verify smoke   Scoped journey   Full journey
               results only   E2E + 30-60 min  E2E + 2-3 hr
               (~15 min)      exploratory      exploratory
                                               + cross-feature
```

### Risk-Based Test Scope

Reference: [Risk-Based Testing Methodology](./risk-based-testing.md)

| Risk Level | QE Time | Test Activities |
|------------|---------|-----------------|
| Low | 15 min | Verify smoke passed, spot-check if needed |
| Medium | 1-2 hours | Affected journey E2E, focused exploratory |
| High | 5-8 hours | Full E2E suite, extended exploratory, cross-feature |

### Bug Discovery Workflow

When a bug is found during testing:

```
Bug found during testing
         |
         v
Classify severity (S0-S3) using Bug Triage Framework
         |
         v
File bug with blast radius assessment
         |
         v
Developer fixes on main (not release branch)
         |
         v
Fix merges, smoke runs
         |
         v
QE retests: fix verification + fix's blast radius only
         |
         v
Sign off on fix
```

Reference: [Bug Triage Framework](./bug-triage-framework.md)

## Release Week Activities

Release week is for sign-off, not testing crunch. Most testing happened continuously.

### Release Week Schedule

| Day | Activity | Owner | Time |
|-----|----------|-------|------|
| **T-3 (Friday)** | Feature freeze announced | Captain | 15 min |
| | Last round of medium/high-risk merges tested | QE | 2-4 hours |
| | Pre-release bug audit | QE Lead | 30 min |
| **T-2 (Monday)** | Release branch cut | Captain | 30 min |
| | Smoke suite on release branch | CI | 10 min |
| | Verify smoke results, spot-check critical paths | QE | 1-2 hours |
| | Final bug count validation | QE Lead | 15 min |
| **T-1 (Tuesday)** | Cherry-pick fixes if needed | Captain | As needed |
| | Retest any cherry-picked fixes | QE | 30 min per fix |
| | QE sign-off decision | QE Lead | 15 min |
| **T (Wednesday)** | Store submission | Captain | 1 hour |
| | Monitor staged rollout metrics | Captain + QE | Ongoing |

### Pre-Release Bug Audit (T-3)

Before feature freeze, QE lead performs:

```markdown
## Pre-Release Bug Audit

**Release:** vX.Y.Z
**Audit Date:** [date]
**QE Lead:** [name]

### Bug Count

| Severity | Count | Status |
|----------|-------|--------|
| S0 | ___ | Must be 0 |
| S1 | ___ | Must be 0 |
| S2 | ___ | Max 3 allowed |
| S3 | ___ | Tracked only |

### Recent Severity Changes

| Bug | Original | New | Justification | Approved |
|-----|----------|-----|---------------|----------|
| | | | | |

### Known Issues for Release Notes

1. [S2 bug description and workaround]
2. [S2 bug description and workaround]
3. [S2 bug description and workaround]

### Audit Result

- [ ] Release APPROVED for submission
- [ ] Release BLOCKED: [reason]
```

### QE Sign-Off Criteria

QE lead signs off when ALL of the following are met:

| Criterion | Threshold | Verification |
|-----------|-----------|--------------|
| Smoke tests | 100% pass | CI dashboard |
| S0 bugs | Zero open | Bug tracker query |
| S1 bugs | Zero open | Bug tracker query |
| S2 bugs | Max 3 open | Bug tracker query |
| Changed areas tested | 100% | QE test log |
| Crash-free sessions | >= 99.95% | Sentry dashboard |

### QE Veto Power

QE lead has **veto authority** on release. This is not optional.

**When to veto:**

- S0/S1 bug discovered after sign-off request
- Crash rate drops below 99.95% during stabilization
- Smoke tests fail after cherry-pick
- Severity downgrade without proper justification

**Veto process:**

1. Document reason in release channel
2. Captain acknowledges and halts submission
3. Issue addressed (fix or escalation)
4. QE lead re-evaluates and signs off or escalates

Reference: [Release Branch Protocol](../trunk-based-development/release-branch-protocol.md)

## Integration with CI/Automation

### Slack Notifications

Configure Slack webhooks for #mobile-qe channel:

| Event | Notification Content |
|-------|---------------------|
| PR merged to main | PR title, author, blast radius level, link to PR |
| Smoke pass | "Smoke suite passed for [commit hash]" |
| Smoke fail | "SMOKE FAILED: [test name], [commit hash], [author]" |
| Release branch cut | "Release vX.Y.Z cut from main at [commit]" |
| Bug severity change | "[Bug ID] severity changed: S_ -> S_ by [person]" |

### Dashboard Access

QE needs visibility into:

| Dashboard | URL | Purpose |
|-----------|-----|---------|
| CI smoke results | [GitHub Actions] | Verify smoke status |
| Crash-free rate | [Sentry/Crashlytics] | Monitor stability |
| Bug tracker | [JIRA/GitHub Issues] | Bug counts by severity |
| Release board | [Project board] | Track release status |

### Automation Touchpoints

| Automation | QE Role |
|------------|---------|
| Smoke tests (Maestro) | Owns, maintains, monitors |
| E2E journey tests | Owns, maintains, schedules |
| Coverage reporting | Reviews thresholds met |
| Severity labels | Validates developer assignments |

## When Things Go Wrong

### Smoke Test Failure After Merge

```
Smoke failure detected
         |
         v
Identify failing test(s)
         |
         v
Is this a flaky test? (Has it failed recently without code change?)
         |
         +-- YES (flaky) --> Document, file test fix bug, allow merge
         |
         +-- NO (real failure) --> Bisect to find breaking commit
                                          |
                                          v
                               Notify author, request revert or fix
                                          |
                                          v
                               Fix merged, smoke passes
                                          |
                                          v
                               Update flake tracking if applicable
```

### S0/S1 Bug Found Pre-Release

```
Critical bug found
         |
         v
Classify as S0 or S1 (QE final authority)
         |
         v
Notify release captain immediately
         |
         v
Release blocked
         |
         v
Developer fixes on main, cherry-picks to release
         |
         v
QE verifies fix on release branch
         |
         v
Update bug status, proceed with submission
```

### Crash Rate Drops Below Threshold

```
Crash rate < 99.95%
         |
         v
Identify crash signature(s) causing drop
         |
         v
Is this a new crash (introduced this release)?
         |
         +-- YES --> Treat as S0, fix before submission
         |
         +-- NO (existing) --> Evaluate: is it worse than previous release?
                                          |
                                          +-- YES --> Escalate to senior override
                                          |
                                          +-- NO --> Document, proceed with caution
```

### Escalation Paths

| Issue | Escalate To | Expected Response Time |
|-------|-------------|------------------------|
| Smoke test failure on main | Author + tech lead | 2 hours |
| S0 bug discovered | Release captain | Immediate |
| S1 bug discovered | Release captain | 4 hours |
| Severity classification dispute | Tech lead | 2 hours |
| QE veto challenged | Tech lead + product | 4 hours |
| Crash rate threshold breach | Release captain + senior | 2 hours |

Reference: [Captain Rotation and Escalation](../trunk-based-development/release-train.md#escalation-path)

## Anti-Patterns to Avoid

### 1. Full Regression "Just to Be Safe"

**The temptation:** "We should run full regression before release, just to be safe."

**Why it's wrong:**
- Defeats the continuous testing model
- Creates the batch bottleneck we eliminated
- Exhausts QE on low-value testing
- Reduces attention on actual changed areas

**What to do instead:** Trust the blast radius assessment. If you're unsure, escalate risk level by one, don't run full regression.

### 2. Waiting Until Release Week to Test

**The temptation:** "Let's wait until the release branch is cut to start testing."

**Why it's wrong:**
- Recreates batch model under new names
- Bugs found too late for easy fixes
- Release week becomes testing crunch again

**What to do instead:** Test every merge according to risk level. Release week should be sign-off, not discovery.

### 3. Testing the Same Thing Twice

**The temptation:** "We tested on main, but let's test again on release branch."

**Why it's wrong:**
- Release branch is cut from main - it's the same code
- Duplicated effort without additional value
- Only cherry-picks need testing on release branch

**What to do instead:** Only test cherry-picks on release branch. Main testing carries forward.

### 4. Skipping Blast Radius Review

**The temptation:** "Developer marked it low risk, ship it."

**Why it's wrong:**
- Developers may underestimate blast radius
- QE has broader system knowledge
- Creates accountability gap

**What to do instead:** QE validates every blast radius assessment. 2-minute review can catch misses.

### 5. Ignoring Smoke Failures

**The temptation:** "That test is flaky, ignore it and proceed."

**Why it's wrong:**
- Real failures get dismissed as flakes
- Flake tolerance grows until tests are meaningless
- Creates technical debt in test infrastructure

**What to do instead:** Every failure is investigated. Flakes are documented and fixed. Never disable tests without replacement.

### 6. QE as Gatekeeper, Not Partner

**The temptation:** "QE approves or rejects releases."

**Why it's wrong:**
- Creates adversarial relationship
- QE finds issues late in the process
- Developers don't learn to prevent issues

**What to do instead:** QE partners from PR review through release. Developers own quality, QE validates.

## Success Metrics

Track these metrics to measure workflow effectiveness:

### QE Cycle Time

**Definition:** Time from merge to main to QE sign-off on that change.

**Target:** < 4 hours for low risk, < 24 hours for high risk.

**Measurement:**
- Log timestamp when PR merges
- Log timestamp when QE completes testing
- Calculate delta, bucket by risk level

### Bug Phase Distribution

**Definition:** Where bugs are found - development, QE testing, production.

**Targets:**
- Development (unit/integration tests): > 70%
- QE testing (E2E/exploratory): 25-29%
- Production (user reports): < 5%

**Measurement:**
- Tag bugs with discovery phase
- Monthly distribution analysis
- Trend over time (production bugs should decrease)

### Risk Assessment Accuracy

**Definition:** How well blast radius predictions match reality.

**Targets:**
- False negative rate < 5% (low-risk changes that had bugs)
- False positive rate < 10% (high-risk changes that found nothing)

**Measurement:**
- Track blast radius assessment per change
- Track bugs found per change
- Correlate after each release

### Release Week QE Hours

**Definition:** Total QE hours spent during release week (T-3 to T).

**Target:** < 8 hours per release (for standard releases).

**Measurement:**
- Time tracking during release week
- Compare to pre-continuous model (typically 20-40 hours)

## Quick Reference

### Daily Checklist

- [ ] Morning: Check overnight smoke results
- [ ] Morning: Review Slack #mobile-merges
- [ ] Morning: Check bug tracker for new/changed bugs
- [ ] Ongoing: Test merges based on blast radius
- [ ] Ongoing: File bugs with severity classification
- [ ] End of day: Update testing log

### On Merge Checklist

- [ ] Smoke passed?
- [ ] Blast radius reviewed?
- [ ] Test scope determined?
- [ ] Testing completed?
- [ ] Findings documented?

### Release Week Checklist

- [ ] T-3: Pre-release bug audit complete
- [ ] T-2: Release branch smoke passes
- [ ] T-2: Critical paths spot-checked
- [ ] T-1: Cherry-picks tested (if any)
- [ ] T-1: Final bug count validated
- [ ] T-1: Sign-off decision made
- [ ] T: Staged rollout monitoring active

## Related Documents

- [Risk-Based Testing Methodology](./risk-based-testing.md) - Blast radius assessment and test scoping
- [Smoke Test Suite](./smoke-test-suite.md) - Critical path tests, maintenance, failure response
- [Bug Triage Framework](./bug-triage-framework.md) - Severity/priority classification, veto power
- [Test Levels and Ownership](./test-levels.md) - Developer vs QE test responsibilities
- [Release Train](../trunk-based-development/release-train.md) - Biweekly cadence and captain rotation
- [Release Branch Protocol](../trunk-based-development/release-branch-protocol.md) - Cherry-pick workflow
- [Releasable Criteria](../trunk-based-development/releasable-criteria.md) - Go/no-go thresholds
