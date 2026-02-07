# CI Pipeline

**Every PR receives automated quality feedback before human review.**

A well-configured CI pipeline catches issues early: linting errors, type mismatches, failing tests, and build problems. By the time a human reviews a PR, the code has already passed automated checks. This reduces review burden and catches issues that humans often miss.

## Quick Links

| Document | Purpose |
|----------|---------|
| [GitHub Actions](./github-actions.md) | PR workflow with lint, typecheck, test, build |
| [Quality Checks](./quality-checks.md) | What checks to run and why |
| [Pre-Commit Hooks](./pre-commit-hooks.md) | Husky 9.x setup for local hooks |
| [Local Quality Gates](./local-quality-gates.md) | lint-staged configuration |
| [Danger.js](./danger-js.md) | PR automation (size warnings, test reminders) |
| [Preview Builds](./preview-builds.md) | EAS or Fastlane preview builds for QE |
| [Branch Protection](./branch-protection.md) | Block merges on CI failures |
| [Release Health](./release-health.md) | Sentry crash reporting and monitoring |

## CI Pipeline at a Glance

| Component | Tool | Purpose |
|-----------|------|---------|
| Orchestration | GitHub Actions | Run quality checks on PRs |
| Local hooks | Husky + lint-staged | Catch issues before push |
| PR automation | Danger.js | Automated feedback |
| Preview builds | EAS / Fastlane | QE access to PR builds |
| Branch protection | GitHub | Block merges on CI failures |
| Crash reporting | Sentry | Release health monitoring |

## Getting Started Checklist

Setting up CI for your project:

1. **Set up GitHub Actions workflow** ([github-actions.md](./github-actions.md))
   - Add `.github/workflows/pr-checks.yml`
   - Configure lint, typecheck, test, build jobs
   - Enable caching for node_modules

2. **Configure pre-commit hooks** ([pre-commit-hooks.md](./pre-commit-hooks.md))
   - Install Husky 9.x and lint-staged
   - Set up `.husky/pre-commit` to run lint-staged
   - Add lint-staged config to package.json

3. **Add Danger.js for PR feedback** ([danger-js.md](./danger-js.md))
   - Add `dangerfile.ts` with PR size warnings
   - Configure test coverage reminders
   - Add changelog enforcement

4. **Configure branch protection** ([branch-protection.md](./branch-protection.md))
   - Require status checks before merge
   - Require PR reviews
   - Block force pushes to main

5. **(Optional) Set up preview builds** ([preview-builds.md](./preview-builds.md))
   - Choose EAS Build or Fastlane based on your setup
   - Configure internal distribution
   - Set up label-triggered builds

6. **(Optional) Integrate Sentry** ([release-health.md](./release-health.md))
   - Run Sentry wizard for React Native
   - Configure source map upload in CI
   - Set up release health alerts

## Quality Gates Summary

| Gate | Runs When | Blocks Merge |
|------|-----------|--------------|
| Lint | Pre-commit + PR | Yes |
| Type check | PR | Yes |
| Unit tests | PR | Yes |
| Build check | PR | Yes |
| Danger.js | PR | No (warnings only) |
| Preview build | On label | No |

## Related Documentation

CI pipeline integrates with other development practices:

| Phase | Relationship |
|-------|-------------|
| **Feature Flags** (Phase 1) | CI can enforce flag expiration checks |
| **Developer Workflow** (Phase 3) | CI provides feedback for PR review |
| **Trunk-Based Development** (Phase 4) | CI gates enable safe merging to main |
| **Test Automation** (Phase 6) | CI runs test suites configured in this phase |

## Standard Stack

| Tool | Version | Purpose |
|------|---------|---------|
| GitHub Actions | N/A | CI orchestration |
| Husky | 9.x | Git hooks management |
| lint-staged | 15.x | Run linters on staged files |
| Danger.js | 12.x | PR automation |
| Sentry | 6.x | Crash reporting |

---

*This documentation covers CI-01 through CI-06 from the CI pipeline roadmap.*
