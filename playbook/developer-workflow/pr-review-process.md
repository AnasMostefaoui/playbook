# PR Review Process

This document defines the team's PR review standards, SLAs, and escalation paths.

## PR Review SLA

| Metric | Target |
|--------|--------|
| **First Response** | Within 4 hours during business hours |
| **Review Completion** | Within 24 hours of first response |
| **Re-review (after changes)** | Within 2 hours |

### What Counts as "First Response"

A first response includes:
- Approving the PR
- Requesting changes with specific feedback
- Leaving substantive comments asking for clarification

Simply viewing the PR without feedback does not count as a response.

## Escalation Path

When SLA is at risk, follow this escalation:

| After | Action |
|-------|--------|
| **4 hours** | Ping assigned reviewer directly (Slack/Teams) |
| **8 hours** | Raise in standup, reassign if reviewer unavailable |
| **24 hours** | Any team member may review and approve |

### Handling Blocked Reviews

If a reviewer is:
- **Out sick/OOO**: Reassign immediately
- **In meetings all day**: Find backup reviewer
- **Overloaded**: Discuss in standup, redistribute review load

## Review Standards

### What Reviewers Should Check

**Logic and Correctness**
- Does the code do what it claims?
- Are there edge cases not handled?
- Are error conditions handled properly?

**Testing**
- Are there sufficient unit tests?
- Do tests cover the happy path AND edge cases?
- Are tests readable and maintainable?

**Style and Consistency**
- Does code follow project conventions?
- Are variable names clear?
- Is the code readable without excessive comments?

**Security**
- Any hardcoded secrets?
- Input validation present?
- Authentication/authorization correct?

### How to Give Constructive Feedback

**Do:**
- Be specific: "Line 42: This loop could be O(n) if refactored to use a Map"
- Suggest alternatives: "Consider using `useMemo` here to prevent re-renders"
- Ask questions when unsure: "Is this intentionally async? It could block the UI thread"
- Acknowledge good work: "Nice refactor of the video player logic"

**Don't:**
- Be vague: "This code is bad"
- Be dismissive: "Wrong."
- Focus only on negatives
- Nitpick formatting (let linters handle it)

### Approval Criteria

A PR is ready for approval when:
- [ ] All checklist items in the PR template are completed
- [ ] CI passes (lint, typecheck, test)
- [ ] No blocking comments remain unresolved
- [ ] Code is understandable without author explanation
- [ ] Tests adequately cover the change

## PR Template Reference

All PRs must use the template at `.github/PULL_REQUEST_TEMPLATE.md`.

### Template Sections

| Section | Purpose |
|---------|---------|
| **Description** | Explain what and why, not just how |
| **Type of Change** | Categorize the PR for changelog and review focus |
| **Related Issues** | Link to Jira/GitHub for traceability |
| **Testing Done** | Prove the change works |
| **Checklist** | Self-review before requesting review |
| **Screenshots** | Required for UI changes |

### Self-Review Before Submission

Authors should:
1. Read their own diff as if reviewing someone else's code
2. Ensure all checklist items are checked (or marked N/A with explanation)
3. Add context in the description for non-obvious changes
4. Keep the PR focused and under 400 lines

## Metrics

Track these metrics in sprint retrospectives:

### Speed Metrics

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Average time to first review | < 4 hours | Time from PR opened to first review comment/approval |
| Average time to merge after approval | < 2 hours | Time from final approval to merge |
| P90 review turnaround time | < 24 hours | 90th percentile of total review time |

### Quality Metrics

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Average PR size | < 400 lines | Lines changed per PR |
| Re-review rate | < 20% | PRs requiring changes after first approval |
| Bug escape rate | Decreasing | Production bugs / bugs caught in review |

### Health Indicators

- **Healthy:** 2-5 comments per PR (engaged review, not rubber-stamp)
- **Concerning:** >80% of PRs approved by same person (bus factor risk)
- **Good:** Tests added in >80% of PRs touching source code

## Related Documents

- [Small PR Guidelines](./small-pr-guidelines.md) - How to keep PRs focused
- [Definition of Done](./definition-of-done.md) - When a ticket is complete
- [Pairing Practices](./pairing-practices.md) - When to pair program
