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

| # | Journey | Priority | Risk Level | Framework | Owner | Suite | Est. Runtime | Notes |
|---|---------|----------|------------|-----------|-------|-------|--------------|-------|
| 1 | App Launch | P0 | Critical | Maestro | Devs | Smoke | 30s | New in Maestro |
| 2 | Authentication | P0 | Critical | Maestro | Devs | Smoke | 45s | New in Maestro |
| 3 | Video Playback | P0 | Critical | Maestro | Devs | Smoke | 60s | New in Maestro |
| 4 | Payment/Subscription | P0 | Critical | Maestro | Devs | Smoke | 45s | New in Maestro |
| 5 | User Registration | P1 | High | Maestro | Devs | Regression | 60s | New in Maestro |
| 6 | Video Search | P1 | High | WDIO (legacy) | QA | Regression | 45s | Existing coverage |
| 7 | Content Browsing | P1 | Medium | WDIO (legacy) | QA | Regression | 60s | Existing coverage |
| 8 | Profile Management | P1 | Medium | WDIO (legacy) | QA | Regression | 45s | Existing 80 features |
| 9 | Settings | P1 | Low | WDIO (legacy) | QA | Regression | 30s | Existing coverage |
| 10 | Push Notifications | P1 | Medium | WDIO (legacy) | QA | Regression | 45s | Existing 8 features |
| 11 | Offline Content | P1 | High | Maestro | Devs | Regression | 90s | New in Maestro |
| 12 | Social Sharing | P2 | Low | Backlog | - | Release | 30s | Future |
| 13 | Content Download | P2 | Low | Backlog | - | Release | 60s | Future |
| 14 | Parental Controls | P2 | Medium | Backlog | - | Release | 45s | Compliance |
| 15 | Accessibility | P2 | Medium | Backlog | - | Release | 60s | Compliance |
| 16 | Deep Linking | P2 | Low | Backlog | - | Release | 45s | Multiple variations |

**Summary:**
- **P0 (Smoke):** 4 journeys, ~3 min runtime — **Maestro (developers)**
- **P1 (Regression):** 7 journeys, ~7 min runtime — Mixed (Maestro new, WDIO legacy)
- **P2 (Release):** 5 journeys, ~4 min runtime — Backlog
- **Total:** 16 journeys identified for E2E coverage

## Existing Coverage Assessment

### Current WDIO Coverage (`/__tests__/ui/`)

The existing WebDriverIO setup has **147 feature files** but **119 are marked `@wip`**. Only **4 stable `@smoke` tests** exist.

| Module | Features | WIP | Stable | Notes |
|--------|----------|-----|--------|-------|
| Profile | 80 | ~75 | ~5 | Auth, settings, privacy |
| Topics | 29 | ~25 | ~4 | Search, filtering |
| News | 16 | ~12 | ~4 | Feed, stories |
| Watch | 10 | ~7 | ~3 | Video playback |
| Onboarding | 4 | ~2 | ~2 | Setup flows |
| Notifications | 8 | ~6 | ~2 | Push handling |

**Implication:** Existing WDIO tests provide partial coverage but high WIP rate indicates instability. Use for legacy regression while building Maestro coverage.

### Current CodeceptJS Coverage (`/tests/`)

The CodeceptJS setup has **6 stable feature files**:
- `home.feature` - Home feed
- `watch.feature` - Video playback
- `search.feature` - Search
- `sections.feature` - Categories
- `settings.feature` - Preferences
- `arabic_device_lang.feature` - Language testing

**Recommendation:** Deprecate CodeceptJS. Coverage overlaps with WDIO and Maestro will replace both.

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

### Strategy: Shift-Left with Maestro

**Key Decision:** Developers own E2E tests. Maestro enables this by removing framework friction.

See [E2E Framework Strategy](./e2e-framework-evaluation.md) for full rationale.

### Phase 1: Maestro P0 Smoke Suite (Now)

**Timeline:** Week 1-2
**Scope:** 4 P0 journeys in Maestro
**Owner:** Developers
**Execution:** Every PR and merge to main

**What Developers Write:**
```yaml
# .maestro/flows/smoke/login.yaml
appId: com.aljazeera.mobile
---
- launchApp
- tapOn: "Sign In"
- inputText:
    id: "email-input"
    text: "test@example.com"
- inputText:
    id: "password-input"
    text: "password123"
- tapOn: "Login"
- assertVisible: "Home"
```

**Next Steps:**
1. Install Maestro: `brew install maestro`
2. Run `maestro studio` to discover element IDs
3. Write 4 P0 flows in `.maestro/flows/smoke/`
4. Add to CI workflow
5. Validate <3 min execution time

---

### Phase 2: Maestro P1 + Legacy WDIO (Month 2-3)

**Timeline:** After P0 stabilized
**New Scope:** Registration, Offline in Maestro (developers)
**Legacy Scope:** Search, Browsing, Profile, Settings, Notifications in WDIO (QA maintains)
**Execution:** Nightly

**Implementation Approach:**
1. Developers add Maestro tests for new features
2. QA stabilizes existing WDIO `@wip` tests (or marks for deprecation)
3. Gradually migrate stable WDIO tests to Maestro
4. Track coverage overlap

**Success Criteria:**
- Developers adding tests with feature PRs (80% target)
- <5% flake rate for Maestro tests
- WDIO flake rate documented and improving

---

### Phase 3: Full Maestro + WDIO Sunset (Month 4-6)

**Timeline:** After 50% coverage in Maestro
**Scope:** All 16 journeys in Maestro
**Decision Point:** Sunset WDIO or keep for edge cases

**Implementation Approach:**
1. Migrate remaining stable WDIO tests to Maestro
2. Evaluate WDIO value (complex scenarios only?)
3. Deprecate CodeceptJS completely
4. Consolidate to single E2E framework

**Success Criteria:**
- Single E2E framework (Maestro)
- Developer test adoption >80%
- Total E2E execution <15 min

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

## Framework Transition Summary

| What | From | To | When |
|------|------|-----|------|
| P0 Smoke | None stable | Maestro | Now |
| P1 New Features | - | Maestro | Ongoing |
| P1 Legacy | WDIO (119 WIP) | Maintain → Migrate | Q2 |
| CodeceptJS | 6 features | **Deprecated** | Immediate |
| Sauce Labs | WDIO/CodeceptJS | Maestro Cloud | Q3 |

---

*Last Updated: 2026-02-08*
*Owner: Developers (E2E), QE (Legacy/Exploratory)*
