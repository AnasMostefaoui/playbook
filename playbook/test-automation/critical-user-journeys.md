# Critical User Journeys for E2E Automation

This document defines and prioritizes the critical user journeys for end-to-end test automation. These journeys represent the core paths users take through the application and are prioritized based on business impact, usage frequency, and risk.

## Journey Prioritization Framework

### Priority Levels

| Priority | Label | Criteria | Test Timing |
|----------|-------|----------|-------------|
| **P0** | Critical | Core functionality, revenue-impacting, high daily usage, blocks all users if broken | Smoke suite (every merge) |
| **P1** | Important | Secondary features, medium usage, significant user impact | Regression suite (nightly) |
| **P2** | Nice-to-have | Edge cases, low frequency, limited user base | Release validation |

### Classification Criteria

**P0 (Critical) - Must Pass on Every Build**
- App cannot function without this feature
- Direct revenue impact if broken
- Used by >80% of users per session
- Outage affects all users immediately

**P1 (Important) - Must Pass Before Release**
- Feature is commonly used but not blocking
- Impacts significant portion of users
- Workarounds may exist
- Used by 20-80% of users regularly

**P2 (Nice-to-have) - Should Pass for Release**
- Edge cases or specialty features
- Used by <20% of users
- Failure has limited blast radius
- Lower frequency usage patterns

---

## P0 Journeys (Critical)

These journeys run on **every merge to main** as part of the smoke suite. All must pass with 100% success rate.

### 1. App Launch and Initialization

**Journey:** Cold start app -> Splash screen -> Home/landing screen visible

**Why P0:**
- Every user session begins here
- Failure = zero user access
- Crash-free launch is foundational

**Key Assertions:**
- App launches without crash
- Splash screen displays
- Home screen loads within SLA (e.g., 3s cold start)
- Core UI elements visible and interactive

**Estimated Runtime:** 30 seconds

---

### 2. User Authentication (Login/Logout)

**Journey:** Launch -> Login screen -> Enter credentials -> Authenticate -> Dashboard visible

**Why P0:**
- Gates access to personalized content
- Revenue features require auth
- Session management is security-critical

**Key Assertions:**
- Login form accessible
- Valid credentials grant access
- Auth token stored correctly
- Dashboard/home loads post-login
- Logout clears session properly

**Estimated Runtime:** 45 seconds

---

### 3. Video Playback (Core Feature)

**Journey:** Authenticated -> Browse content -> Select video -> Player loads -> Playback starts

**Why P0:**
- Primary value proposition of the app
- Used in every user session
- Playback failures = immediate churn

**Key Assertions:**
- Content list loads
- Video thumbnail tap navigates to player
- Player initializes without error
- Playback begins (no infinite buffer)
- No error states displayed

**Estimated Runtime:** 60 seconds

---

### 4. Payment/Subscription Flow

**Journey:** Authenticated -> Navigate to subscription -> View plans -> Select plan -> Payment form loads

**Why P0:**
- Direct revenue impact
- Payment failures = lost revenue
- Trust-critical feature

**Key Assertions:**
- Subscription plans visible
- Plan selection works
- Payment form renders correctly
- Required fields present (card, expiry, CVV)
- Submit button accessible

**Note:** Does not submit actual payment in automated tests; verifies form integrity only.

**Estimated Runtime:** 45 seconds

---

**Total P0 Smoke Suite Target:** ~3 minutes test execution (within 10-minute cap including setup/teardown)

---

## P1 Journeys (Important)

These journeys run in the **nightly regression suite**. Should pass before release.

### 5. User Registration/Signup

**Journey:** Launch -> Signup -> Enter details -> Create account -> Verification

**Why P1:**
- Critical for new user acquisition
- Less frequent than login (once per user)
- Failure impacts growth but not existing users

**Key Assertions:**
- Registration form accessible
- Validation works (email format, password strength)
- Account creation succeeds
- Verification flow initiates

**Estimated Runtime:** 60 seconds

---

### 6. Video Search and Discovery

**Journey:** Authenticated -> Search -> Enter query -> Results display -> Select result

**Why P1:**
- Core discovery mechanism
- Used frequently but not blocking
- Fallback: browse content directly

**Key Assertions:**
- Search input accessible
- Keyboard opens on focus
- Results load for valid query
- Empty state for no results
- Result tap navigates correctly

**Estimated Runtime:** 45 seconds

---

### 7. Content Browsing and Navigation

**Journey:** Authenticated -> Browse categories -> Scroll content -> Navigate sections

**Why P1:**
- Primary content discovery
- Used every session
- Alternative to search

