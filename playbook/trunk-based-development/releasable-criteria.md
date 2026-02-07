# Releasable Criteria

> A release is ready for store submission when ALL criteria are met.
> This is a checklist, not a judgment call.

## Introduction

The definition of "releasable" eliminates subjective debates about whether a release is ready. Before every store submission, the release captain verifies all thresholds are met. If any threshold fails, the release does not proceed until the criteria is satisfied or the escalation path is followed.

These criteria ensure:
- **User Experience:** Releases meet stability expectations
- **Quality Bar:** Known bugs are triaged and acceptable
- **Testing Confidence:** All verification is complete
- **Process Rigor:** Documentation and sign-offs are in place

## Stability Thresholds

| Metric | Threshold | Source | Notes |
|--------|-----------|--------|-------|
| Crash-free sessions | >= 99.95% | Sentry/Crashlytics | Based on last 24-48 hours of data |
| Crash-free users | >= 99.0% | Sentry/Crashlytics | Distinct users without crashes |
| ANR rate (Android) | < 0.47% | Play Console | Application Not Responding rate |

### Measurement Notes

- **Crash-free sessions:** Percentage of sessions without crashes. Industry benchmark is 99.95% or higher.
- **Crash-free users:** Percentage of users who did not experience a crash. More forgiving than session rate.
- **ANR rate:** Android-specific. Google Play Console penalizes apps above 1.09% user-perceived crash rate.

### Data Sources

- Use Sentry or Firebase Crashlytics dashboards
- Measure from internal testing builds (TestFlight/Internal Track)
- Minimum sample size: 100 sessions before drawing conclusions

## Quality Thresholds

| Severity | Allowed Count | Action |
|----------|---------------|--------|
| Critical (P0) | 0 | Blocks release - must fix |
| High (P1) | 0 | Blocks release - must fix |
| Medium (P2) | <= 3 | Document in release notes as known issues |
| Low (P3) | Unlimited | Track for next release cycle |

### Threshold Rationale

- **P0/P1 = Zero Tolerance:** These severities indicate user-facing problems that damage trust or prevent core functionality. Never ship with known critical issues.
- **P2 <= 3:** Some medium issues are acceptable if documented. Users can make informed decisions.
- **P3 = Unlimited:** Low-priority issues are tracked but don't block releases.

## Testing Requirements

| Metric | Threshold | Verification Method |
|--------|-----------|---------------------|
| Smoke test pass rate | 100% | All critical paths pass QE smoke suite |
| Unit test pass rate | >= 95% | CI gate (from Phase 2 pipeline) |
| Manual test coverage | 100% of changed areas | Risk-based test scope defined by QE |

### Testing Notes

- **Smoke tests:** Core user journeys (launch, login, main features) must all pass
- **Unit tests:** CI enforces 95% pass rate as merge gate
- **Manual tests:** QE defines scope based on what changed in this release

## Process Requirements

Before submission, verify all process requirements are complete:

- [ ] Release notes written (user-facing changelog)
- [ ] Known issues documented (P2 bugs, workarounds if any)
- [ ] Rollback plan documented (how to revert if critical issues found)
- [ ] QE sign-off received (formal approval from QE lead)

### Release Notes Template

```markdown
## What's New in vX.Y.Z

### Features
- [Feature description]

### Improvements
- [Improvement description]

### Bug Fixes
- [Bug fix description]

### Known Issues
- [P2 issue and workaround if applicable]
```

## Escalation Path

When criteria are not met, follow this escalation path:

### Step 1: Assess the Gap

Captain evaluates how far from threshold:
- **Close (e.g., 99.93% vs 99.95%):** Proceed to Step 2
- **Far (e.g., 99.5% vs 99.95%):** Proceed to Step 3

### Step 2: Senior Approval Override

If threshold is nearly met:
1. Captain documents the gap and justification
2. Senior engineer or tech lead reviews
3. If approved, proceed with submission
4. Document override in release notes

### Step 3: Delay Submission

If threshold is significantly missed:
1. Delay submission by up to 24 hours
2. Focus on addressing the gap (fix crashes, reduce bugs)
3. Re-measure after fixes
4. If still not met after 24 hours, proceed to Step 4

### Step 4: Re-cut from Main

