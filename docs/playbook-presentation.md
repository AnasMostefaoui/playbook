# Mobile Team Operating Playbook
## Team Presentation Outline

**Duration:** 45-60 minutes
**Audience:** Full mobile team (developers + QE)
**Goal:** Introduce the new playbook and get buy-in for adoption

---

## Slide 1: Title

**Mobile Team Operating Playbook**
*Ship small, ship often, ship with confidence*

> **Speaker Notes:**
> Welcome everyone. Today I'm introducing our new operating playbook - a comprehensive guide for how we'll work together to ship faster and with more confidence. This isn't about adding process - it's about removing the chaos that's been slowing us down.

---

## Slide 2: The Problem We're Solving

**Current State:**
- 4 releases currently queued (biweekly target not met)
- RC branches living for weeks (rc-9.5.0, rc-9.6.0, rc-9.7.0)
- Bug-breeds-bug cycle: 20 bugs → fix → 15 new bugs → fix → 3 more
- QE restarts full regression on every bug fix
- Low confidence even after weeks of testing

> **Speaker Notes:**
> Let's be honest about where we are. We have 4 releases queued up when we should be shipping biweekly. Our RC branches live for weeks, causing merge conflicts and confusion. When we fix bugs, we create new bugs. QE spends a full week on regression, then has to restart when we fix something. And even after all that, we still find bugs in production. This isn't sustainable.

---

## Slide 3: The Root Causes

| Symptom | Root Cause |
|---------|------------|
| Long RC branches | No feature flags to merge WIP safely |
| Bug cascades | Tightly coupled code, no blast radius thinking |
| QE bottleneck | Testing everything instead of what changed |
| Slow hotfixes | No OTA capability for JS changes |
| Merge conflicts | Parallel branches diverging from each other |

> **Speaker Notes:**
> These problems aren't random - they have specific causes. We can't merge incomplete work because we don't have feature flags. Fixing one bug breaks another because our code is tightly coupled. QE is overwhelmed because they test everything instead of focusing on what changed. And every change, no matter how small, requires a full store release. The good news: all of these are solvable.

---

## Slide 4: The Solution - 9 Pillars

```
1. Feature Flags      → Merge WIP safely
2. CI Pipeline        → Catch issues before review
3. Developer Workflow → Quality at the source
4. Trunk-Based Dev    → One source of truth
5. Risk-Based QE      → Test what changed
6. Test Automation    → Automate the boring stuff
7. OTA Integration    → Ship JS in hours
8. Architecture       → Reduce blast radius
9. Documentation      → No tribal knowledge
```

> **Speaker Notes:**
> We've built a comprehensive playbook covering 9 areas. Feature flags let us merge incomplete work. A proper CI pipeline catches issues automatically. Our new developer workflow builds quality in from the start. Trunk-based development eliminates branch chaos. Risk-based QE means testing what changed, not everything. Test automation handles the repetitive stuff. OTA lets us ship JavaScript changes in hours instead of weeks. Architecture guidelines reduce how much breaks when we change something. And documentation ensures we're not dependent on tribal knowledge.

---

## Slide 5: What Changes For Developers

### Before → After

| Before | After |
|--------|-------|
| Large PRs (1000+ lines) | Small PRs (< 400 lines) |
| Any commit message | Conventional commits: `feat(scope): description` |
| Branch lives for weeks | Branch lives < 48 hours |
| Manual testing "works for me" | Defined verification steps |
| Wait for QE to find bugs | Write tests as you code |

> **Speaker Notes:**
> For developers, here's what changes day-to-day. Smaller PRs - under 400 lines. Conventional commit messages so we can auto-generate changelogs. Branches that live hours or days, not weeks. Every PR has a Definition of Done checklist. And we write tests as we build, not after.

---

## Slide 6: What Changes For QE

### Before → After

| Before | After |
|--------|-------|
| Full regression on every change | Risk-based testing (blast radius) |
| Week-long test cycles | Continuous testing on main |
| Batch RC testing | Test each merge as it lands |
| Release week = crunch time | Release week = sign-off (< 8 hours) |
| Hope it works | Defined releasable criteria |

