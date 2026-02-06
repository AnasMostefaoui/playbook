# Domain Pitfalls

**Domain:** React Native mobile team release process transformation
**Researched:** 2026-02-05
**Overall Confidence:** MEDIUM (based on training data and established industry patterns; no live source verification available)

---

## How to Read This Document

Pitfalls are organized by severity (Critical > Moderate > Minor) and tagged by category:

- **[PROCESS]** -- Release process and branching pitfalls
- **[TECHNICAL]** -- OTA, feature flags, CI/CD pitfalls
- **[QE]** -- Quality engineering and testing pitfalls
- **[PEOPLE]** -- Team change management and adoption pitfalls
- **[MOBILE-SPECIFIC]** -- Pitfalls unique to mobile (not applicable to web)

Each pitfall includes a phase mapping suggesting when in the transformation to address it.

---

## Critical Pitfalls

Mistakes that cause rollbacks to the old process, production incidents, or team morale collapse.

---

### Pitfall C1: Big Bang Process Switch [PROCESS] [PEOPLE]

**What goes wrong:** The team attempts to switch from long-lived RC branches to trunk-based development on a specific date. All developers are expected to adopt short-lived branches, feature flags, and new merge practices simultaneously. Within days, the trunk is broken, feature flags are half-implemented, and developers revert to the old way "just for this release." The transformation stalls permanently.

**Why it happens:** The EM has seen this work on web and assumes the same pace of adoption. But the team has never worked this way. Muscle memory is powerful -- developers will default to what they know under pressure.

**Warning signs:**
- Conversations about "the cutover date" without a gradual plan
- No parallel running period where both approaches coexist
- The first real deadline after the switch triggers "just this once" exceptions
- Senior developers bypassing the new process because they "know a faster way"

**Consequences:**
- Team loses trust in the new process before experiencing its benefits
- "We tried trunk-based, it doesn't work for mobile" becomes team lore
- EM credibility takes a hit, making future changes harder

**Prevention:**
1. Run the new process in parallel for 1-2 releases before killing the old one
2. Start with ONE team (2-3 devs) piloting trunk-based on non-critical features
3. Define explicit "escape hatches" -- when is it OK to deviate, who approves
4. Celebrate early wins publicly (first feature shipped via trunk, first OTA update)
5. Accept that the transition takes 2-3 release cycles, not a single sprint

**Detection:** Track what percentage of work actually follows the new process each sprint. If it drops below 60% in weeks 2-3, intervention is needed.

**Phase mapping:** This pitfall must be addressed in the FIRST phase. The rollout strategy itself -- not just the target process -- needs to be planned.

**Confidence:** HIGH -- This is the most consistently reported failure mode in process transformations across all software teams.

---

### Pitfall C2: OTA Without Rollback Plan [TECHNICAL] [MOBILE-SPECIFIC]

**What goes wrong:** The team ships an OTA update that causes a crash loop, ANR (Application Not Responding), or data corruption. Unlike the web, users cannot simply refresh -- the broken JS bundle persists. Without a tested rollback mechanism, the only fix is another OTA push, which takes time to propagate while users are stuck on broken code.

**Why it happens:** OTA feels like "just a web deploy" to teams coming from web backgrounds. But mobile OTA has different failure modes: the app must be able to boot to even receive the rollback, bundle integrity can fail silently, and users on different app versions may receive incompatible bundles.

**Warning signs:**
- No documented rollback procedure before the first OTA push
- No staging/canary OTA rollout (100% pushed to all users immediately)
- No crash rate monitoring tied to OTA bundle version
- Team cannot answer: "What happens if the OTA update crashes on launch?"

**Consequences:**
- Users stuck on broken app for hours (or until they reinstall)
- App store ratings tank (1-star reviews are permanent)
- Team loses trust in OTA and reverts to store-only releases, losing a key benefit