**Key Assertions:**
- Category tabs/sections visible
- Content rows load
- Horizontal scrolling works
- Tap navigates to detail
- Back navigation works

**Estimated Runtime:** 60 seconds

---

### 8. Profile Management

**Journey:** Authenticated -> Profile -> View details -> Edit profile -> Save changes

**Why P1:**
- Personalization feature
- Used occasionally
- Self-service account management

**Key Assertions:**
- Profile screen loads
- User info displayed
- Edit mode accessible
- Changes save correctly
- Confirmation displayed

**Estimated Runtime:** 45 seconds

---

### 9. Settings and Preferences

**Journey:** Authenticated -> Settings -> Toggle preference -> Save

**Why P1:**
- User customization
- Affects experience quality
- Used occasionally

**Key Assertions:**
- Settings screen loads
- Toggles are interactive
- Changes persist across sessions
- App behavior reflects settings

**Estimated Runtime:** 30 seconds

---

### 10. Push Notification Handling

**Journey:** Receive notification -> Tap notification -> Deep link to content

**Why P1:**
- Engagement driver
- Re-engagement mechanism
- Platform-specific behavior

**Key Assertions:**
- Notification permission requested
- Push displays correctly
- Tap opens correct content
- App state handled properly

**Estimated Runtime:** 45 seconds

---

### 11. Offline Content Access

**Journey:** Download content -> Go offline -> Access downloaded content -> Playback works

**Why P1:**
- Premium feature
- Travel use case
- Network resilience

**Key Assertions:**
- Download initiates
- Progress displayed
- Offline indicator visible
- Playback works offline
- Re-sync on reconnect

**Estimated Runtime:** 90 seconds

---

## P2 Journeys (Nice-to-have)

These journeys run during **release validation** only. Should pass but not blocking for critical releases.

### 12. Social Sharing

**Journey:** View content -> Share button -> Share sheet -> Select destination

**Why P2:**
- Engagement/growth feature
- Low frequency usage
- Platform share sheet handles most logic

**Key Assertions:**
- Share button visible
- Share sheet opens
- Content preview correct
- Platform destinations available

**Estimated Runtime:** 30 seconds

---

### 13. Content Download

**Journey:** Select content -> Initiate download -> Progress tracking -> Download completes

**Why P2:**
- Subset of users use downloads
- Tested partially in P1 offline journey
- Extended validation

**Key Assertions:**
- Download button visible
- Queue management works
- Storage warnings display
- Cancel/resume works

**Estimated Runtime:** 60 seconds

---

### 14. Parental Controls

**Journey:** Settings -> Parental controls -> Set PIN -> Content filtering active

**Why P2:**
- Subset of family accounts
- Compliance requirement
- Low daily usage

**Key Assertions:**
- Parental controls accessible
- PIN setup works
- Content filtering applies
- PIN required to disable

**Estimated Runtime:** 45 seconds

---

### 15. Accessibility Features

**Journey:** Settings -> Accessibility -> Enable feature -> Verify behavior

**Why P2:**
- Important for subset of users
- Compliance consideration
- Platform-level support

**Key Assertions:**
- Accessibility settings present
- VoiceOver/TalkBack compatible
- Font scaling works
- High contrast mode (if applicable)

**Estimated Runtime:** 60 seconds

---

### 16. Deep Linking

**Journey:** External link -> App opens -> Correct content displayed

**Why P2:**
- Marketing/sharing flows
- Platform-specific handling
- Multiple entry points

**Key Assertions:**
- Various deep link formats work
- Fallback to home if invalid
- Auth prompt if needed
- Content loads correctly

**Estimated Runtime:** 45 seconds

---

## Automation Priority Matrix