> **Speaker Notes:**
> For QE, the changes are significant. Instead of full regression every time, we assess blast radius and test accordingly. Instead of batch testing an RC branch for a week, we test continuously as changes land on main. Release week becomes about sign-off, not crunch. We have clear criteria for what "releasable" means - 99.95% crash-free, zero P0/P1 bugs, smoke tests passing.

---

## Slide 7: The New Release Flow

```
┌─────────────────────────────────────────────────────────┐
│                    MAIN BRANCH                          │
│  ───●───●───●───●───●───●───●───●───●───●───●───●───   │
│      │       │               │                          │
│      │    feature        feature                        │
│      │    (1 day)        (2 days)                       │
│      │                                                  │
│      └──── Release Branch (2-3 days max) ────┐         │
│              Monday cut → Wednesday submit    │         │
│                                              ▼         │
│                                         App Stores     │
└─────────────────────────────────────────────────────────┘
```

> **Speaker Notes:**
> Here's how releases work now. Main is always releasable. Feature branches are short-lived - same day or next day. Every two weeks on Monday, we cut a release branch. By Wednesday, we submit to stores. The release branch lives 2-3 days max, then it's deleted. No more parallel RC branches living for weeks.

---

## Slide 8: Hotfix Fast Paths

### JS-Only Changes (OTA): 2-4 hours

```
Bug found → Hotfix branch → Fix → 1 reviewer → Merge → OTA deploy
                                                         │
                                              5% canary (1 hr)
                                                         │
                                                       100%
```

### Native Changes: 24-48 hours

```
Bug found → Hotfix branch → Fix → 1 reviewer → Cherry-pick → Expedited review
```

> **Speaker Notes:**
> When we find a production bug, we have two fast paths. For JavaScript-only changes, we can ship via OTA in 2-4 hours. One reviewer is enough for hotfixes. For native code changes, we still need store review, but we use expedited submission - 24-48 hours for iOS, 4-12 hours for Android.

---

## Slide 9: Risk-Based Testing

| Risk Level | What Triggers It | QE Time |
|------------|------------------|---------|
| **Low** | 1-5 files, 1 module | 15 min |
| **Medium** | 6-20 files, 2-3 modules | 1-2 hours |
| **High** | 20+ files, 4+ modules | 5-8 hours |

**Auto-High:** Auth, payments, core components, schema changes

> **Speaker Notes:**
> Risk-based testing means we scale our testing effort to match the change. A small bug fix in one file? 15 minutes of smoke testing. A medium change touching a few modules? An hour or two. A large change affecting multiple features? Full test suite. And some things - auth, payments, core components - are always high risk, always get full testing.

---

## Slide 10: Feature Flags

```typescript
// Wrap incomplete work in a flag
const showNewPlayer = useFeatureFlag('release.video_new_player');

if (showNewPlayer) {
  return <NewVideoPlayer />;
}
return <LegacyPlayer />;
```

**Why this matters:**
- Merge to main while feature is incomplete
- Ship without releasing (flag is off)
- Gradual rollout (5% → 25% → 50% → 100%)
- Instant rollback (turn flag off)

> **Speaker Notes:**
> Feature flags are the foundation of everything. They let us merge incomplete work to main without shipping it to users. The flag is off in production until we're ready. Then we can roll out gradually - 5% of users, then 25%, then 50%, then 100%. If something goes wrong, we turn the flag off instantly. No store release needed.

---

## Slide 11: The Standup Format Change

### Old Format (❌)
```
"Yesterday I worked on..."
"Today I'm going to..."
"No blockers"
(repeat x 8 people = 20+ minutes)
```

### New Format (✓)
```
1. Trunk Health Check (2 min)
   - CI green/red?
   - Blocked PRs?
   - PRs > 2 days old?

2. Walk the Board (5 min)
   - Done → Review → In Progress → Ready
   - Only discuss if blocked

3. Release Captain Update (2 min, if active)

Total: 10 minutes max
```

> **Speaker Notes:**
> Standups change too. No more going around the room with "yesterday I, today I." We start with trunk health - is CI green? Any blocked PRs? Then we walk the board right to left - what's closest to done? We only discuss items that are blocked. If there's an active release, the captain gives a 2-minute update. Total time: 10 minutes.

---

## Slide 12: Key Documents