**Prevention:**
1. Before shipping ANY OTA update, test the rollback flow end-to-end
2. Implement staged rollout: 1% -> 10% -> 50% -> 100% with crash rate gates
3. Ensure the app has a "fallback bundle" -- if the OTA bundle crashes N times, revert to the store-shipped bundle automatically
4. Monitor crash-free rate BY BUNDLE VERSION, not just app version
5. Define a hard rule: "No OTA push without a known-good bundle to roll back to"

**Detection:** Run a deliberate "fire drill" -- push a bundle that intentionally fails a health check (not a real crash) and verify rollback works. Do this before the first real OTA push.

**Phase mapping:** Must be addressed in the OTA integration phase, BEFORE first production OTA. This is not a "we'll add it later" item.

**Confidence:** HIGH -- CodePush incidents at scale are well-documented; Stallion as a newer tool likely has the same fundamental constraints.

---

### Pitfall C3: Feature Flags Without Lifecycle Management [TECHNICAL]

**What goes wrong:** The team adds feature flags enthusiastically. Six months later, there are 80+ flags in the codebase. Nobody knows which are still active, which were fully rolled out, which are zombies. Code paths multiply exponentially. A developer removes a flag they think is dead and breaks production because it was still controlling behavior for 5% of users.

**Why it happens:** Creating a flag is easy. Removing a flag requires coordination: verify rollout is 100%, remove code paths, clean up tests, deploy. Nobody schedules this work. The "replace Firebase Remote Config" initiative becomes "add a better flag system" without addressing the cleanup problem.

**Warning signs:**
- No flag naming convention or expiration dates
- No dashboard showing flag state across environments
- Flags used for permanent configuration (not temporary rollout)
- Nobody can list all active flags from memory
- Code with 3+ levels of nested flag checks

**Consequences:**
- Testing matrix becomes impossible (2^N flag combinations)
- Debugging production issues requires knowing which flags are on for which users
- "Flag debt" becomes as bad as tech debt -- but harder to see
- Performance degrades from evaluating dozens of flags on every render

**Prevention:**
1. Every flag gets a creation date, owner, and EXPIRATION DATE at creation time
2. Flags older than 90 days without activity trigger automated alerts
3. "Flag cleanup" is a recurring backlog item -- treat it like debt payments
4. Limit total active flags (e.g., max 15-20 at any time for a team of 6-10)
5. Distinguish between "release flags" (temporary, for rollout) and "ops flags" (permanent, for kill switches). Different lifecycles for each
6. CI check that flags referenced in code actually exist in the flag system

**Detection:** Monthly flag audit. If total flags > 2x team size, you have a problem.

**Phase mapping:** Must be designed into the feature flag strategy from the start, not retrofitted. Address in the feature flags phase.

**Confidence:** HIGH -- This is the #1 reported issue with feature flag adoption across the industry.

---

### Pitfall C4: Trunk-Based Without CI That Catches Breakage [PROCESS] [TECHNICAL]

**What goes wrong:** The team adopts trunk-based development but their CI pipeline takes 45 minutes, is flaky, or doesn't cover critical paths. Developers merge to trunk with passing-but-insufficient checks. The trunk breaks. Now 8 developers are blocked. Someone creates a "temporary" branch to work around it. The team is back to branching.

**Why it happens:** Long-lived branches HIDE integration problems by deferring them. When you merge to trunk constantly, integration problems surface constantly -- which is the POINT -- but only if you can detect and fix them fast. Without fast, reliable CI, trunk-based becomes "merge and pray."

**Warning signs:**
- CI pipeline > 15 minutes for the fast feedback loop
- Flaky tests that pass on retry (these DESTROY trunk-based)
- No distinction between "fast checks" (PR gate) and "full suite" (post-merge)
- Developers routinely merging with red/yellow CI because "it's just a flaky test"

**Consequences:**
- Trunk breaks frequently, team loses trust in the process
- "Merge windows" emerge (only merge when someone is watching CI)
- Developers batch changes to avoid the slow CI, defeating the purpose of small merges

