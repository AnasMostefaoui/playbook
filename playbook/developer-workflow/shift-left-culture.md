# Shift-Left Quality Culture

Shift-left means moving quality activities earlier in the development cycle. Instead of finding bugs after code is written, we prevent them during development.

## What is Shift-Left?

Traditional workflow:
```
Code -> Review -> QE Testing -> Bugs Found -> Fix -> Re-test
```

Shift-left workflow:
```
Test While Coding -> Review -> QE Exploratory Testing -> Ship
```

**Core principle:** Quality is built in at the source, not inspected in later.

### Why Shift-Left?

| When Bug Found | Cost to Fix | Example |
|----------------|-------------|---------|
| While coding | 1x | Fix typo immediately |
| In code review | 5x | Refactor after review feedback |
| In QE testing | 10x | Regression found, sprint disrupted |
| In production | 100x | Hotfix, rollback, user impact |

Catching bugs earlier is dramatically cheaper. Shift-left is about economics, not just quality.

## Developer Responsibilities

Developers own the first line of quality defense. This is not optional.

### Testing Requirements
- **Write unit tests as part of feature development** - not as a separate ticket later
- **Test coverage is part of Definition of Done** - see [definition-of-done.md](./definition-of-done.md)
- **Run tests locally before pushing** - CI should confirm, not discover
- **Consider edge cases before marking as done** - null, empty, error states

### Feature Flag Testing
When using feature flags (see Phase 1 documentation):
- Test with flag ON (new behavior works)
- Test with flag OFF (old behavior unchanged)
- Test flag transition (no state corruption on toggle)

### Self-Review Before PR
Before requesting review:
- Read your own diff line by line
- Check for debugging code, console logs
- Verify lint and type checks pass
- Confirm tests are included and passing

### Review Participation
- Review others' code with same rigor you want for your own
- Comment constructively, not just "LGTM"
- Ask questions about edge cases, error handling

## What QE Focuses On

With shift-left, QE shifts from finding basic bugs to higher-value testing.

### QE No Longer Needs To
- Verify basic functionality (developers already did)
- Catch compilation errors or type issues (CI catches)
- Find obvious UI bugs (developers tested on device)

### QE Now Focuses On
- **Exploratory testing:** Finding unexpected behaviors developers missed
- **Risk-based testing:** Prioritizing based on change blast radius
- **Integration scenarios:** Cross-feature and cross-platform testing
- **User experience:** Flows, edge cases, and real-world usage
- **Regression validation:** Ensuring existing features still work

### Healthy Developer-QE Relationship
- QE finds *subtle* bugs, not obvious ones
- If QE keeps finding basic bugs, developers need to improve testing
- QE feedback improves developer testing patterns over time

## Culture Practices

Shift-left requires cultural change, not just process change.

### Story Points Include Testing
- Estimation includes time to write tests
- "Done" means tested, not just coded
- If testing is a separate ticket, you're not shift-left

### Test Coverage is Visible
- Track coverage trends (should increase or stay stable)
- Coverage drops trigger team discussion
- Coverage is part of PR review checklist

### Developers Participate in Bug Triage
- Understand what types of bugs escape to production
- Identify patterns (same module, same type of bug)
- Improve testing to prevent recurrence

### "Works on My Machine" is Not Done
- Test on device, not just simulator
- Test on both platforms (iOS and Android)
- Test with real data, not just mocks

### Quality is Everyone's Job
- No "throwing code over the wall" to QE
- No "that's a testing problem"
- Whole team owns quality, not just QE

## Measuring Shift-Left Success

Track these metrics to verify shift-left is working:

### Bug Escape Rate
```
Bug Escape Rate = Bugs in Production / Bugs Found in Development
```
- Lower is better
- Target: < 5% of bugs should reach production

### Test Coverage Trends
- Should increase over time (or stay stable for mature code)
- Declining coverage is a red flag

### QE Bug Finding Pattern
- QE should find **fewer** basic bugs over time
- QE should find **more** subtle/complex bugs
- If QE keeps finding null pointer exceptions, developers aren't testing

### Developer Test Writing Rate
- Track percentage of PRs that include new/updated tests
- Target: > 80% of feature PRs include tests

## Getting Started

If your team is new to shift-left:

1. **Start with Definition of Done** - Add testing to the checklist
2. **Make testing part of estimation** - No separate "test ticket"
3. **Review test coverage in PRs** - Reviewers check for tests
4. **Track escape rate** - Know where bugs are found
5. **Celebrate quality** - Recognize good testing practices

Shift-left is a journey, not a switch. Start where you are and improve continuously.

## Related Documents

- [Definition of Done](./definition-of-done.md) - Ticket completion checklist
- [Pairing Practices](./pairing-practices.md) - Pair on complex testing scenarios
- Phase 1: Feature Flags - Test flag-on and flag-off paths