| When You Need | Go Here |
|---------------|---------|
| First day setup | `docs/runbooks/onboarding-guide.md` |
| Release procedures | `docs/runbooks/release-runbook.md` |
| PR guidelines | `playbook/developer-workflow/small-pr-guidelines.md` |
| Feature flags | `playbook/feature-flags/index.md` |
| Test strategy | `docs/architecture/qe-test-strategy.md` |
| Definition of Done | `playbook/developer-workflow/definition-of-done.md` |

> **Speaker Notes:**
> Everything is documented. New to the team? Start with the onboarding guide. Release captain? Follow the release runbook step by step. Not sure if your PR is ready? Check the Definition of Done. These aren't reference docs you read once - they're operational runbooks you use every day.

---

## Slide 13: Rollout Plan

| Week | Focus |
|------|-------|
| **Week 1** | This presentation + Q&A |
| **Week 2** | Role-specific deep dives (devs, QE, captains) |
| **Week 3** | Try new standup format |
| **Week 4** | First release with new process |
| **Ongoing** | Iterate and improve |

> **Speaker Notes:**
> We're not switching everything overnight. This week is the introduction. Next week we do deep dives - developers learn the PR workflow, QE learns risk-based testing, release captains learn the runbook. Week 3 we try the new standup format. Week 4 we run our first release with the new process. Then we iterate based on what we learn.

---

## Slide 14: Quality = Speed (Not Bureaucracy)

**This is NOT about slowing down. It's about going faster without breaking things.**

| Old Way (Slow) | New Way (Fast) |
|----------------|----------------|
| 1000-line PR | Five 200-line PRs |
| 3-day review cycle | Same-day reviews |
| Bugs found by QE (week 2) | Bugs caught by tests (minute 2) |
| Full regression restart | Test what changed |
| Wait for store release | OTA in hours |

**The math:**
```
Rush a big PR:     3 days review + QE finds bugs + rework = 2 weeks
Small PRs + tests: Same-day reviews + tests catch bugs   = 3 days
```

> **Speaker Notes:**
> I want to be crystal clear: this is not about adding bureaucracy or slowing down. The old way IS slow — big PRs take days to review, bugs get found late, QE restarts testing, releases slip. The new way is actually faster — small PRs get reviewed same-day, tests catch bugs immediately, QE focuses on what changed. Quality isn't a gate that slows you down. It's the infrastructure that lets you go fast.

---

## Slide 15: What We're NOT Doing

- ❌ Rewriting the codebase
- ❌ Adding bureaucracy for its own sake
- ❌ Expecting perfection from day one
- ❌ Ignoring what's already working
- ❌ Creating gates that block people
- ❌ Measuring busywork (PRs reviewed, tests written)

**What we ARE doing:**
- ✅ Removing friction (merge conflicts, long reviews, QE restarts)
- ✅ Catching problems earlier (cheaper to fix)
- ✅ Shipping more often (smaller batches = less risk)

> **Speaker Notes:**
> Let me be clear about what this isn't. We're not rewriting the app. We're not adding process for the sake of process. We're not expecting everyone to be perfect immediately. And we're not throwing out what already works. This is evolution, not revolution.

---

## Slide 15: Questions?

**Resources:**
- Quick reference card: `docs/mobile-team-quick-reference.md`
- Full playbook: `playbook/` directory
- Runbooks: `docs/runbooks/`

**Feedback:**
- Slack: #mobile-team
- Retro: End of Week 4

> **Speaker Notes:**
> Questions? [Take questions]. The quick reference card has everything on one page - print it, keep it at your desk. The full playbook is in the repo if you want to dive deep. And please give feedback - in Slack, in our retro at the end of week 4. This playbook is a living document.

---

## Appendix: Session Breakouts

### Session A: Developer Workflow (45 min)
**Audience:** All developers
**Content:**
- PR template walkthrough
- Conventional commits practice
- Feature flag examples
- Definition of Done checklist

### Session B: QE Workflow (45 min)
**Audience:** QE team
**Content:**
- Risk-based testing methodology
- Blast radius assessment
- Test levels and ownership
- Release week procedures

### Session C: Release Captain Training (60 min)
**Audience:** Release captains
**Content:**
- Release runbook walkthrough
- Fastlane commands
- Hotfix procedures
- Rollback scenarios

---

*Presentation created: 2026-02-08*
*Mobile Team Operating Playbook v1*
