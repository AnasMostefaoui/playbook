# Risk-Based Testing Methodology

> Test what changed, not everything. Scope QE effort to blast radius.

## Introduction

### The Problem: Full Regression Restart

Traditional QE workflow creates a bottleneck:

1. Release candidate branch cut
2. QE starts full regression (3-5 days)
3. Bug found and fixed
4. QE **restarts from the beginning**
5. Repeat until no bugs (or deadline pressure wins)

This approach treats every change as if it affected the entire application. The result: week-long testing cycles, exhausted QE teams, and pressure to skip testing "just this once."

### The Solution: Risk-Based Testing

Risk-based testing scopes QE effort to **what actually changed plus its impact area (blast radius)**:

1. Developer merges to main (feature flagged if needed)
2. QE receives change notification with blast radius assessment
3. QE tests **only affected areas** based on risk level
4. Bug found? Fix merged, QE tests fix + its blast radius only
5. Release when main passes criteria

This approach treats each change proportionally. Small, isolated changes get light testing. Large, cross-cutting changes get thorough testing. QE time is spent on **risk** rather than **coverage theater**.

**Expected outcome:** 50%+ reduction in QE cycle time without increasing bug escape rate.

## The 4-Step Blast Radius Process

Every change (PR, hotfix, release) follows this process before QE testing begins.

### Step 1: Identify the Change

Document what was modified:

| Question | Example Answer |
|----------|----------------|
| Which files changed? | `src/features/video/VideoPlayer.tsx`, `src/hooks/useVideoState.ts` |
| Which modules are affected? | Video playback, state management |
| Which feature areas are touched? | Video player, player controls |
| Which user journeys involve these areas? | Video playback, seeking, quality selection |

**Who does this:** Developer (initial assessment in PR), QE (reviews and validates)

### Step 2: Assess Blast Radius

Use the Risk Matrix to determine risk level:

| Factor | Low Risk | Medium Risk | High Risk |
|--------|----------|-------------|-----------|
| Files changed | 1-5 | 6-20 | 20+ |
| Modules affected | 1 | 2-3 | 4+ |
| Shared components touched | None | Some | Core/common |
| User journeys impacted | 1 | 2-5 | 5+ |
| Data layer changes | None | Read-only | Write/Schema |

**Scoring:**
- Count factors in each column
- Risk level = column with most factors
- If tied: use higher risk level
- Exception: **any** High Risk factor escalates to High

**Examples:**

| Change | Files | Modules | Shared | Journeys | Data | Result |
|--------|-------|---------|--------|----------|------|--------|
| Typo in help text | 1 | 1 | None | 1 | None | Low |
| New video quality selector | 8 | 2 | Some | 3 | None | Medium |
| Auth token refresh overhaul | 15 | 4 | Core | 6 | Write | High |

### Step 3: Define Test Scope

Risk level maps directly to required testing activities:

#### Low Risk

- Unit tests (must pass in CI)
- Affected component tests
- Smoke test suite (automated)

**QE time:** Minimal (smoke verification only)

**Examples:** Typo fixes, style changes, isolated bug fixes, new utility functions

#### Medium Risk

- Unit tests (must pass in CI)
- Integration tests for affected data flows
- Affected user journey E2E tests
- Smoke test suite (automated)
- Brief exploratory testing (30 min - 1 hour)

**QE time:** Moderate (focused on affected journeys)

**Examples:** New feature in isolated module, API response handling change, UI component updates

#### High Risk

- Unit tests (must pass in CI)
- Integration tests for all affected data flows
- Full E2E test suite
- Smoke test suite (automated)
- Extended exploratory testing (2+ hours)
- Cross-feature regression check

**QE time:** Significant (comprehensive coverage)

**Examples:** Core component refactor, authentication changes, data schema migrations, shared library updates

### Step 4: Document Scope

Every PR and release must document the testing decision:

```markdown
## Test Scope Decision

**Change Summary:** [1-2 sentence description]

**Blast Radius:**
- Files changed: [count]
- Modules affected: [list]
- Shared components: [list or "None"]
- User journeys impacted: [list]
- Data layer changes: [None/Read/Write]

**Risk Level:** [Low/Medium/High]

**Test Scope:**
- [ ] Unit tests (CI)
- [ ] Integration tests for: [list or N/A]
- [ ] E2E tests for journeys: [list or "Smoke only"]
- [ ] Exploratory testing: [duration or N/A]

**QE Notes:** [specific areas to focus on]
```

## Risk Matrix Reference

### Complete Factor Definitions

