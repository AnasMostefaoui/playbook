# Definition of Done

A ticket is **DONE** when ALL of the following are true.

This checklist ensures consistent quality across all work. Do not skip items or mark as done if any item is incomplete.

---

## Code Quality

- [ ] Code compiles without warnings
- [ ] ESLint and TypeScript checks pass
- [ ] No new console.log or debugging code committed
- [ ] Self-review completed before PR submission

## Testing

- [ ] Unit tests written for new code
- [ ] Unit tests pass locally
- [ ] Manual testing completed on device
- [ ] Edge cases considered and tested

## Review

- [ ] PR is focused and under 400 lines
- [ ] PR description complete with context
- [ ] At least one approval from team member
- [ ] All review comments addressed

---

## When Additional Items Apply

Some work requires additional verification. Check these when applicable:

### Documentation (if behavior changed)
- [ ] Code comments added for complex logic
- [ ] README updated if behavior changed

### Release Preparation (if user-facing)
- [ ] Changelog entry added
- [ ] Feature flag configured (if applicable)
- [ ] Tested with flag ON and OFF

---

## Using This Checklist

1. **Before requesting review:** Self-check all required items
2. **During review:** Reviewers verify checklist completion
3. **Before merging:** Final confirmation all items are checked
4. **If blocked:** Note which items are blocked and why

## Common Shortcuts That Bite Back

- "Tests can come later" -> They never do. Write them now.
- "Works on my machine" -> Test on device, not just simulator.
- "Obvious change, no review needed" -> All code needs review.
- "Just a small fix" -> Small PRs still need the full checklist.

## Ticket Workflow Integration

Link this checklist in your ticket templates:
- Jira: Add as subtasks or checklist in description
- GitHub Issues: Include in issue template
- Linear: Add as checklist in workflow

Every team member should know: **"Is this ticket done?"** has one answer: this checklist.
