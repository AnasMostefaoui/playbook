---
name: Release Captain Checklist
about: Track release captain duties for a specific release
title: "Release Captain: vX.Y.Z"
labels: release
assignees: ''
---

> **Runbook:** Follow the [Release Runbook](../../docs/runbooks/release-runbook.md) for detailed step-by-step procedures with verification steps.

## Release Info

| Field | Value |
|-------|-------|
| **Version** | vX.Y.Z |
| **Captain** | @username |
| **Cut Date** | YYYY-MM-DD |
| **Submit Date** | YYYY-MM-DD |
| **Previous Captain** | @previous-username |

## Pre-Cut (T-3 to T-2)

See: [Release Runbook > Standard Release](../../docs/runbooks/release-runbook.md#standard-release)

- [ ] Announce upcoming freeze in #mobile-releases
- [ ] Review main branch health (CI passing)
- [ ] Confirm no critical bugs (P0/P1) blocking release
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
- [ ] Cherry-pick approved fixes (see table below)
- [ ] Release branch CI green
- [ ] QE smoke tests passing

### Cherry-Picks Applied

| PR | Commit | Reason |
|----|--------|--------|
| #XXX | abc123 | Description of fix |

## Submission Day (T)

- [ ] Releasable criteria verified (see checklist below)
- [ ] Submit to App Store
- [ ] Submit to Play Store
- [ ] Announce submission in #mobile-releases

### Releasable Criteria Check

Reference: [Releasable Criteria](../playbook/trunk-based-development/releasable-criteria.md)

| Criterion | Threshold | Actual | Pass? |
|-----------|-----------|--------|-------|
| Crash-free sessions | >= 99.95% | ___% | [ ] |
| P0/P1 bugs | 0 | ___ | [ ] |
| P2 bugs | <= 3 | ___ | [ ] |
| Smoke test pass rate | 100% | ___% | [ ] |
| Unit test pass rate | >= 95% | ___% | [ ] |
| QE sign-off | Required | ___ | [ ] |

## Post-Submission (T to T+3)

- [ ] Monitor staged rollout
  - [ ] 1% rollout stable
  - [ ] 10% rollout stable
  - [ ] 50% rollout stable
  - [ ] 100% rollout complete
- [ ] Hotfix completed (or confirm none needed)
- [ ] Full rollout announced in #mobile-releases
- [ ] Delete release branch
- [ ] Handoff to next captain: @next-username
- [ ] Retro notes added (see below)

### Staged Rollout Tracking

| Stage | Date | Crash-Free | ANR Rate | Notes |
|-------|------|------------|----------|-------|
| 1% | | | | |
| 10% | | | | |
| 50% | | | | |
| 100% | | | | |

## Retro Notes

### What went well

-

### What could improve

-

### Action items for next release

-

## Notes

<!-- Any release-specific callouts, known issues, or special considerations -->

---

**References:**
- [Release Runbook](../../docs/runbooks/release-runbook.md) - Step-by-step procedures with verification
- [Release Train Schedule](../playbook/trunk-based-development/release-train.md) - Biweekly cadence and captain duties
- [Release Branch Protocol](../playbook/trunk-based-development/release-branch-protocol.md) - Cherry-pick workflow
- [Releasable Criteria](../playbook/trunk-based-development/releasable-criteria.md) - Go/no-go thresholds
