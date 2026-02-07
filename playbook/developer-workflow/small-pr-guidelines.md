# Small PR Guidelines

Small, focused pull requests are the foundation of a healthy code review culture. This guide establishes our PR size standards and provides strategies for breaking down large changes.

## Why Small PRs Matter

| Benefit | Impact |
|---------|--------|
| **Faster reviews** | Less context to understand, reviewers respond quicker |
| **Better review quality** | Reviewers can focus deeply instead of skimming |
| **Lower merge risk** | Smaller blast radius if something goes wrong |
| **Easier to revert** | One concern per PR makes rollback straightforward |
| **Better commit history** | Clear, traceable changes for future debugging |

Research consistently shows that PRs under 400 lines receive more thorough reviews and catch more defects than large PRs.

## PR Size Guidelines

| Size | Lines Changed | Review Expectation |
|------|---------------|-------------------|
| **XS** | < 50 | Quick review, minimal risk |
| **S** | 50-200 | Normal review, focused change |
| **M** | 200-400 | Careful review, may need discussion |
| **L** | 400-600 | Warning: consider splitting |
| **XL** | 600+ | Required: split before review |

**Target maximum: 400 lines** (including tests, excluding generated files)

## Enforcement

Our CI pipeline enforces these guidelines automatically:

- **Danger.js warns** at 500+ lines changed
- **PRs over 600 lines** should be split before review
- **Exceptions** require justification in the PR description with a clear explanation of why splitting is not possible

When a large PR is unavoidable (rare migrations, major refactors), document:
1. Why it cannot be split
2. Suggested review order for sections
3. Key areas requiring extra scrutiny

## Breaking Down Large PRs

When your PR exceeds 400 lines, use these strategies to split it:

### 1. Refactor Separately

Extract refactoring into its own PR before implementing the feature.

```
Instead of:
PR #123: Add new payment flow (refactor + new feature = 800 lines)

Do this:
PR #123: Refactor PaymentService for extensibility (300 lines)
PR #124: Add new payment flow using refactored service (350 lines)
```

### 2. Use Stacked PRs

Build dependent changes as a stack of small, reviewable PRs.

```
PR #1: Add database schema for user preferences (base branch: main)
PR #2: Add API endpoints for preferences (base branch: PR #1)
PR #3: Add UI for preferences screen (base branch: PR #2)
```

Each PR is independently reviewable and can be merged in sequence.

### 3. Feature Flags

Ship incrementally behind a feature flag (see [Feature Flags Playbook](../feature-flags/index.md)).

```
PR #1: Add skeleton component behind flag (flag OFF)
PR #2: Add data fetching logic (flag still OFF)
PR #3: Complete UI and enable flag for testing
PR #4: Remove flag after rollout complete
```

### 4. One Concern Per PR

Separate bug fixes from feature work, and separate unrelated changes.

```
Instead of:
PR #123: Add search feature + fix typos + update deps (mixed concerns)

Do this:
PR #123: Fix typos in error messages
PR #124: Update lodash dependency
PR #125: Add search feature
```

## Stacked PRs

Stacked PRs allow you to break down large features while maintaining a clear dependency chain.

### What Are Stacked PRs?

A stack is a chain of dependent PRs where each PR builds on the previous one:

```
main
  |
  +-- PR #1: Add data model (100 lines)
        |
        +-- PR #2: Add API layer (150 lines)
              |
              +-- PR #3: Add UI components (200 lines)
```

### When to Use Stacked PRs

- Large features spanning multiple layers (data, API, UI)
- Changes requiring multiple review domains (backend specialist, frontend specialist)
- Incremental rollout of breaking changes

### How to Create Stacks

**Option A: Manual GitHub branches**

```bash
# Create stack
git checkout -b feature/user-prefs-model
# ... make changes for PR #1
git push -u origin feature/user-prefs-model

git checkout -b feature/user-prefs-api
# ... make changes for PR #2
git push -u origin feature/user-prefs-api
# When creating PR #2, set base branch to feature/user-prefs-model
```

**Option B: Graphite (optional tool)**

Graphite provides better UX for managing stacks with commands like:
- `gt create` - Create a new PR on top of current stack
- `gt sync` - Rebase entire stack after changes
- `gt submit` - Push all PRs in stack

### Stack Best Practices

- Keep each PR independently reviewable
- Write clear PR descriptions explaining the stack position
- Merge from bottom to top (PR #1 first)
- Rebase the stack after merging each PR

## Exceptions

Some PRs legitimately require more than 400 lines:

| Acceptable Exception | Justification Required |
|---------------------|----------------------|
| Database migrations with many tables | List tables and review order |
| Generated code updates | Mark generated sections clearly |
| Dependency lock file changes | Note the trigger and review manually |
| Large-scale renames/moves | Explain the pattern being applied |

When submitting a large PR with justification:

1. Add "Large PR Justification" section to PR description
2. Explain why splitting is not practical
3. Provide a suggested review path through the changes
4. Tag additional reviewers if the change spans domains

## Related Documentation

- [PR Review Process](./pr-review-process.md) - Review SLA and expectations
- [Conventional Commits](./conventional-commits.md) - Commit message format
- [Definition of Done](./definition-of-done.md) - Completion checklist
- [Feature Flags](../feature-flags/index.md) - Incremental delivery with flags
