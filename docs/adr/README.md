# Architecture Decision Records

## What is an ADR?

An ADR documents a significant architecture decision along with its context
and consequences. We use ADRs to:

- Record decisions for future reference
- Communicate decisions to the team
- Prevent revisiting settled decisions
- Onboard new team members

## When to Write an ADR

Write an ADR when:
- Introducing a new pattern or library
- Changing how modules communicate
- Establishing conventions across the codebase
- Making a decision that affects 3+ modules

Do NOT write an ADR for:
- Bug fixes
- Feature implementations following existing patterns
- Routine refactoring

## How to Write an ADR

1. Copy `template.md` to `NNNN-short-title.md` (next number in sequence)
2. Fill in Context, Decision, Consequences
3. Submit PR for team review (48hr comment period)
4. Merge when no blocking objections
5. Update status to "Accepted"

## ADR Statuses

- **Proposed**: Under discussion, not yet accepted
- **Accepted**: Team agreed, this is our direction
- **Deprecated**: No longer applies to new code
- **Superseded**: Replaced by another ADR

## ADR Index

| ID | Title | Status | Date |
|----|-------|--------|------|
| 0001 | Feature-based architecture | Accepted | 2026-02-08 |

## File Naming Convention

```
NNNN-short-kebab-case-title.md
```

Examples:
- `0001-feature-based-architecture.md`
- `0002-state-management-zustand.md`
- `0003-video-player-strategy.md`

## Tips for Good ADRs

1. **Keep it short** - 1 page max. If you need more, split into multiple decisions.
2. **Focus on context** - Future readers need to understand WHY, not just WHAT.
3. **List real consequences** - Both positive and negative. No decision is all upside.
4. **Link to related ADRs** - Decisions build on each other.
5. **Include alternatives considered** - Shows you thought through options.

## Updating ADRs

ADRs are immutable once accepted. If a decision changes:

1. Create a new ADR that supersedes the old one
2. Update the old ADR's status to "Superseded by ADR-XXXX"
3. Link between them in both directions

This preserves the decision history.

## References

- [AWS Architecture Blog - Master ADRs](https://aws.amazon.com/blogs/architecture/master-architecture-decision-records-adrs-best-practices-for-effective-decision-making/)
- [ADR GitHub](https://adr.github.io/)
- [Michael Nygard's ADR Article](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions)

---
*See also: [Module Boundaries](../architecture/module-boundaries.md), [Separation of Concerns](../architecture/separation-of-concerns.md)*