**Prevention:**
1. Establish a two-tier CI: fast checks (<10 min) gate PR merge; full suite runs post-merge
2. Fix or quarantine flaky tests BEFORE adopting trunk-based (zero tolerance for flaky)
3. Implement "trunk health" ownership -- rotating role, someone is always watching
4. Build a "revert fast" culture: if trunk breaks, revert first, investigate second
5. For React Native specifically: have separate CI for JS-only changes (fast) vs native changes (slower)

**Detection:** Track: trunk broken hours per week. If > 2 hours, CI is not ready for trunk-based.

**Phase mapping:** CI hardening must happen BEFORE or SIMULTANEOUSLY with the trunk-based migration. This is a prerequisite, not a follow-up.

**Confidence:** HIGH -- This is universally documented as the #1 prerequisite for trunk-based development.

---

### Pitfall C5: QE Reform Without QE Buy-In [QE] [PEOPLE]

**What goes wrong:** The EM announces that full regression restarts are ending. QE engineers hear: "We're cutting testing." They feel their role is being diminished. Some comply superficially but add informal "extra checking" that takes just as long. Others push back overtly. The risk-based approach gets implemented on paper but not in practice.

**Why it happens:** QE engineers' identity and job security are tied to being thorough. "Risk-based" sounds like "less thorough" to them. If they aren't involved in designing the new approach, they'll resist it -- and they have veto power through passive resistance.

**Warning signs:**
- QE wasn't involved in designing the new testing strategy
- QE raises concerns that are dismissed as "resistance to change"
- QE adds unofficial "extra rounds" of testing that aren't on the plan
- QE refuses to sign off on releases under the new process
- QE turnover increases

**Consequences:**
- New process exists on paper, old process runs in shadow
- Cycle time doesn't improve because QE is still doing full regression quietly
- Team fractures into "dev side" and "QE side" with different views on quality
- If a bug escapes, QE says "I told you so" and regression restarts resume

**Prevention:**
1. Include QE leads in DESIGNING the risk-based approach (not just being told about it)
2. Frame it as "smarter testing" not "less testing" -- their expertise determines what's risky
3. Show QE that risk-based testing catches DIFFERENT bugs (integration, flow) vs regression checklist (surface-level)
4. Give QE ownership of the risk assessment matrix -- they decide what gets tested deeply
5. Pair QE with devs on PR reviews -- shift quality left, don't just cut quality right
6. First releases under new process: keep some buffer time. Let QE build confidence gradually

**Detection:** Ask QE directly and privately: "Do you believe this process catches bugs as well as the old one?" If the answer is hesitant, the reform isn't real yet.

**Phase mapping:** QE reform must start with relationship-building and co-design BEFORE changing the testing process. Plan for 1-2 sprints of collaborative design before execution.

**Confidence:** HIGH -- Change management research consistently shows that imposed process changes fail without practitioner buy-in.

---

### Pitfall C6: Ignoring the Native/JS Boundary [TECHNICAL] [MOBILE-SPECIFIC]

**What goes wrong:** The team treats all code changes the same in the new process. But React Native has a fundamental split: JS changes (can be OTA'd, feature-flagged easily) vs native changes (require store release, can't be rolled back via OTA). The branching strategy, release process, and feature flag approach must account for this split. Teams that don't end up with native changes stuck behind OTA-only releases, or OTA updates that crash because they expect native APIs that haven't shipped yet.

**Why it happens:** Web teams don't have this split. The EM's web experience doesn't include this dimension. React Native's bridge/JSI layer is invisible until it breaks.

