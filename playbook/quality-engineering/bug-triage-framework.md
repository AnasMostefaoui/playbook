# Bug Triage Framework

> Objective bug classification eliminates subjective debates. Severity measures technical impact. Priority measures business urgency. Both are required for every bug.

## Introduction

Bug triage is the process of evaluating, classifying, and prioritizing bugs to ensure the most impactful issues are addressed first. This framework establishes a shared language for bug classification that enables objective triage decisions and integrates with our [releasable criteria](../trunk-based-development/releasable-criteria.md).

### Why Objective Triage Matters

Without objective criteria, triage becomes political:
- Developers downgrade severity to avoid blocking releases
- Product managers upgrade priority to fast-track their features
- Release pressure causes "temporary" downgrades that become permanent
- Similar bugs get classified differently by different people

This framework solves these problems through:
- **Objective definitions** with concrete examples
- **Separation of concerns** (severity vs priority)
- **QE veto power** on classification disputes
- **Post-release audits** to catch gaming patterns

## Two-Dimensional Classification

Every bug has two independent classifications:

| Dimension | Question | Who Decides |
|-----------|----------|-------------|
| **Severity (S0-S3)** | How bad is the technical impact? | QE (with developer input) |
| **Priority (P0-P3)** | How urgently must we fix it? | Product/Business (with QE input) |

A bug can be S0 (critical impact) but P2 (fix next sprint) if it only affects internal tools. Conversely, a bug can be S3 (minor impact) but P0 (fix immediately) if a key customer escalated it.

## Severity Levels (S0-S3)

Severity measures the **technical impact** of a bug. It is objective and based on observable behavior.

### S0 - Critical

**Definition:** Complete loss of core functionality or data integrity for any user segment.

**Criteria (any of the following):**
- App crash on launch for any user segment
- Data loss, corruption, or unauthorized exposure
- Security vulnerability (authentication bypass, data leak)
- Core feature completely non-functional (no workaround)
- Payment/subscription processing broken

**Key Test:** Can users use the app safely? Is their data at risk?

**Mobile Video App Examples:**
| Issue | Why S0 |
|-------|--------|
| App crashes immediately on launch for iOS 17 users | Crash on launch = no app access |
| Video playback fails completely on all content | Core feature 100% broken |
| User authentication tokens exposed in logs | Security - data exposure |
| Watching video corrupts local download cache | Data corruption |
| In-app purchase charges twice | Payment integrity |

### S1 - High

**Definition:** Major functionality degraded or unavailable, affecting significant user population.

**Criteria (any of the following):**
- Crash during core user journeys (recoverable after restart)
- Core feature severely degraded (major part broken, workaround exists)
- Performance regression >50% on critical paths
- Affects >10% of users consistently

**Key Test:** Is core functionality significantly harmed for many users?

**Mobile Video App Examples:**
| Issue | Why S1 |
|-------|--------|
| Video playback crashes after 30 minutes | Crash in core journey, recoverable |
| Live streams buffer every 10 seconds on WiFi | Core feature severely degraded |
| App takes 15 seconds to launch (was 3 seconds) | >50% performance regression |
| Search returns no results for Arabic queries | >10% users affected (regional) |
| Downloaded videos won't play offline | Major feature broken |

### S2 - Medium

**Definition:** Non-critical functionality affected or degraded user experience that doesn't block core usage.

**Criteria (any of the following):**
- Non-critical feature broken (edge case failures)
- UI/UX issue affecting usability but not blocking
- Performance regression 20-50% on any path
- Affects 1-10% of users

**Key Test:** Noticeable and annoying but core functionality works?

**Mobile Video App Examples:**
| Issue | Why S2 |
|-------|--------|
| Subtitles out of sync by 2 seconds | Affects usability, not blocking |
| Profile photo upload fails for GIF files | Non-critical feature, edge case |
| Video quality selector doesn't persist | UX issue, not blocking |
| Landscape mode misaligned on tablets | UI issue on specific device type |
| Share button occasionally unresponsive | Intermittent non-core feature |

### S3 - Low

**Definition:** Minor issues with minimal user impact.

**Criteria (any of the following):**
- Cosmetic issues (alignment, colors, spacing)
- Minor UX improvements (nice-to-have)
- Performance regression <20%
- Edge cases affecting <1% of users

**Key Test:** Would most users not notice or care?

**Mobile Video App Examples:**
| Issue | Why S3 |
|-------|--------|
| Button color slightly wrong on settings screen | Cosmetic |
| Scroll position resets when returning to list | Minor UX annoyance |
| Loading spinner appears 200ms late | Minor performance |
| RTL layout slightly off for one screen | Edge case (<1% users) |
| Animation jitter on older Android devices | Cosmetic on specific segment |

