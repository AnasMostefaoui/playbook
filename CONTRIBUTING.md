# Contributing

Guidelines for contributing to this project.

## Quick Start

**New to the project?** Follow the [Developer Onboarding Guide](docs/runbooks/onboarding-guide.md) for step-by-step setup (under 1 hour).

**Already set up?** Quick reference:

1. Create a branch following naming conventions below
2. Make changes in small, focused commits
3. Open a PR when ready for review
4. Address feedback and merge within 2 days

## Branch Naming

All branches follow the pattern: `{type}/{ticket}-{description}`

| Type | When to Use | Example |
|------|-------------|---------|
| `feature/` | New functionality | `feature/VIDEO-123-player-controls` |
| `fix/` | Bug fixes | `fix/VIDEO-456-crash-on-load` |
| `refactor/` | Code restructure | `refactor/VIDEO-789-extract-strategy` |
| `chore/` | Maintenance (no ticket) | `chore/deps-update-react-native` |
| `docs/` | Documentation updates | `docs/api-reference-update` |

See [Branching Strategy](playbook/trunk-based-development/branching-strategy.md) for complete rules.

## Branch Lifecycle

- **Branches should merge within 2 days** - This is our trunk-based development standard
- **Delete branch immediately after merge** - Keep the repository clean
- **For longer work, use feature flags** - See [Feature Flags](playbook/feature-flags/index.md)

## Commit Messages

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): subject

body (optional)

footer (optional)
```

Common types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

See [Conventional Commits Guide](playbook/developer-workflow/conventional-commits.md) for details.

## Pull Requests

- Keep PRs under 400 lines when possible
- Fill out the PR template completely
- Ensure CI passes before requesting review
- Respond to review feedback within 24 hours

See [PR Review Process](playbook/developer-workflow/pr-review-process.md) for review guidelines.

## Code Style

- Run `npm run lint` before committing
- Run `npm run typecheck` to verify types
- Pre-commit hooks will catch common issues

## Testing

- Add tests for new functionality
- Run `npm test` before opening PR
- Test both feature flag states if applicable

## Getting Help

- Check the [playbook](playbook/) for process documentation
- Ask in team Slack channel for clarification
- Tag a code owner for urgent reviews