**Warning signs:**
- No categorization of changes as "JS-only" vs "native-touching"
- OTA updates shipped without verifying native API compatibility
- Feature flags controlling native behavior (flags are JS-side, native code doesn't see them easily)
- "It works in development" -- because dev always has latest native code

**Consequences:**
- OTA update crashes because it calls a native module that doesn't exist in the store-shipped binary
- Feature flag turns on a feature that requires a native change users don't have yet
- Store release pipeline and OTA pipeline conflict because they're not coordinated

**Prevention:**
1. Every PR must be tagged: JS-only, native-touching, or both
2. OTA updates MUST be compatible with the OLDEST live native binary (not just the latest)
3. Feature flags for features with native components need TWO gates: flag on AND native version check
4. Maintain a compatibility matrix: which JS bundle versions work with which native binary versions
5. CI should validate: "Does this JS bundle work with native binary version N-1 and N?"

**Detection:** Search the codebase for direct native module calls. Any OTA-eligible code that calls native modules without version guards is a ticking bomb.

**Phase mapping:** Must be addressed in BOTH the OTA phase AND the feature flags phase. This is a cross-cutting concern.

**Confidence:** HIGH -- This is the defining constraint of React Native that differentiates it from web.

---

## Moderate Pitfalls

Mistakes that cause delays, confusion, or technical debt accumulation.

---

### Pitfall M1: Measuring Success by Process Compliance, Not Outcomes [PROCESS] [PEOPLE]

**What goes wrong:** The team tracks "Are we doing trunk-based?" instead of "Are releases faster?" and "Are fewer bugs reaching production?" Developers game process metrics (small meaningless PRs to hit PR count targets) while actual release quality stagnates.

**Why it happens:** Process metrics are easy to measure. Outcome metrics take time to show improvement.

**Warning signs:**
- Dashboard shows PR size, merge frequency, but not cycle time or escaped defects
- Team discussions focus on "are we following the process" not "is the process working"
- Developers optimize for metrics (splitting PRs artificially, merging trivial changes)

**Prevention:**
1. Define 3-5 outcome metrics BEFORE starting the transformation: release cycle time, escaped defect rate, developer confidence score, QE cycle time, trunk stability
2. Track process metrics only as diagnostics, not targets
3. Review outcomes monthly, adjust process based on outcomes not ideology

**Detection:** If process compliance is high but outcome metrics haven't moved in 6 weeks, something is being gamed.

**Phase mapping:** Define metrics in the first phase. Instrument them across all subsequent phases.

**Confidence:** MEDIUM -- Well-established principle (Goodhart's Law) but specific metrics need validation for this team.

---

### Pitfall M2: Feature Flags as Permission to Ship Broken Code [TECHNICAL] [PROCESS]

**What goes wrong:** Developers treat feature flags as a safety net and lower their quality bar. "It's behind a flag, so it doesn't matter if it's rough." But flagged code still executes in production (evaluation overhead), still increases bundle size, and still has code paths that interact with unflagged code. When the flag is turned on, the "rough" code becomes the production code.

**Why it happens:** Feature flags create a psychological "sandbox" feeling. Developers lose the "this is going to production" mindset.

**Warning signs:**
- PRs with flags have lower review thoroughness
- "It's behind a flag" used to justify skipping tests
- Flagged code has no tests for the flag-off AND flag-on paths
- Demo or review of flagged features happens only when flag is on -- nobody checks flag-off

**Prevention:**
1. PR standards apply equally regardless of feature flags
2. Both flag-on AND flag-off paths must have test coverage
3. Flagged features get a "flag-on review" before broad rollout -- a mini QE pass
4. Make clear: the flag protects USERS from incomplete features. It does NOT protect the codebase from bad code

**Detection:** Compare defect rates for flagged vs unflagged code after flag removal. If flagged code has more defects, quality standards are slipping.

**Phase mapping:** Address in PR review standards phase. Feature flag phase should reference this explicitly.

**Confidence:** HIGH -- Widely documented anti-pattern with feature flags.

---

### Pitfall M3: Solving Coupling With Process Instead of Architecture [TECHNICAL] [PROCESS]

**What goes wrong:** The team's core problem -- fixing one thing breaks another -- is an architecture problem (tight coupling). But the transformation focuses on process (branching, releases, flags). The new process ships broken code faster. Bug-breeds-bug continues, just with faster cycle time.

**Why it happens:** Process changes are more visible and feel more actionable. Architecture refactoring is slow and hard to scope. The EM's web success may have been on a less-coupled codebase.

**Warning signs:**
- Same "fix introduces new bug" pattern continues after process change
- Developers say "trunk-based is fine, but the code is still fragile"
- Feature flags are used to quarantine buggy areas rather than to manage rollout
- Every release still has "unexpected regressions" even with faster cycles

**Consequences:**
- Faster releases of buggy code -- users notice more bugs, not fewer
- Team concludes "the new process doesn't work" when actually the architecture is the root cause
- Process becomes a scapegoat for architecture problems

**Prevention:**
1. Identify the TOP 5 coupling hotspots (modules where changes cause cascading bugs)
2. Address at least 2-3 of these in parallel with the process changes
3. Use risk-based testing to specifically target coupled areas
4. Track "regression introduction rate" -- bugs caused by changes to other features. If this doesn't drop, architecture is the bottleneck
5. The playbook must include architecture principles, not just process rules

**Detection:** Track "cascading bug rate" -- when a fix for Feature A introduces bugs in Feature B/C. If this rate doesn't decline over 2-3 releases, process changes alone aren't enough.

**Phase mapping:** Architecture improvements should be an EARLY phase, running in parallel with process changes. Not deferred to "later."

**Confidence:** HIGH -- The PROJECT.md explicitly identifies coupling as a root cause. This pitfall is directly applicable.

---

### Pitfall M4: OTA Overreliance -- Shipping Everything via OTA [TECHNICAL] [MOBILE-SPECIFIC]

**What goes wrong:** Once OTA works, the team avoids store releases entirely. "Just OTA it." But OTA bundles accumulate drift from the store binary. Performance degrades as JS bundle grows. Native dependencies go unupdated. Eventually, a native change is unavoidable, and the team has forgotten how to do store releases reliably. The store release is painful and buggy because the gap is so large.

**Why it happens:** Store releases are slow and painful (review times, rollout delays). OTA is instant gratification. The team gravitates toward the easy path.

**Warning signs:**
- More than 4-6 weeks between store releases
- JS bundle size growing steadily with each OTA
- Native dependency updates (React Native version, native libraries) being deferred
- "We'll do a store release next month" keeps getting pushed

**Prevention:**
1. Maintain a MINIMUM store release cadence (e.g., every 2-3 weeks) even if there are no native changes
2. Track JS bundle size and set alerts for growth thresholds
3. "Store release health" as a metric -- can you do a clean store release on any given day?
4. Keep the store release pipeline exercised. An unused pipeline is a broken pipeline
5. OTA should supplement store releases, not replace them

**Detection:** If the team can't do a clean store release within 24 hours of deciding to, the store pipeline has atrophied.

**Phase mapping:** Address in OTA phase by defining the relationship between OTA and store releases explicitly.

**Confidence:** MEDIUM -- Based on CodePush usage patterns. Stallion-specific behavior may differ but the fundamental dynamic is the same.

---

### Pitfall M5: PR Review Becoming a Bottleneck [PROCESS] [PEOPLE]

**What goes wrong:** The team introduces PR review standards -- required reviewers, checklists, automated checks. But review turnaround becomes 1-2 days. Developers have 3-4 open PRs waiting for review. This creates the same queue problem that long-lived branches had, just at a different level. Trunk-based development requires FAST merges, and slow reviews defeat the purpose.

**Why it happens:** Review standards are set without review SLAs. Reviewers treat reviews as lower priority than their own coding. The team is small (6-10) but reviews still queue because everyone is heads-down on their own work.

**Warning signs:**
- Average time-to-first-review > 4 hours
- PRs sitting with "changes requested" for > 24 hours
- Developers batching reviews at end of day
- PRs growing larger because "might as well add this since it's already waiting"

**Consequences:**
- Small, frequent PRs feel punishing (each one waits)
- Developers revert to larger PRs to reduce review overhead
- Context switching between reviews and own work reduces everyone's productivity

**Prevention:**
1. Set explicit review SLA: first review within 2-4 hours
2. Make review time VISIBLE -- dashboard showing review queue and wait times
3. Pair programming reduces review burden (reviewer was already involved)
4. Implement "review slots" -- dedicated 30-min blocks for reviews twice daily
5. Keep PRs small (< 300 lines) so reviews are fast (< 15 min)
6. Use automated checks for style/lint/formatting -- don't waste human review time on automatable issues

**Detection:** Track PR open-to-merge time. If median > 8 hours for small PRs, reviews are a bottleneck.

**Phase mapping:** Address in PR review standards phase. Must be designed with throughput in mind, not just thoroughness.

**Confidence:** HIGH -- Universal bottleneck in teams adopting PR-based workflows.

---

### Pitfall M6: Not Accounting for App Store Review Times [PROCESS] [MOBILE-SPECIFIC]

**What goes wrong:** The team designs a release cadence based on "we're ready, we ship." But iOS App Store review takes 24-72 hours (sometimes longer for first submissions or policy changes). Google Play review takes 1-24 hours. The release cadence doesn't account for this, and "biweekly releases" become "biweekly submissions with unpredictable availability."

**Why it happens:** Web teams ship and it's live. Mobile teams submit and wait. The EM's web experience doesn't include this delay.

**Warning signs:**
- Release cadence defined without accounting for review time
- No pre-submission checklist (App Store guidelines, privacy manifests, etc.)
- "Release day" confusion -- is it submission day or availability day?
- Rejections causing cascading delays (fix, resubmit, wait again)

**Prevention:**
1. Build 2-3 day review buffer into every store release timeline
2. Maintain ongoing compliance with App Store guidelines (don't discover violations at submission time)
3. Use phased rollout on both platforms (start at 10%, watch for issues)
4. Keep metadata, screenshots, and privacy declarations always up-to-date (not a release-day scramble)
5. Consider pre-release testing via TestFlight / internal testing tracks as part of the pipeline

**Detection:** Track submission-to-availability time. If it's consistently > 3 days, investigate why (rejections, compliance issues).

**Phase mapping:** Address in the release process phase. The cadence design must include app store review as a first-class constraint.

**Confidence:** HIGH -- Fundamental mobile constraint.

---

### Pitfall M7: Skipping the "Definition of Releasable" [PROCESS] [QE]

**What goes wrong:** The team moves to trunk-based and says "trunk is always releasable." But nobody defines what "releasable" means. Does it mean zero known bugs? Crash-free rate above 99.5%? All automated tests passing? Without a shared, specific definition, "releasable" becomes a philosophical debate during every release decision.

**Why it happens:** "Releasable" feels obvious until you have to make the call. Different people have different risk tolerances.

**Warning signs:**
- Release decisions involve long debates about whether something is "ready"
- Different releases have different quality bars (depends on who's loudest)
- "We should wait for one more fix" keeps delaying releases
- Nobody can point to a written definition of release criteria

**Prevention:**
1. Define explicit, measurable release criteria BEFORE the first trunk-based release:
   - Crash-free rate threshold (e.g., > 99.5% in staging)
   - Zero P0/P1 known bugs
   - All critical user flows passing automated tests
   - No regressions in risk-based QE assessment
2. Write it down. Make it a checklist. Automate what you can
3. Empower a single "release owner" per release to make the go/no-go call based on the checklist
4. Review and update the criteria quarterly based on outcomes

**Detection:** If release go/no-go meetings take more than 15 minutes, the criteria are not clear enough.

**Phase mapping:** Define in the release process phase. This is a prerequisite for predictable releases.

**Confidence:** HIGH -- Standard DevOps/release engineering best practice.

---

## Minor Pitfalls

Mistakes that cause friction but are recoverable without major rework.

---

### Pitfall m1: Naming Convention Chaos for Feature Flags [TECHNICAL]

**What goes wrong:** Flags are named inconsistently: `enableNewCheckout`, `FF_checkout_v2`, `checkout-redesign`, `show_new_checkout_flow`. Nobody can find flags, search is unreliable, and duplicate flags get created for the same feature.

**Prevention:**
1. Establish naming convention DAY ONE: `[team].[feature].[purpose]` (e.g., `mobile.checkout.new_flow`)
2. Enforce via linting
3. Document in the playbook

**Phase mapping:** Feature flags phase, initial setup.

**Confidence:** HIGH -- Trivial to prevent, painful to fix retroactively.

---

### Pitfall m2: Pairing Burnout [PEOPLE]

**What goes wrong:** The team adopts pairing enthusiastically, then burns out after 2-3 weeks. Full-day pairing is exhausting. Developers feel they have no time for solo focus work. Pairing drops to zero.

**Prevention:**
1. Pair for specific purposes (complex features, knowledge transfer, PR review), not as a default
2. Limit pairing sessions to 2-3 hours maximum
3. Respect solo focus time -- no pairing during designated focus blocks
4. Make pairing optional for routine/well-understood tasks

**Phase mapping:** Pairing practices phase.

**Confidence:** HIGH -- Well-documented pattern in teams adopting pairing.

---

### Pitfall m3: Standup Doesn't Evolve With the Process [PROCESS] [PEOPLE]

**What goes wrong:** The team transforms the release process but keeps the same standup format. The old standup was designed around "what RC branch are you working on." The new process needs different questions: "Is trunk green?" "Any blocked PRs?" "What's the risk assessment for this week's release?"

**Prevention:**
1. Redesign standup format when the process changes
2. Focus on: trunk health, blocked PRs, release readiness, risk areas
3. Kill "what did you do yesterday" -- it's solved by trunk-based visibility
4. Keep standups to 10 minutes maximum

**Phase mapping:** First phase, as part of the process rollout.

**Confidence:** MEDIUM -- Specific to this team's reported standup pain.

---

### Pitfall m4: Environment Parity Issues With OTA [TECHNICAL] [MOBILE-SPECIFIC]

**What goes wrong:** OTA bundles are tested in a staging environment but behave differently in production because of API endpoint differences, backend feature flag mismatches, or different native binary versions in the wild. "It worked in staging" becomes the new "it works on my machine."

**Prevention:**
1. Staging must match production native binary versions
2. OTA bundle testing must include the oldest supported native binary
3. Backend feature flags must be synchronized between environments for OTA testing
4. Define a "canary" production group for initial OTA rollout

**Phase mapping:** OTA integration phase.

**Confidence:** MEDIUM -- Standard environment parity concern, amplified by mobile-specific binary version dimension.

---

### Pitfall m5: Losing Institutional Knowledge During the Transition [PEOPLE]

**What goes wrong:** The old process, while broken, had institutional knowledge embedded in it. Specific QE engineers knew exactly which areas were fragile. Specific developers knew which RC branch patterns avoided certain merge conflicts. This knowledge is lost when the process changes, and it takes time to rebuild equivalent knowledge in the new process.

**Prevention:**
1. Document the "why" behind current workarounds before dismantling them
2. The fragile areas that QE knows about should become inputs to the risk-based testing matrix
3. Developer knowledge of coupling hotspots should inform the architecture improvement plan
4. Treat the transition as knowledge transfer, not knowledge replacement

**Phase mapping:** First phase, during co-design with QE and senior devs.

**Confidence:** MEDIUM -- Specific to this team's situation.

---

## Phase-Specific Warnings

Summary table mapping pitfalls to likely phases in the transformation.

| Phase Topic | Critical Pitfall | Moderate Pitfall | Prevention Priority |
|---|---|---|---|
| Branching/trunk-based migration | C1: Big bang switch, C4: CI not ready | M1: Wrong metrics, M3: Architecture ignored | CI must be solid BEFORE migration. Gradual rollout. |
| OTA integration (Stallion) | C2: No rollback plan, C6: Native/JS boundary | M4: OTA overreliance, m4: Environment parity | Rollback tested before first push. Compatibility matrix. |
| Feature flags | C3: No lifecycle management, C6: Native/JS boundary | M2: Lower quality bar, m1: Naming chaos | Lifecycle rules from day one. Both paths tested. |
| QE reform | C5: No QE buy-in | M7: No definition of releasable | Co-design with QE. Written criteria. |
| PR review standards | -- | M5: Review bottleneck, M2: Flagged code quality | SLAs and automation from the start. |
| Pairing practices | -- | m2: Pairing burnout | Targeted pairing, not all-day. |
| Architecture principles | -- | M3: Process without architecture | Coupling hotspots identified early. |
| Release process overall | C1: Big bang switch | M1: Wrong metrics, M7: No definition | Outcome metrics, gradual rollout. |

---

## The Meta-Pitfall: Web-to-Mobile Assumption Transfer

This deserves special callout because it permeates the entire transformation.

The EM has proven success doing this on web. That experience is invaluable -- the patterns, the sequencing, the change management instincts all transfer. But three mobile-specific constraints change the game:

1. **Binary distribution.** Web deploys are atomic and instant. Mobile store releases are slow, reviewed, and irreversible (users stay on old versions). Every process assumption built around "deploy and it's live" needs adjustment.

2. **The native/JS split.** Web has one artifact. React Native has two: the JS bundle (OTA-able) and the native binary (store-only). Every feature, every flag, every test plan must consider: "What if the user has the old native binary?"

3. **Device fragmentation.** Web users get the latest code on refresh. Mobile users are distributed across multiple native binary versions AND multiple OTA bundle versions simultaneously. The testing matrix is fundamentally larger.

The playbook should explicitly call out, for each practice: "Here's how this works on web. Here's what's different on mobile. Here's the mobile adaptation."

**Confidence:** HIGH -- This is the defining challenge for this specific team and EM.

---

## Sources and Confidence Notes

| Topic | Source | Confidence |
|---|---|---|
| Trunk-based development prerequisites and pitfalls | Training data (trunkbaseddevelopment.com patterns, industry literature) | HIGH -- well-established, stable domain |
| Feature flag lifecycle management | Training data (LaunchDarkly, Unleash, industry patterns) | HIGH -- widely documented |
| OTA rollback and mobile-specific risks | Training data (CodePush patterns, React Native community) | MEDIUM -- Stallion-specific behavior unverified |
| QE reform and risk-based testing | Training data (shift-left testing literature, mobile QE patterns) | MEDIUM -- specific to this team's QE structure |
| Change management for process transformation | Training data (organizational change literature) | HIGH -- well-established |
| App Store review constraints | Training data (Apple/Google developer documentation) | HIGH -- fundamental platform constraint |
| React Native native/JS boundary | Training data (React Native architecture documentation) | HIGH -- fundamental RN constraint |

**Verification gaps:**
- Stallion-specific OTA capabilities, rollback mechanisms, and staged rollout support need verification against current Stallion documentation
- Firebase Remote Config to feature flag migration path needs investigation for the specific STACK.md research
- Team-specific coupling hotspots need codebase analysis (not a research task -- an implementation task)
- Current CI pipeline speed and reliability need measurement before CI hardening recommendations can be prioritized

---

*This document should be reviewed alongside ARCHITECTURE.md for coupling-specific pitfalls and STACK.md for technology-specific risks.*