## Priority Levels (P0-P3)

Priority measures **business urgency**. It is context-dependent and can change based on circumstances.

### P0 - Immediate

**Definition:** Drop everything and fix now.

**Response Time:** Fix within 4 hours. Hotfix release if needed.

**Criteria:**
- Active incident affecting production users
- Customer escalation from strategic account
- Legal/compliance deadline
- Regression in current release blocking store submission

**Typical Severity Pairing:** Usually S0 or S1

### P1 - This Sprint

**Definition:** Must be fixed before next release.

**Response Time:** Fix within 48 hours. Include in next scheduled release.

**Criteria:**
- Release-blocking issue (see [releasable criteria](../trunk-based-development/releasable-criteria.md))
- High-visibility customer complaint
- Prevents key use case for identifiable user segment
- Upcoming marketing campaign depends on fix

**Typical Severity Pairing:** Usually S0, S1, or S2

### P2 - Next Sprint

**Definition:** Important but not urgent.

**Response Time:** Fix within current development cycle (1-2 weeks).

**Criteria:**
- Affects user experience but workaround exists
- Moderate customer impact with known mitigation
- Improves quality but not release-blocking
- Technical debt that's becoming problematic

**Typical Severity Pairing:** Usually S2 or S3

### P3 - Backlog

**Definition:** Track for future consideration.

**Response Time:** Fix when convenient or as part of related work.

**Criteria:**
- Low user impact
- Edge case with simple workaround
- Nice-to-have improvement
- Cosmetic issues

**Typical Severity Pairing:** Usually S3

## Release-Blocking Criteria

Integration with [releasable criteria](../trunk-based-development/releasable-criteria.md):

### Mandatory Thresholds

| Severity | Max Allowed | Action if Exceeded |
|----------|-------------|-------------------|
| S0 | **Zero** | Release blocked. Must fix. |
| S1 | **Zero** | Release blocked. Must fix. |
| S2 | **<= 3** | Document in known issues. Proceed with release. |
| S3 | Unlimited | Track for next cycle. No release impact. |

### Release Decision Matrix

| Bug Count | Release Decision |
|-----------|-----------------|
| Any S0 | **BLOCKED** - Fix required |
| Any S1 | **BLOCKED** - Fix required |
| 1-3 S2 | Proceed with documentation |
| 4+ S2 | Review with tech lead. Consider delay. |
| Any S3 | Proceed. Track for future. |

### Pre-Release Bug Audit

Before every release submission, QE performs:

1. **Count open bugs by severity**
   - Query bug tracker for open S0/S1/S2/S3
   - Verify all S0/S1 are resolved

2. **Validate severity classifications**
   - Review any recently downgraded bugs
   - Confirm downgrades were legitimate

3. **Document known issues**
   - List all S2 bugs with workarounds
   - Include in release notes

## Release Impact Assessment

For every bug discovered during release cycle, complete this assessment:

### Impact Checklist

```markdown
## Bug Impact Assessment

**Bug ID:** [JIRA/GitHub issue number]
**Title:** [Brief description]

### Technical Impact (determines Severity)
- [ ] App crash? (S0 if on launch, S1 if in journey)
- [ ] Data loss/corruption? (S0)
- [ ] Security issue? (S0)
- [ ] Core feature broken? (S0 if complete, S1 if degraded)
- [ ] Performance regression? (S1 if >50%, S2 if 20-50%, S3 if <20%)
- [ ] Affects >10% users? (S1)
- [ ] Affects 1-10% users? (S2)
- [ ] Cosmetic/minor? (S3)

**Severity:** [S0/S1/S2/S3]

### Business Impact (determines Priority)
- [ ] Active production incident? (P0)
- [ ] Customer escalation? (P0 if strategic, P1 if standard)
- [ ] Release deadline impact? (P0/P1)
- [ ] Workaround available? (P2 if yes with workaround)
- [ ] Low visibility? (P3)

**Priority:** [P0/P1/P2/P3]

### Release Impact
- [ ] Release-blocking (S0 or S1)? [YES/NO]
- [ ] Countable against S2 limit? [YES/NO]
- [ ] Affected user journeys: [list]
- [ ] Workaround available: [describe or N/A]
- [ ] Regression from previous version? [YES/NO]
```

## Triage Process

### Daily Triage Ritual

**Who:** QE lead + rotating developer
**When:** Daily, 15 minutes
**Input:** New bugs from last 24 hours

**Process:**

1. **Review each new bug** (2 min per bug max)
   - Read title and description
   - Check reproduction steps
   - Verify environment info

2. **Assign severity** (QE lead decides)
   - Apply S0-S3 criteria objectively
   - Reference examples if ambiguous

