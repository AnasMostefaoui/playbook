# Mobile Team Operating Playbook

## What This Is

A comprehensive operating playbook for a React Native mobile team (6-10 devs, mixed QE). Covers branching strategy, release process, QE workflow, PR review standards, pairing practices, and architecture guidelines — everything needed to go from the current state (unpredictable releases, low confidence, high stress, bug-breeds-bug cycles) to fast, predictable, high-confidence shipping. This is a transplant of a proven model from the web team, adapted for mobile realities (app stores, native modules, OTA).

## Core Value

Ship small, ship often, ship with confidence — every change that's ready should be releasable without breaking anything else.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Branching strategy that eliminates long-lived RC branches and parallel release queues
- [ ] Release process with predictable cadence and clear ownership
- [ ] Stallion OTA integration plan for shipping JS changes without store releases
- [ ] Feature flag strategy (replacing primitive Firebase Remote Config usage)
- [ ] QE workflow that doesn't restart full regression on every bug fix
- [ ] PR review process that catches quality issues before merge
- [ ] Pairing guidelines (with EM and within team) to build quality at the source
- [ ] Architecture principles for separation of concerns and reduced coupling
- [ ] Developer guidelines so day-to-day work is clear (no standup detective work)
- [ ] Release confidence metrics — how to know a release is actually ready

## Context

**Current state (the pain):**
- Long-lived RC branches (rc-9.5.0, rc-9.6.0, rc-9.7.0) running in parallel for weeks
- RC branches sometimes fork from previous RC, sometimes from main — inconsistent
- Frequent merge conflicts from rebasing long-lived branches
- Developers pre-assign tickets to future RCs even when fixes are ready now
- QE takes 1 full week for regression, restarts from scratch on any bug fix
- 4 releases currently queued up — biweekly target is not being met
- Bug-breeds-bug cycle: 9.6.0 started with 20 bugs, fixing those produced 15 more, then 3 more — net negative ROI
- Even after weeks of testing, confidence in releases is low — bugs still found in prod
- Standups require mental gymnastics to track what's in which release

**Root causes:**
- Tightly coupled codebase — one change breaks multiple features
- No quality gate at PR level — bugs enter the codebase too easily
- QE process is theater, not quality assurance (long cycles don't catch everything)
- No feature flags to decouple deployment from release
- No OTA capability — every change requires store release

**Proof this works:**
- Same company, web team (EM was tech lead there) achieved: release anytime, no feature impact, low bug probability, fast and predictable releases, low conflict rate. The playbook is proven — it needs to be adapted for mobile.

**Tech environment:**
- React Native mobile app
- Firebase Remote Config (current primitive feature flag system)
- Some E2E test automation exists (not comprehensive)
- Planning to add Stallion for OTA updates
- Mixed QE team (some embedded, some shared across teams)

## Constraints

- **Platform**: React Native — must account for native module changes that can't be OTA'd
- **App Stores**: iOS/Android review process means native changes take longer to ship
- **QE Team**: Mixed model (embedded + shared) — can't fully control QE process overnight
- **Existing codebase**: Tightly coupled — architecture improvements will be incremental, not a rewrite
- **Team size**: 6-10 developers — process must be lightweight enough to not slow a medium team
- **Feature flags**: Currently only Firebase Remote Config — need to decide whether to extend or replace

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Kill long-lived RC branches | Parallel RCs cause conflicts, confusion, and queue buildup | — Pending |
| Adopt trunk-based development | Proven on web team, eliminates branch chaos | — Pending |
| Add Stallion for OTA | Decouple JS changes from store releases | — Pending |
| Remodel PR review process | Catch bugs before merge, not after in QE | — Pending |
| Enforce pairing practices | Build quality at the source, spread knowledge | — Pending |
| Risk-based QE (not full regression restart) | Unblock QE bottleneck, ship faster | — Pending |

---
*Last updated: 2026-02-05 after initialization*
