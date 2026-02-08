# Daily Standup Format

## Overview

This standup format is designed for trunk-based development. Focus is on **the work**, not individual status updates. Total time: **10 minutes max**.

**Core principle:** Walk the board from right to left (closest to done first). Surface blockers, not status.

## Format: Walk the Board

### 1. Trunk Health Check (2 min)

Quick dashboard review at start of standup:

| Check | Where | Action if Red |
|-------|-------|---------------|
| CI Status | GitHub Actions | Someone claims fix |
| Blocked PRs | PR list | Owner explains blocker |
| PR Age > 2 days | PR list | Review or close |

**Script:**
> "Main branch is [green/red]. We have [N] blocked PRs and [N] PRs over 2 days old."

**If main is red:** First order of business. Someone commits to fixing CI before standup ends.

### 2. Release Captain Update (2 min, if active release)

Captain shares release status. Only during active release week (Monday through Thursday).

| Release Stage | Captain Reports |
|---------------|-----------------|
| Cut (Mon T-2) | Branch cut status, smoke results |
| Testing (Tue T-1) | Bug count, cherry-picks, sign-off confidence |
| Submission (Wed T) | Submission status, staged rollout metrics |
| Rollout (Thu+) | Crash-free rate, user reports, advancement plan |

**Script:**
> "[Version] is at [stage]. Metrics are [good/concerning]. [Any blockers]."

**If no active release:** Skip this section entirely.

### 3. Walk the Board (5 min)

Walk tickets from right to left (closest to done first):

| Column | Focus | Time |
|--------|-------|------|
| **Done Today** | Acknowledge (quick) | 30s |
| **In Review** | Any PRs blocked? Any aging > 2 days? | 1 min |
| **In Progress** | Any blockers? Any help needed? | 2 min |
| **Ready** | What's picking up today? | 1 min |

**Key rules:**
- Only discuss if blocked or needs attention
- Skip items making normal progress
- If discussion needed >30 seconds, take offline ("parking lot")
- Start with blocked items, not people

### 4. Risks and Impediments (1 min)

Raise any cross-team dependencies or escalations needed:

- External team blockers (API teams, design, product)
- Technical decisions needed (architecture questions)
- Resource constraints (vacation, illness, overload)

**Script:**
> "Any risks or impediments not already covered?"

If none, end standup.

## Board Example

```
| Blocked | In Review | In Progress | Done Today |
|---------|-----------|-------------|------------|
| PR #234 | PR #245   | VIDEO-789   | PR #238    |
| (age:3d)| (age:1d)  |             | PR #241    |
```

**Walk order:**
1. "PR #238 and #241 merged yesterday - nice work."
2. "PR #245 is in review for 1 day - normal."
3. "PR #234 is blocked for 3 days - what's the blocker?" (action item created)
4. "VIDEO-789 in progress - any blockers?"
5. "What's coming into In Progress today?"

## What We Don't Do

| Old Pattern | Why We Dropped It |
|-------------|-------------------|
| "Yesterday I..." | Focus on work, not people |
| Round-robin status from each person | Takes too long, most is irrelevant |
| Detailed technical discussion | Take offline to parking lot |
| Going in circle order | Board order surfaces blockers first |
| Asking "any blockers?" per person | Blockers visible on board |

**Anti-pattern recognition:**
- If standup takes >12 minutes: Too much discussion, use parking lot
- If same blocker mentioned 3+ standups: Escalate to tech lead
- If standup feels like a status report: Refocus on the board

## Tips for Facilitator

| Tip | Why |
|-----|-----|
| Start promptly, end at 10 min mark | Respect everyone's time |
| Keep visible timer | Creates urgency |
| Redirect rabbit holes: "Parking lot?" | Stay focused |
| Call out silent blocked items | Items on board but not mentioned |
| Rotate facilitator weekly | Shared ownership |

**Facilitation scripts:**
- "Let's take that offline" (discussion going long)
- "Is there an action item here?" (discussion without resolution)
- "Who's picking that up?" (blocker needs owner)
- "Anything else before we close?" (quick final check)

## Parking Lot Protocol

When a topic needs discussion but would extend standup:

1. Note the topic on parking lot (whiteboard/shared doc)
2. Identify who needs to be in the discussion
3. Schedule immediately after standup or within 2 hours
4. Participants can leave standup early if not needed for remaining items

## Metrics for Healthy Standups

| Metric | Target | Warning Sign |
|--------|--------|--------------|
| Duration | 8-10 min | Consistently >12 min |
| Blockers surfaced | All visible blockers discussed | Same blocker >3 days |
| Parking lot items | 0-2 per standup | >3 items = too much scope |
| PR age | 90% < 2 days | Multiple >3 day PRs |

## Related Documents

- [Trunk-Based Development](../trunk-based-development/branching-strategy.md) - Why short-lived branches matter
- [PR Review Process](../developer-workflow/pr-review-process.md) - Review SLA expectations
- [Release Train](../trunk-based-development/release-train.md) - Captain responsibilities during release week
- [Definition of Done](../developer-workflow/definition-of-done.md) - When work is truly complete