3. **Assign priority** (collaborative)
   - Consider business context
   - Check release timeline

4. **Assign owner** (developer decides)
   - Route to appropriate team/person
   - Set expected response based on priority

5. **Document decision**
   - Add severity/priority labels
   - Add brief rationale if non-obvious

### Weekly Triage Review

**Who:** QE lead + tech lead + product
**When:** Weekly, 30 minutes
**Input:** All open S1/S2 bugs

**Process:**

1. **Review S1 bugs** - Are any resolved? Can any be downgraded legitimately?
2. **Review S2 bugs** - Count toward release threshold. Any trending up?
3. **Review priority overrides** - Any P0/P1 that should be demoted?
4. **Review aging bugs** - Bugs open >2 weeks need action plan

### Pre-Release Triage

**Who:** QE lead + release captain
**When:** Before each release submission
**Input:** All open bugs against release branch

**Process:**

1. **Count S0/S1** - Must be zero
2. **Count S2** - Must be <= 3
3. **Validate recent changes** - Any severity changes in last 48 hours?
4. **Sign off** - QE lead provides formal approval

## Anti-Gaming Rules

### Rule 1: QE Veto Power

QE has **final authority** on severity classification.

- Developers cannot unilaterally downgrade severity
- Product cannot override QE severity decision
- Disputes escalate to tech lead, but QE presumption holds

**Why:** Developers have release pressure. QE role is to maintain quality bar objectively.

### Rule 2: Downgrade Documentation

Every severity downgrade requires:

1. **Written justification** in the bug ticket
2. **QE approval** (cannot be developer-only)
3. **Reference to criteria** - Which S0-S3 definition changed?

Example:
```
Downgrade S1 -> S2
Reason: Further investigation shows issue only affects <1% of users (Arabic RTL edge case)
QE Approved: [Name]
Criteria Reference: S1 requires >10% users affected
```

### Rule 3: Post-Release Audit

After each release, QE reviews:

1. **Downgrade patterns** - Were S1s downgraded to S2 just before release?
2. **User reports** - Do user complaints match our known issues?
3. **Crash rate correlation** - Did crash rate spike after release?

Red flags:
- Multiple downgrades in 48 hours before release
- User complaints about issues marked S3
- Crash rate increase after "no S0/S1" release

### Rule 4: Accountability

Gaming patterns are addressed through:

1. **Retro discussion** - Pattern reviewed in sprint retrospective
2. **Process adjustment** - Add checks if gaming identified
3. **Performance feedback** - Repeated gaming affects reviews

### Rule 5: Time-Boxing Disputes

Severity disputes must be resolved within 2 hours:

1. Developer presents case for different severity
2. QE presents criteria-based assessment
3. If unresolved, tech lead decides within 1 hour
4. Decision is final. Move on.

**No extended debates.** Apply criteria, make decision, ship.

## Quick Reference

### Severity at a Glance

| Severity | Impact | User Effect | Example |
|----------|--------|-------------|---------|
| S0 | Critical | Can't use app / data at risk | Crash on launch |
| S1 | High | Core experience broken | Video won't play |
| S2 | Medium | Annoying but usable | Subtitles offset |
| S3 | Low | Barely notice | Color slightly off |

### Priority at a Glance

| Priority | Urgency | Response Time | Example Trigger |
|----------|---------|---------------|-----------------|
| P0 | Immediate | 4 hours | Production incident |
| P1 | This sprint | 48 hours | Release blocker |
| P2 | Next sprint | 1-2 weeks | Workaround exists |
| P3 | Backlog | When convenient | Cosmetic issue |

### Release Thresholds

```
S0: Zero allowed (blocks release)
S1: Zero allowed (blocks release)
S2: Max 3 allowed (document in known issues)
S3: Unlimited (track only)
```

### Triage Decision Tree

```
Is it a crash on launch or data loss?
  YES -> S0
  NO  -> Continue

Is it a security issue?
  YES -> S0
  NO  -> Continue

Is core functionality completely broken (no workaround)?
  YES -> S0
  NO  -> Continue

Is core functionality degraded or crashes during usage?
  YES -> S1
  NO  -> Continue

Does it affect >10% of users significantly?
  YES -> S1
  NO  -> Continue

Is it a non-critical feature issue or UX problem?
  YES -> S2
  NO  -> Continue

Is it cosmetic or edge case (<1% users)?
  YES -> S3
```

## Related Documents

- [Releasable Criteria](../trunk-based-development/releasable-criteria.md) - Release thresholds and go/no-go
- [Release Train](../trunk-based-development/release-train.md) - Biweekly cadence and captain rotation
- [Risk-Based Testing](./risk-based-testing.md) - Focus testing on high-risk areas