| # | Journey | Priority | Risk Level | Automated? | Suite | Est. Runtime | Notes |
|---|---------|----------|------------|------------|-------|--------------|-------|
| 1 | App Launch | P0 | Critical | Yes | Smoke | 30s | Foundation for all tests |
| 2 | Authentication | P0 | Critical | Yes | Smoke | 45s | Implemented in 06-01 |
| 3 | Video Playback | P0 | Critical | Yes | Smoke | 60s | Implemented in 06-01 |
| 4 | Payment/Subscription | P0 | Critical | Yes | Smoke | 45s | Implemented in 06-01 |
| 5 | User Registration | P1 | High | Planned | Regression | 60s | Phase 2 automation |
| 6 | Video Search | P1 | High | Planned | Regression | 45s | Phase 2 automation |
| 7 | Content Browsing | P1 | Medium | Planned | Regression | 60s | Phase 2 automation |
| 8 | Profile Management | P1 | Medium | Planned | Regression | 45s | Phase 2 automation |
| 9 | Settings | P1 | Low | Planned | Regression | 30s | Phase 2 automation |
| 10 | Push Notifications | P1 | Medium | Planned | Regression | 45s | Platform-specific |
| 11 | Offline Content | P1 | High | Planned | Regression | 90s | Complex setup |
| 12 | Social Sharing | P2 | Low | Backlog | Release | 30s | Phase 3 automation |
| 13 | Content Download | P2 | Low | Backlog | Release | 60s | Phase 3 automation |
| 14 | Parental Controls | P2 | Medium | Backlog | Release | 45s | Compliance |
| 15 | Accessibility | P2 | Medium | Backlog | Release | 60s | Compliance |
| 16 | Deep Linking | P2 | Low | Backlog | Release | 45s | Multiple variations |

**Summary:**
- **P0 (Smoke):** 4 journeys, ~3 min runtime
- **P1 (Regression):** 7 journeys, ~7 min runtime
- **P2 (Release):** 5 journeys, ~4 min runtime
- **Total:** 16 journeys identified for E2E coverage

---

## Smoke Suite Constraints

From Phase 5 Risk-Based QE decisions:

| Constraint | Value | Rationale |
|------------|-------|-----------|
| Runtime cap | 10 minutes | Fast feedback, runs on every merge |
| Pass rate required | 100% | P0 failures block deployment |
| Journey scope | P0 only | Critical paths only |
| Trigger | Every merge to main | Continuous validation |
| Failure action | Block merge/release | No broken P0 journeys in production |

### Smoke Suite Runtime Budget

| Component | Time |
|-----------|------|
| CI setup (checkout, install) | 2 min |
| App build (iOS/Android) | 4 min |
| Simulator/emulator boot | 1 min |
| P0 test execution | 3 min |
| Artifact upload | 30s |
| **Total** | ~10 min |

**Test execution must stay under 3 minutes** to fit within overall 10-minute cap.

---

## Test Expansion Roadmap

### Phase 1: P0 Smoke Suite (Current)

**Timeline:** Now
**Scope:** 4 P0 journeys
**Execution:** Every merge to main
**Status:** Skeleton flows implemented (06-01)

**Next Steps:**
1. Map testIDs to actual app elements
2. Validate flows run on real app
3. Integrate with CI workflow (06-02 Task 3)
4. Stabilize and tune timeouts

---

### Phase 2: P1 Regression Suite

**Timeline:** After P0 stabilization
**Scope:** 7 P1 journeys
**Execution:** Nightly (triggered or scheduled)

**Implementation Approach:**
1. Prioritize by risk level (Registration, Search, Offline first)
2. Add 1-2 journeys per week
3. Monitor flake rate during rollout
4. Promote stable tests to nightly run

**Success Criteria:**
- <5% flake rate per journey
- Full suite runs in <15 minutes
- Results visible in dashboard

---

### Phase 3: P2 Release Suite

**Timeline:** After P1 coverage complete
**Scope:** 5 P2 journeys
**Execution:** Before release branch cut

**Implementation Approach:**
1. Implement during release week slack time
2. Focus on compliance (parental, accessibility) first
3. Add edge case variations
4. Run as part of release captain checklist

**Success Criteria:**
- Coverage of regulatory requirements
- <5% flake rate
- Results documented in release notes

---

## Maintenance Guidelines

### When to Update This Document

- New major feature launched -> Add journey (P1 or P2)
- Feature deprecated -> Remove or mark deprecated
- P1 journey becomes P0 -> Update priority, add to smoke suite
- Major UX redesign -> Update journey steps
- Quarterly review -> Validate priority assignments

### Journey Health Metrics

| Metric | Target | Action if Missed |
|--------|--------|------------------|
| Pass rate (P0) | 100% | Fix immediately, blocks release |
| Pass rate (P1) | >95% | Fix within sprint |
| Pass rate (P2) | >90% | Fix before release |
| Flake rate | <5% | Investigate, add retries or stabilize |
| Runtime growth | <10%/quarter | Optimize or parallelize |

---

## Related Documents

- [E2E Framework Evaluation](./e2e-framework-evaluation.md) - Maestro vs Detox comparison
- [Unit Test Guide](./unit-test-guide.md) - Unit test strategy and patterns
- [Risk Matrix](../risk-based-qe/risk-matrix.md) - Blast radius assessment

---

*Last Updated: 2026-02-08*
*Owner: QE Team*