| Factor | Low | Medium | High |
|--------|-----|--------|------|
| **Files changed** | 1-5 files | 6-20 files | 20+ files |
| **Modules affected** | Single module | 2-3 modules | 4+ modules or core |
| **Shared components** | None touched | Non-critical shared | Core/common components |
| **User journeys** | 1 journey | 2-5 journeys | 5+ or all journeys |
| **Data layer** | No data changes | Read-only changes | Write/schema changes |
| **Feature flags** | Flag-protected | Partial protection | No protection |
| **Rollback complexity** | Instant revert | Config change | Data migration needed |

### High-Risk Indicators (Automatic Escalation)

Any of these factors escalate to High Risk regardless of other factors:

- Core/common component modification (affects all features)
- Authentication or authorization changes
- Payment or subscription logic
- Data schema migrations
- Shared API client modifications
- Global state management changes
- Core navigation modifications

### Risk Modifiers

These factors can increase or decrease the base risk level:

**Increase risk (+1 level):**
- Change is not behind feature flag
- First change in unfamiliar codebase area
- Regression from previous release
- Time-sensitive release deadline

**Decrease risk (-1 level):**
- Comprehensive unit test coverage exists
- Change is behind feature flag with kill switch
- Similar change was recently validated
- Small user segment (gradual rollout)

## Test Scope Mapping

### Low Risk Test Activities

| Activity | Owner | Duration | Gate |
|----------|-------|----------|------|
| Unit tests | CI | Automated | Must pass |
| Affected component tests | CI | Automated | Must pass |
| Smoke suite | CI/QE | 10 min | Must pass |
| Visual spot-check | Developer | 5 min | Self-QE |

**Total QE time:** ~15 minutes

### Medium Risk Test Activities

| Activity | Owner | Duration | Gate |
|----------|-------|----------|------|
| Unit tests | CI | Automated | Must pass |
| Integration tests | CI | Automated | Must pass |
| Affected journey E2E | QE | 30-60 min | Must pass |
| Smoke suite | CI/QE | 10 min | Must pass |
| Focused exploratory | QE | 30-60 min | Document findings |

**Total QE time:** 1-2 hours

### High Risk Test Activities

| Activity | Owner | Duration | Gate |
|----------|-------|----------|------|
| Unit tests | CI | Automated | Must pass |
| Integration tests | CI | Automated | Must pass |
| Full E2E suite | QE | 2-3 hours | Must pass |
| Smoke suite | CI/QE | 10 min | Must pass |
| Extended exploratory | QE | 2-3 hours | Document findings |
| Cross-feature regression | QE | 1-2 hours | Spot-check unaffected |

**Total QE time:** 5-8 hours

## PR Risk Assessment Template

Include this section in every pull request:

```markdown
## Risk Assessment

### Files Changed
- [ ] 1-5 files (Low)
- [ ] 6-20 files (Medium)
- [ ] 20+ files (High)

### Blast Radius

**Modules affected:**
<!-- List modules this change touches -->

**User journeys impacted:**
<!-- List user journeys that include changed functionality -->

**Shared components touched:**
<!-- List any common/shared components modified, or "None" -->

**Data layer changes:**
<!-- None / Read-only / Write / Schema change -->

### Risk Level
- [ ] Low - Unit tests + smoke suite sufficient
- [ ] Medium - Need integration tests + affected journey E2E
- [ ] High - Full E2E suite + exploratory testing needed

### QE Notes
<!-- Any specific areas QE should focus on, edge cases to test, etc. -->
```

## Integration with Release Criteria

Risk-based testing connects to [Release Criteria](../trunk-based-development/releasable-criteria.md):

### How Risk Assessment Affects Release Readiness

| Release Criteria | How Risk Assessment Helps |
|------------------|---------------------------|
| Crash-free >= 99.95% | High-risk changes get more testing before merge |
| P0/P1 = 0 | Blast radius identifies where bugs might hide |
| Manual coverage 100% of changed | Risk matrix defines "changed areas" precisely |
| QE sign-off | QE validates risk assessment accuracy |

### Bug Severity and Risk Level Correlation

When bugs are found during testing, consider their severity relative to the risk assessment:

| Situation | Implication |
|-----------|-------------|
| P0/P1 bug in Low-risk change | Risk was underassessed; escalate to Medium/High |
| P2/P3 bug in High-risk change | Expected; document and continue |
| Many bugs across risk levels | Possible systemic issue; consider broader testing |
| Zero bugs in High-risk change | Positive signal; consider if risk was overassessed |

### Post-Release Risk Accuracy Tracking

After each release, review:

- Did bugs escape to production?
- Were they in areas identified as high-risk? (good catch rate)
- Were they in areas identified as low-risk? (assessment failure)

Use this data to calibrate future risk assessments.

