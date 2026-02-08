# Smoke Test Suite

> A smoke test is a quick sanity check that verifies the most critical paths work before deeper testing begins.

## What is Smoke Testing

Smoke testing (also called "build verification testing") answers one question: **"Is this build stable enough to test?"**

### Purpose

- **Baseline quality check**: Confirm the app launches and core features work
- **Fast feedback**: Catch catastrophic failures early (before QE spends hours testing a broken build)
- **Release gate**: No release ships with failing smoke tests

### What Smoke Testing is NOT

- Not comprehensive: Covers happy path only, not edge cases
- Not exploratory: Scripted, automated, repeatable
- Not a replacement for full testing: Just the first gate

## Critical Path Identification Criteria

A **critical path** is a user journey that would cause significant damage if broken in production.

### Criteria for Critical Paths

1. **Embarrassment factor**: Would this broken feature make headlines or viral social posts?
2. **Revenue impact**: Does this journey involve payments, subscriptions, or ad views?
3. **Core value proposition**: Is this the primary reason users download the app?
4. **Data sensitivity**: Could a failure cause data loss or corruption?
5. **User blocking**: Would users be completely unable to use the app?

### Questions to Identify Critical Paths

| Question | If Yes... |
|----------|-----------|
| Can users access the app without this? | If no, it's P0 critical |
| Does this involve money changing hands? | Likely P0 critical |
| Is this the #1 feature users open the app for? | P0 critical |
| Would a failure affect >50% of users? | P0 critical |
| Is this a common daily action? | Likely P1 critical |
| Would a failure cause data loss? | P0 critical |

## Recommended Critical Paths

Adjust these recommendations based on your specific app. This table provides a starting template.

### P0 - Must Work (Release Blockers)

| Priority | Journey | Why Critical | Pass Criteria |
|----------|---------|--------------|---------------|
| P0 | App launch | Users cannot do anything if app crashes on launch | App renders home screen within 3 seconds |
| P0 | Authentication | Users cannot access personalized content without sign-in | Login completes, user session active, token stored |
| P0 | Primary feature (video playback) | Core value proposition - why users download the app | Video loads, plays, and audio works |
| P0 | Payment/subscription | Revenue impact - broken payments = lost revenue | Purchase flow completes, entitlement granted |

### P1 - Should Work (High Priority)

| Priority | Journey | Why Critical | Pass Criteria |
|----------|---------|--------------|---------------|
| P1 | User profile access | Common user action, settings and preferences | Profile loads with correct user data |
| P1 | Core navigation | Users must be able to move through the app | Tab navigation works, screens load |
| P1 | Data sync | User data integrity across sessions | Offline changes sync when online |
| P1 | Search | Primary discovery mechanism | Search returns relevant results |
| P1 | Notifications | User engagement and retention | Push notifications delivered and actionable |

### P2 - Nice to Work (Monitor but Don't Block)

| Priority | Journey | Why Critical | Pass Criteria |
|----------|---------|--------------|---------------|
| P2 | Social features | Sharing, comments, likes | Actions complete without error |
| P2 | Settings changes | Preferences, accessibility | Changes persist across sessions |
| P2 | Offline mode | Graceful degradation | App doesn't crash, shows offline state |

## Smoke Suite Characteristics

### Non-Negotiable Requirements

| Characteristic | Requirement | Rationale |
|----------------|-------------|-----------|
| **Runtime** | < 10 minutes | Fast feedback enables quick iteration; developers won't wait longer |
| **Pass rate** | 100% for release | Any smoke failure indicates fundamental breakage |
| **Automation** | Fully automated | No manual steps; must run on every build |
| **Reliability** | < 1% flake rate | Flaky smoke tests erode trust and get ignored |

### Scope Boundaries

| Include | Exclude |
|---------|---------|
| Happy path for critical journeys | Edge cases (save for full E2E) |
| One iOS + one Android device | Full device matrix (save for nightly) |
| Production-like data | Synthetic/edge case data |
| Current release features | Feature-flagged unreleased features |

### Execution Triggers

| Trigger | Response |
|---------|----------|
| Every PR merge to main | Smoke runs automatically |
| Release branch cut | Smoke must pass before proceeding |
| Cherry-pick to release | Smoke runs on release branch |
| Nightly build | Smoke + full E2E suite |

## When Smoke Fails

Smoke failures are **release blockers**. Follow this escalation path:

### Immediate Response (0-30 minutes)

1. **Block**: Prevent merge/release until resolved
2. **Alert**: Notify the team via Slack/Teams
3. **Identify**: Which test failed? Which commit introduced the failure?