If 24-hour delay doesn't resolve the gap:
1. Consider the release branch compromised
2. Identify root cause (bad commit, environmental issue)
3. Re-cut a fresh release branch from main
4. Restart the release cycle (2-3 day process)

### Escalation Decision Matrix

| Gap Size | Time Remaining | Action |
|----------|----------------|--------|
| < 0.05% | Any | Senior override possible |
| 0.05% - 0.5% | > 24 hours | Delay and fix |
| 0.05% - 0.5% | < 24 hours | Escalate to senior |
| > 0.5% | Any | Re-cut required |

## Anti-Gaming Rules

To maintain the integrity of these criteria:

### 1. Objective Severity Definitions

See [Severity Definitions](#severity-definitions) below. Severities are not negotiable based on release pressure.

### 2. QE Veto Power

- QE has final authority on bug severity classification
- Developers cannot unilaterally downgrade severity
- Disputes escalate to tech lead, not resolved by developers alone

### 3. Post-Release Review

After each release, review for gaming patterns:
- Were P1s downgraded to P2 just before release?
- Did crash rate spike after release (indicating hidden issues)?
- Are "known issues" becoming user complaints?

### 4. Accountability

- Gaming patterns are discussed in retros
- Repeated gaming affects performance reviews
- Trust in the process requires honest reporting

## Severity Definitions

These definitions prevent gaming where teams downgrade severity to meet thresholds.

### P0 - Critical

Any of the following:
- App crash on launch for any user segment
- Data loss or corruption
- Security vulnerability (authentication bypass, data exposure)
- Payment/subscription functionality broken
- Complete feature non-functional (not just degraded)

**Key test:** Does this prevent users from using the app or risk their data/money?

### P1 - High

Any of the following:
- Crash during core user journeys (but app is recoverable after restart)
- Feature severely degraded (major functionality broken, but workaround exists)
- Performance regression >50% on critical paths
- Affects >10% of users

**Key test:** Does this significantly harm user experience for many users?

### P2 - Medium

Any of the following:
- Non-critical feature broken (feature works but edge case fails)
- UI/UX issue affecting usability but not blocking
- Performance regression 20-50% on any path
- Affects 1-10% of users

**Key test:** Is this noticeable and annoying but not preventing core usage?

### P3 - Low

Any of the following:
- Cosmetic issues (alignment, colors, minor visual bugs)
- Minor UX improvements (nice-to-have, not usability issues)
- Performance regression <20%
- Edge case issues affecting <1% of users

**Key test:** Would most users not notice or care about this issue?

### Severity Examples

| Issue | Severity | Reasoning |
|-------|----------|-----------|
| App crashes on launch for iOS 15 users | P0 | Crash on launch for user segment |
| Video playback fails completely | P0 | Core feature non-functional |
| Login occasionally fails on slow networks | P1 | Core journey affected, >10% users |
| Search results load in 8s instead of 3s | P1 | >50% performance regression on critical path |
| Subtitle timing off by 1 second | P2 | Noticeable but doesn't prevent usage |
| Profile photo upload fails for GIFs | P2 | Non-critical feature, edge case |
| Button color slightly different on one screen | P3 | Cosmetic |
| Scroll position resets on tab switch | P3 | Minor UX, <1% notice |

## Quick Reference Checklist

Before submitting to stores, verify:

```
[ ] Stability
    [ ] Crash-free sessions >= 99.95%: _____%
    [ ] Crash-free users >= 99.0%: _____%
    [ ] ANR rate < 0.47% (Android): _____%

[ ] Quality
    [ ] P0 bugs: _____ (must be 0)
    [ ] P1 bugs: _____ (must be 0)
    [ ] P2 bugs: _____ (must be <= 3)

[ ] Testing
    [ ] Smoke tests: 100% pass
    [ ] Unit tests >= 95%: _____%
    [ ] Manual test coverage: 100% of changed areas

[ ] Process
    [ ] Release notes written
    [ ] Known issues documented
    [ ] Rollback plan documented
    [ ] QE sign-off received

[ ] Decision
    [ ] All criteria met → SUBMIT
    [ ] Criteria not met → Follow escalation path
```

## Related Documents

- [Branching Strategy](./branching-strategy.md) - Trunk-based development workflow
- [Release Branch Protocol](./release-branch-protocol.md) - Cutting and managing release branches
- [Release Train](./release-train.md) - Biweekly release schedule and captain rotation