## Anti-Patterns to Avoid

### 1. Testing Everything "Just to Be Safe"

**The temptation:** "What if we miss something? Better to test everything."

**Why it's wrong:**
- Defeats the entire methodology
- Creates the same bottleneck we're solving
- Exhausts QE on low-value testing
- Reduces attention on high-risk areas

**What to do instead:** Trust the risk matrix. If you're unsure, escalate risk level by one, not to full regression.

### 2. Skipping Risk Assessment Under Time Pressure

**The temptation:** "We don't have time for process, just test it."

**Why it's wrong:**
- Testing without scope leads to either under-testing (bugs escape) or over-testing (delays)
- Pressure increases, not decreases, the need for focused effort

**What to do instead:** Risk assessment takes 5 minutes. It saves hours of misdirected testing.

### 3. QE Not Reviewing Developer's Risk Assessment

**The temptation:** "Developer said it's low risk, ship it."

**Why it's wrong:**
- Developers may underestimate blast radius
- QE has broader system knowledge
- Creates accountability gap

**What to do instead:** QE validates every risk assessment before testing begins. 2-minute review can catch misses.

### 4. Ignoring Shared Component Changes

**The temptation:** "It's just one line in the Button component."

**Why it's wrong:**
- Shared components affect everything that uses them
- "One line" can break many features
- Often the highest-risk changes appear small

**What to do instead:** Any shared/core component change is automatically Medium or High risk.

### 5. Treating Risk Assessment as Bureaucracy

**The temptation:** "Check the boxes, move on."

**Why it's wrong:**
- Risk assessment is a thinking exercise, not a form
- Checkbox mentality leads to incorrect assessments
- Garbage in, garbage out

**What to do instead:** Actually consider each factor. Discuss edge cases. Use the assessment to plan testing.

### 6. Never Adjusting Risk Level

**The temptation:** "The matrix said Medium, so Medium it is."

**Why it's wrong:**
- Context matters beyond the matrix
- Some Medium changes have High-risk characteristics
- Experience and judgment should apply

**What to do instead:** Use the matrix as a starting point. Apply modifiers. Document rationale for adjustments.

## Success Metrics

Track these metrics to measure methodology effectiveness:

### Primary Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| QE cycle time | 50% reduction | Days from merge to QE sign-off |
| Bug escape rate | < 5% | Bugs found in production / bugs found in testing |
| Risk assessment accuracy | > 80% | Changes where actual bugs matched predicted risk |

### Secondary Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Time to first QE feedback | < 4 hours | From merge to initial QE assessment |
| False positive rate | < 10% | Changes marked High that found no issues |
| False negative rate | < 5% | Changes marked Low that found P1/P2 issues |

### Calibration Process

Monthly review of risk assessment accuracy:

1. Export all merged PRs from the month
2. Match with bugs found (in testing and production)
3. Calculate: bugs per risk level, escapes per risk level
4. Adjust matrix thresholds if systematic over/under-assessment

## Quick Reference

### Risk Level Decision Tree

```
START
  |
  v
Any High-Risk Indicator? (core component, auth, payment, schema)
  |
  +-- YES --> HIGH RISK
  |
  +-- NO --> Count factors per column
              |
              +-- Mostly High --> HIGH RISK
              |
              +-- Mostly Medium --> MEDIUM RISK
              |
              +-- Mostly Low --> LOW RISK
              |
              +-- Tie --> Use higher level
```

### Test Scope Quick Reference

| Risk | Unit | Integration | E2E | Exploratory | Total QE |
|------|------|-------------|-----|-------------|----------|
| Low | CI | CI | Smoke | - | 15 min |
| Medium | CI | CI | Affected | 30-60 min | 1-2 hrs |
| High | CI | CI | Full | 2-3 hrs | 5-8 hrs |

### Blast Radius Checklist

Before submitting PR, developer answers:

- [ ] I listed all modified modules
- [ ] I identified affected user journeys
- [ ] I checked for shared component impacts
- [ ] I assessed data layer changes
- [ ] I selected appropriate risk level
- [ ] I provided QE notes for focus areas

## Related Documents

- [Releasable Criteria](../trunk-based-development/releasable-criteria.md) - Release thresholds and quality gates
- [Smoke Test Suite](./smoke-test-suite.md) - Automated critical path tests (Phase 5, Plan 02)
- [Test Levels](./test-levels.md) - Developer vs QE ownership (Phase 5, Plan 03)
- [Bug Triage Framework](./bug-triage-framework.md) - Severity and priority (Phase 5, Plan 04)
- [Shift-Left Testing](./shift-left-testing.md) - Developer testing responsibilities (Phase 5, Plan 05)
