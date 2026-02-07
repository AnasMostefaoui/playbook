# Pairing Practices

Pair programming is a collaborative development technique where two developers work together at one workstation. Used strategically, it accelerates knowledge transfer, reduces defects, and builds team cohesion.

## When to Pair

Not every task benefits from pairing. Use this decision matrix to determine when pairing adds value:

| Situation | Pair? | Why |
|-----------|-------|-----|
| Complex algorithm or architecture | YES | Two perspectives catch issues early |
| Onboarding new team member | YES | Accelerates knowledge transfer |
| Debugging elusive bug | YES | Fresh eyes find solutions faster |
| Critical production fix | YES | Reduces risk of introducing new bugs |
| Knowledge silo exists | YES | Spreads expertise across team |
| Security-sensitive code | YES | Extra scrutiny for sensitive areas |
| Unfamiliar codebase area | YES | Learn while building |
| Straightforward CRUD | NO | Low complexity, low risk |
| Well-understood refactoring | NO | Clear path, low value from pairing |
| Personal learning task | NO | Individual exploration is valuable |
| Administrative tasks | NO | Context switching overhead not worth it |

**Rule of thumb:** If you're uncertain whether to pair, pair. The overhead is low if pairing isn't needed, but the cost of not pairing on complex work is high.

## Roles

Pairing works best with clearly defined roles that rotate frequently.

### Driver
- Controls keyboard and mouse
- Focuses on immediate implementation
- Writes code, runs tests, navigates files
- Verbalizes thinking ("I'm going to try...")

### Navigator
- Reviews code as it's written
- Thinks strategically about the approach
- Catches errors, typos, and edge cases
- Notes ideas to explore later
- Keeps the big picture in mind

### Rotation
- **Switch every 25-30 minutes** (Pomodoro-style)
- Use a timer to enforce rotation
- The navigator becomes the driver, and vice versa
- If one person is doing all the typing, you're not pairing

## Pairing Guidelines

### Time Limits
- **Maximum 6 hours per day** pairing to prevent burnout
- Take breaks every 90 minutes minimum
- Solo time in the afternoon after morning pairing is healthy

### Communication
- Voice communication is essential (video is optional)
- Think aloud continuously ("I'm wondering if...")
- Navigator: Ask questions rather than dictate solutions
- Both: Celebrate small wins ("Nice, that test passes!")

### Remote Pairing
- Use VS Code Live Share or similar for shared editing
- Screen sharing alone isn't true pairing (no shared control)
- Ensure stable internet connection before starting
- Have a backup communication channel (Slack, phone) if video drops

### Environment
- Agree on editor settings, shortcuts, and extensions beforehand
- One person's machine is "host" — respect their setup
- If using unfamiliar shortcuts, explain them

## Knowledge Transfer Rotation

Pairing is the fastest way to break knowledge silos and spread expertise.

### Identifying Knowledge Silos
Knowledge silos are areas where only one person can effectively work:
- Video player internals
- Native code (iOS/Android)
- Release and deployment process
- Specific legacy modules

### Rotation Strategy
1. **Pair junior developers with domain experts** on specialized code
2. **Rotate pairing partners weekly** to maximize knowledge spread
3. **Goal: At least 2 people can work on any area** of the codebase
4. **Track rotation** in sprint retros to ensure coverage

### New Team Member Onboarding
- First week: Pair 80% of the time
- Second week: Pair 50% of the time
- Third week: Solo with pairing available on request
- Assign rotating partners, not a single "mentor"

## Anti-Patterns to Avoid

These behaviors undermine pairing effectiveness:

### Micromanaging the Driver
- **Problem:** Navigator dictates every keystroke
- **Impact:** Driver becomes a typist, not a collaborator
- **Fix:** Navigator suggests direction, lets driver implement

### Keyboard Hogging
- **Problem:** One person types for hours
- **Impact:** Other person disengages, loses focus
- **Fix:** Set timer, switch roles every 25-30 minutes

### All-Day Pairing
- **Problem:** Pairing 8+ hours without breaks
- **Impact:** Exhaustion, resentment, declining productivity
- **Fix:** Cap at 6 hours, take 15-minute breaks every 90 minutes

### Silent Navigator
- **Problem:** Navigator doesn't speak, just watches
- **Impact:** Bugs slip through, driver feels unsupported
- **Fix:** Navigator should ask questions and think aloud

### Pairing as Surveillance
- **Problem:** Pairing used to monitor performance
- **Impact:** Erodes trust, creates anxiety
- **Fix:** Pairing is collaborative, not evaluative

### Expert-Expert or Beginner-Beginner Only
- **Problem:** Always pairing same skill levels
- **Impact:** Missed learning opportunities, knowledge silos persist
- **Fix:** Mix experience levels strategically

## Measuring Pairing Effectiveness

Signs pairing is working:
- Knowledge silos shrinking (bus factor increasing)
- Fewer bugs in paired code
- Faster onboarding for new team members
- Positive feedback in retrospectives

Signs to adjust:
- Developers avoiding pairing
- Requests for more solo time
- Pairing sessions ending early consistently
- One person doing all the typing

## Getting Started

If your team is new to pairing:

1. **Start small:** Pair on one task per sprint
2. **Pick good candidates:** Choose complex or unfamiliar work
3. **Debrief:** Discuss what worked in retro
4. **Iterate:** Adjust frequency based on feedback

Pairing is a skill. It gets easier with practice.