### Investigation (30 min - 2 hours)

1. **Reproduce**: Confirm the failure is real (not flaky)
2. **Root cause**: Why did this break? Code change? Environment? Dependency?
3. **Assess impact**: Is this a true regression or test issue?

### Resolution (2-4 hours max)

| Option | When to Use |
|--------|-------------|
| **Fix forward** | Root cause is clear, fix is small |
| **Revert** | Root cause is unclear or fix is complex |
| **Skip test** | Test is flaky AND feature works (requires approval) |

### Escalation (4+ hours unresolved)

1. **Notify release captain** (from Phase 4 release playbook)
2. **Page on-call if outside business hours**
3. **Document in incident tracker**

### Never Do

- Ship with failing smoke tests (no exceptions)
- Disable smoke tests to "unblock" release
- Mark failing tests as "known failures" without a fix timeline

## Smoke Suite Maintenance

### Runtime Management

The 10-minute cap is non-negotiable. When the suite grows:

| Symptom | Action |
|---------|--------|
| Suite exceeds 10 minutes | Remove slowest tests, move to nightly E2E |
| Single test > 2 minutes | Optimize or move to nightly |
| Too many tests (> 30) | Consolidate or prune |

### Quarterly Review Process

Every quarter, review the smoke suite:

1. **Audit runtime**: Is each test still fast enough?
2. **Validate critical paths**: Are these still the most critical journeys?
3. **Prune obsolete tests**: Remove tests for deprecated features
4. **Add new critical paths**: New features may need smoke coverage

### Where Non-Smoke Tests Go

Tests removed from smoke suite don't disappear:

| New Home | What Goes There |
|----------|-----------------|
| Nightly E2E suite | Journey tests that are slower but valuable |
| Integration tests | Tests that don't need real devices |
| Exploratory testing | Edge cases QE should manually verify |

## Anti-Pattern: Smoke Suite Bloat

**Warning**: Smoke suites naturally grow over time. Teams add "just one more test" until the suite takes 45 minutes and everyone ignores it.

### Signs of Bloat

- Suite runtime increasing month-over-month
- Developers stop waiting for smoke results
- "Smoke passed" becomes meaningless
- Flaky failures increase (more tests = more flakes)

### Prevention

| Practice | Why It Works |
|----------|--------------|
| Hard 10-minute cap | Forces prioritization |
| Owner for each test | Someone accountable for runtime |
| Quarterly pruning | Regular maintenance prevents debt |
| Separate "extended smoke" | Overflow goes somewhere, not smoke |

### Recovery

If your smoke suite is already bloated:

1. Measure current runtime
2. Identify the 10 most critical journeys (P0 only)
3. Create new "core smoke" with just those
4. Move everything else to "extended smoke" or nightly
5. Enforce 10-minute cap on core smoke going forward

## Smoke Suite Implementation

### Tool Selection

For React Native apps, consider:

| Tool | Strength | Smoke Suitability |
|------|----------|-------------------|
| Maestro | Fast, simple syntax, low flakiness | Excellent |
| Detox | Deep RN integration | Good |
| Appium (via Sauce Labs) | Cross-platform, real devices | Good for critical paths |

### Test Structure Example

```yaml
# maestro/smoke/P0-app-launch.yaml
appId: com.example.app
---
- launchApp
- assertVisible: "Home"
- assertVisible: "Navigation Bar"
```

```yaml
# maestro/smoke/P0-video-playback.yaml
appId: com.example.app
---
- launchApp
- tapOn: "Featured Video"
- assertVisible: "Video Player"
- assertVisible: "Play Button"
- tapOn: "Play Button"
- assertVisible: "Pause Button"  # Confirms video is playing
```

### Naming Convention

```
smoke/
  P0-app-launch.yaml
  P0-authentication.yaml
  P0-video-playback.yaml
  P0-payment-flow.yaml
  P1-profile-access.yaml
  P1-navigation.yaml
  P1-search.yaml
```

## References

- **Phase 4 release playbook**: Release captain escalation paths
- **Phase 2 CI pipeline**: Where smoke tests run in the workflow
- **Phase 6 test automation**: Full E2E suite that complements smoke

## Summary

| Aspect | Requirement |
|--------|-------------|
| Purpose | Baseline quality gate for every build |
| Runtime | < 10 minutes (non-negotiable) |
| Pass rate | 100% required for release |
| Scope | P0 + P1 critical paths, happy path only |
| Automation | Fully automated, no manual steps |
| Maintenance | Quarterly review, hard runtime cap |
