# E2E Framework Evaluation: Maestro vs Detox

**Status:** In Progress
**Last Updated:** 2026-02-08
**Decision Due:** TBD (after proof-of-concept completion)

## Purpose

This document captures the evaluation criteria, proof-of-concept results, and final recommendation for selecting an E2E testing framework for the UMP mobile application.

Per research, premature framework commitment without proof-of-concept is a common pitfall. This evaluation implements the same 3 P0 journeys (login, video playback, payment) in both Maestro and Detox to enable evidence-based decision-making.

## Criteria Matrix

| Criteria | Weight | Maestro | Detox | Notes |
|----------|--------|---------|-------|-------|
| **Setup time** | HIGH | ~5 min | 2-4 hours | Maestro: no app changes; Detox: native config required |
| **Test authoring speed** | HIGH | Fast (YAML) | Medium (JS) | YAML accessible to QA; JS familiar to devs |
| **Synchronization reliability** | HIGH | Good (smart waits) | Excellent (gray-box) | Detox has deeper RN integration |
| **Maintenance burden** | MEDIUM | Low | Medium | Detox requires native build updates |
| **CI integration** | HIGH | Excellent | Good | Both integrate; Maestro has dedicated cloud |
| **Team familiarity** | HIGH | QA-friendly | Dev-friendly | Consider who writes E2E tests |
| **Cross-platform/WebViews** | MEDIUM | Excellent | Limited | Maestro handles WebViews well |
| **Debugging experience** | MEDIUM | Good (Studio) | Good | Both have debugging tools |

### Weight Definitions

- **HIGH:** Critical for team velocity and test reliability
- **MEDIUM:** Important but not blocking

## Decision Matrix

Use this matrix to guide framework selection based on team profile:

| Team Profile | Recommended Framework | Rationale |
|--------------|----------------------|-----------|
| JavaScript-centric developers writing tests | Detox | Familiar language, deep RN debugging |
| QA team owns E2E, mixed technical levels | Maestro | YAML syntax, lower barrier to entry |
| Heavy WebView usage in app | Maestro | Native WebView support |
| Performance-critical CI pipelines | Detox | Faster execution, gray-box sync |
| Minimal setup/maintenance priority | Maestro | No native config changes |
| Deep React Native debugging needs | Detox | Full RN lifecycle access |

## Proof-of-Concept Requirements

### Journeys to Implement

Per Phase 5 decisions, the P0 journeys are:
1. **Login Flow** - Authentication with valid credentials
2. **Video Playback** - Navigate to video, start playback
3. **Payment/Subscription** - Select plan, verify payment form

### Implementation Locations

| Framework | Location | Files |
|-----------|----------|-------|
| Maestro | `.maestro/flows/` | `auth/login-flow.yaml`, `video/playback-flow.yaml`, `payment/subscription-flow.yaml` |
| Detox | `e2e/` | `auth/login.test.js`, `video/playback.test.js`, `payment/subscription.test.js` |

### Metrics to Measure

| Metric | How to Measure |
|--------|----------------|
| Implementation time | Hours to write each journey |
| Stability (10 runs) | Pass rate over 10 consecutive runs |
| CI integration effort | Hours to set up in GitHub Actions |
| Maintenance simulation | Time to update after UI change |

## Proof-of-Concept Results

**Status:** Not started

### Maestro Results

| Journey | Implementation Time | Stability (10 runs) | Notes |
|---------|---------------------|---------------------|-------|
| Login | TBD | TBD | |
| Video Playback | TBD | TBD | |
| Payment | TBD | TBD | |

**CI Integration Effort:** TBD
**Maintenance Simulation:** TBD

### Detox Results

| Journey | Implementation Time | Stability (10 runs) | Notes |
|---------|---------------------|---------------------|-------|
| Login | TBD | TBD | |
| Video Playback | TBD | TBD | |
| Payment | TBD | TBD | |

**CI Integration Effort:** TBD
**Maintenance Simulation:** TBD

## Evaluation Process

1. **Setup Phase (Day 1-2)**
   - [ ] Install both frameworks
   - [ ] Configure basic project setup
   - [ ] Verify "hello world" test works in both

2. **Implementation Phase (Day 3-5)**
   - [ ] Implement login flow in both frameworks
   - [ ] Implement video playback in both frameworks
   - [ ] Implement payment flow in both frameworks
   - [ ] Document implementation time for each

3. **Stability Testing (Day 6)**
   - [ ] Run each journey 10 times per framework
   - [ ] Document pass/fail rates
   - [ ] Note any flakiness patterns

4. **CI Integration (Day 7-8)**
   - [ ] Set up Maestro in GitHub Actions
   - [ ] Set up Detox in GitHub Actions
   - [ ] Compare setup complexity and run times

5. **Maintenance Simulation (Day 9)**
   - [ ] Simulate UI element ID change
   - [ ] Update tests in both frameworks
   - [ ] Compare maintenance effort

6. **Decision Meeting (Day 10)**
   - [ ] Present results to team
   - [ ] Discuss team preferences
   - [ ] Make final framework selection

## Recommendation Guidance

### Factors to Consider

When making the final decision, the team should evaluate:

1. **Who primarily writes E2E tests?**
   - QE team only: Maestro (YAML is more accessible)
   - Developers and QE: Detox (JavaScript familiar to devs)

2. **WebView usage in the app**
   - Heavy WebView usage: Maestro (native support)
   - Minimal WebViews: Either framework

3. **CI integration approach**
   - Want dedicated E2E cloud: Maestro Cloud
   - Already invested in Sauce Labs: Either (both integrate)

4. **Team JavaScript proficiency**
   - Strong JS skills: Detox advantage
   - Mixed skill levels: Maestro advantage

5. **Long-term maintenance capacity**
   - Limited E2E maintenance time: Maestro (lower upkeep)
   - Dedicated E2E maintenance: Either framework

### Default Recommendation

If proof-of-concept shows similar results:

- **Lean Maestro** if QE owns E2E per Phase 5 ownership matrix
- **Lean Detox** if developers will be heavily involved in E2E

## Final Decision

**Framework Selected:** TBD
**Decision Date:** TBD
**Decision Maker(s):** TBD
**Rationale:** TBD

## References

- [Phase 5: P0 Journey Definition](../../.planning/phases/05-risk-based-qe/05-02-SUMMARY.md)
- [Phase 6: Test Automation Research](../../.planning/phases/06-test-automation/06-RESEARCH.md)
- Maestro flows: `.maestro/flows/`
- Detox tests: `e2e/`

---

*This document is updated as proof-of-concept progresses.*
