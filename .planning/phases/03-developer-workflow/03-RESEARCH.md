# Phase 3: Developer Workflow - Research

**Researched:** 2026-02-07
**Domain:** Developer workflow practices including PR review process, small PR culture, pairing practices, conventional commits, and Definition of Done
**Confidence:** HIGH

## Summary

Phase 3 focuses on establishing quality-first developer practices that complement the CI pipeline from Phase 2. The research confirms that high-performing teams share common patterns: **4-hour SLA for first PR review**, **200-400 line PR limits**, **pair programming for complex work and knowledge transfer**, **conventional commits for auto-changelog**, and **Definition of Done checklists for consistent quality**.

This phase is primarily about **process and culture documentation** rather than technical tooling. The team already has commitlint and Husky from Phase 2 planning, so DEV-04 (conventional commits) builds on existing infrastructure. The key deliverables are playbook documents that establish team norms and provide checklists for consistent execution.

The shift-left philosophy is central: quality is a developer responsibility, not a QE-only concern. Developers write tests during feature development, participate in code review as both author and reviewer, and pair when appropriate. This creates a culture where defects are prevented rather than detected.

**Primary recommendation:** Create playbook documents for PR review standards (with SLA), small PR guidelines, pairing practices guide, and Definition of Done checklist. These are living documents that the team refines as they adopt trunk-based development.

## Standard Stack

### Core

| Tool/Practice | Version | Purpose | Why Standard |
|---------------|---------|---------|--------------|
| Conventional Commits | 1.0.0 | Commit message format | Enables auto-changelog, semantic versioning, machine-readable history |
| commitlint | 19.x | Commit message linting | Enforces conventional commits in CI/pre-commit hooks |
| @commitlint/config-conventional | 19.x | Standard commit rules | Widely adopted ruleset, works with semantic-release |
| GitHub PR Template | N/A | Standardized PR descriptions | Enforces checklist completion, consistent documentation |

### Supporting

| Tool/Practice | Version | Purpose | When to Use |
|---------------|---------|---------|-------------|
| semantic-release | 24.x | Automated versioning and changelog | Full automation of npm publish and GitHub releases |
| standard-version | 9.x | Manual release with auto-changelog | When you want control over release timing |
| semantic-release-react-native | 1.x | React Native versioning plugin | Updates iOS/Android native version files |
| Graphite | Latest | Stacked PR management | For large features requiring multiple dependent PRs |
| GitHub CODEOWNERS | N/A | Automatic reviewer assignment | Route PRs to domain experts automatically |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| semantic-release | standard-version | standard-version gives more control, semantic-release is fully automated |
| Graphite | GitHub stacked branches | Graphite has better UX for stacks, but adds a dependency |
| CODEOWNERS | Manual assignment | Manual is flexible but inconsistent and slower |

**Installation:**
```bash
# Commit linting (if not already installed from Phase 2)
npm install --save-dev @commitlint/cli @commitlint/config-conventional

# Auto-changelog (choose one)
npm install --save-dev semantic-release
# OR
npm install --save-dev standard-version

# React Native specific (for semantic-release)
npm install --save-dev semantic-release-react-native
```

## Architecture Patterns

### Recommended Documentation Structure
```
playbook/
├── developer-workflow/
│   ├── pr-review-process.md      # PR review standards, SLA, checklist
│   ├── small-pr-guidelines.md    # PR size limits, focused changes
│   ├── pairing-practices.md      # When to pair, driver/navigator roles
│   ├── conventional-commits.md   # Commit format, types, examples
│   └── definition-of-done.md     # Ticket completion checklist
.github/
├── PULL_REQUEST_TEMPLATE.md      # Standard PR template with checklist
└── CODEOWNERS                    # Automatic reviewer assignment
```

### Pattern 1: PR Review SLA
**What:** Establish clear time expectations for PR review turnaround.
**When to use:** Every team. Review delays are a top developer frustration.
**Standard:**
```markdown
## PR Review SLA

**First Response:** Within 4 hours during business hours
**Review Completion:** Within 24 hours of first response
**Re-review (after changes):** Within 2 hours

### Escalation Path
- After 4 hours: Ping assigned reviewer directly
- After 8 hours: Raise in standup, reassign if needed
- After 24 hours: Any team member may review

### Tracking
- Review SLA adherence tracked in sprint retrospectives
- Average review time visible in team metrics dashboard
```

### Pattern 2: PR Size Limits
**What:** Enforce maximum PR size to improve review quality and reduce risk.
**When to use:** Every team. Large PRs get rubber-stamped, not reviewed.
**Standard:**
```markdown
## PR Size Guidelines

| Size | Lines Changed | Review Expectation |
|------|---------------|-------------------|
| XS | < 50 | Quick review, minimal risk |
| S | 50-200 | Normal review, focused change |
| M | 200-400 | Careful review, may need discussion |
| L | 400-600 | Warning: consider splitting |
| XL | 600+ | Required: split before review |

### Breaking Down Large PRs
1. **Refactor separately**: Extract refactoring into its own PR
2. **Use stacked PRs**: Build dependent changes as a stack
3. **Feature flags**: Ship incrementally behind a flag
4. **One concern per PR**: Separate bug fix from feature work
```

### Pattern 3: GitHub PR Template
**What:** Standardized PR description format with checklist.
**When to use:** Every repository. Creates consistency and ensures completeness.
**Example:**
```markdown
<!-- .github/PULL_REQUEST_TEMPLATE.md -->

## Description
<!-- What does this PR do? Why is it needed? -->

## Type of Change
- [ ] Bug fix (non-breaking change fixing an issue)
- [ ] New feature (non-breaking change adding functionality)
- [ ] Breaking change (fix or feature causing existing functionality to break)
- [ ] Refactor (no functional changes)
- [ ] Documentation update

## Related Issues
<!-- Link to Jira/GitHub issues: Fixes #123 -->

## Testing Done
<!-- How was this tested? Include manual testing and automated tests -->
- [ ] Unit tests added/updated
- [ ] Manual testing completed
- [ ] Edge cases considered

## Checklist
- [ ] My code follows the project style guidelines
- [ ] I have performed a self-review
- [ ] I have added tests that prove my fix/feature works
- [ ] New and existing unit tests pass locally
- [ ] I have updated documentation as needed
- [ ] My changes generate no new warnings
- [ ] This PR is focused and under 400 lines

## Screenshots (if applicable)
<!-- Add screenshots for UI changes -->
```

### Pattern 4: Conventional Commits Format
**What:** Standardized commit message format enabling auto-changelog.
**When to use:** Every commit. Enforced via commitlint.
**Example:**
```markdown
## Commit Format

<type>[optional scope]: <description>

[optional body]

[optional footer(s)]

## Types
| Type | Description | Changelog | Version Bump |
|------|-------------|-----------|--------------|
| feat | New feature | Added | MINOR |
| fix | Bug fix | Fixed | PATCH |
| docs | Documentation only | - | None |
| style | Formatting (no logic change) | - | None |
| refactor | Code change (no new feature or fix) | - | None |
| perf | Performance improvement | Changed | PATCH |
| test | Adding/updating tests | - | None |
| chore | Build process, dependencies | - | None |
| ci | CI configuration changes | - | None |

## Breaking Changes
Append ! after type or add BREAKING CHANGE footer:
- feat!: remove deprecated API
- feat: new API\n\nBREAKING CHANGE: old API removed

## Examples
- feat(auth): add biometric login option
- fix(video): resolve playback stutter on low memory devices
- docs: update API reference for FeatureFlagService
- refactor(player): extract strategy pattern for video backends
```

### Pattern 5: Definition of Done Checklist
**What:** Standard criteria for completing any ticket.
**When to use:** Every ticket. Posted visibly, referenced in ticket templates.
**Example:**
```markdown
## Definition of Done

A ticket is DONE when ALL of the following are true:

### Code Quality
- [ ] Code compiles without warnings
- [ ] ESLint and TypeScript checks pass
- [ ] No new console.log or debugging code
- [ ] Self-review completed before PR submission

### Testing
- [ ] Unit tests written for new code
- [ ] Unit tests pass locally
- [ ] Manual testing completed on device
- [ ] Edge cases considered and tested

### Review
- [ ] PR is focused and under 400 lines
- [ ] PR description complete with context
- [ ] At least one approval from team member
- [ ] All review comments addressed

### Documentation
- [ ] Code comments added for complex logic
- [ ] README updated if behavior changed
- [ ] Changelog entry added (if user-facing)

### Ready for Release
- [ ] Feature flag configured (if applicable)
- [ ] Analytics events added (if applicable)
- [ ] Tested with flag on AND off
```

### Pattern 6: Pairing Decision Matrix
**What:** Clear guidance on when to pair program.
**When to use:** Teams adopting pairing practices.
**Example:**
```markdown
## When to Pair

| Situation | Pair? | Why |
|-----------|-------|-----|
| Complex algorithm or architecture | YES | Two perspectives catch issues |
| Onboarding new team member | YES | Accelerates knowledge transfer |
| Debugging elusive bug | YES | Fresh eyes find solutions faster |
| Critical production fix | YES | Reduces risk of introducing new bugs |
| Knowledge silo exists | YES | Spreads expertise across team |
| Security-sensitive code | YES | Extra scrutiny for sensitive areas |
| Straightforward CRUD | NO | Low complexity, low risk |
| Well-understood refactoring | NO | Clear path, low value from pairing |
| Personal learning task | NO | Individual exploration is valuable |

## Roles
- **Driver**: Controls keyboard, focuses on immediate code
- **Navigator**: Reviews strategy, catches errors, notes ideas

## Anti-Patterns to Avoid
- Micromanaging the driver (let them type)
- Keyboard hogging (switch every 25-30 mins)
- All-day pairing (max 6 hours, take breaks)
- Silent navigator (communicate continuously)
```

### Anti-Patterns to Avoid
- **Rubber-stamp reviews:** Approving without reading code. Solution: Use checklist, comment on specific lines.
- **Nitpicking style:** Arguing about formatting. Solution: Let linters handle style, focus on logic.
- **Giant PRs:** Submitting 1000+ lines. Solution: Enforce size limits with Danger.js.
- **No context:** PR with just "Fixed bug." Solution: Require PR template with description.
- **Review delays:** PRs sitting for days. Solution: SLA with escalation path.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Commit message validation | Custom git hook scripts | commitlint + @commitlint/config-conventional | Standard format, tooling ecosystem, maintained |
| Auto-changelog | Custom script parsing commits | semantic-release or standard-version | Handles edge cases, integrates with npm publish |
| PR review assignment | Manual assignment | GitHub CODEOWNERS | Automatic, based on file paths, always up-to-date |
| PR size warnings | Manual enforcement | Danger.js (from Phase 2) | Automated, consistent, no human judgment needed |
| Review metrics | Manual counting | GitHub Insights or LinearB/Swarmia | Accurate data, trend visualization |

**Key insight:** Developer workflow improvements are about establishing norms and automating enforcement, not building custom tools. Standard tools have years of refinement.

## Common Pitfalls

### Pitfall 1: SLA Without Accountability
**What goes wrong:** Team agrees on 4-hour SLA but nobody tracks it; reviews still take days.
**Why it happens:** Good intentions without enforcement. Metrics not visible.
**How to avoid:**
- Track review time in sprint retrospectives
- Surface pending reviews in daily standup
- Assign backup reviewer if primary is unavailable
**Warning signs:** Developers complaining about review delays; PRs aging in open state.

### Pitfall 2: Checklist Fatigue
**What goes wrong:** Definition of Done becomes a rote checkbox exercise.
**Why it happens:** Checklist is too long or has irrelevant items.
**How to avoid:**
- Keep checklist to essential items (8-12 max)
- Remove items that are always true or never true
- Review and refine checklist quarterly
**Warning signs:** Developers checking all boxes without reading; missed quality issues despite "done" status.

### Pitfall 3: Pairing Burnout
**What goes wrong:** Developers exhausted from constant pairing; productivity drops.
**Why it happens:** Forcing 100% pairing without recognizing when solo work is appropriate.
**How to avoid:**
- Pairing is a tool, not a mandate
- Max 6 hours per day pairing
- Allow solo time for focus work
**Warning signs:** Developers avoiding pairing; requests for work-from-home to escape.

### Pitfall 4: Large PR Exceptions
**What goes wrong:** "Just this once" for a 1000-line PR becomes the norm.
**Why it happens:** Deadline pressure, lack of stacking skills.
**How to avoid:**
- Train team on stacked PRs (Graphite or manual)
- Use feature flags for incremental delivery
- Celebrate PR splits, not PR sizes
**Warning signs:** Increasing PR size average over time; "needs context" as excuse for size.

### Pitfall 5: Conventional Commits Ignored
**What goes wrong:** Commits like "WIP" or "fixed stuff" slip through.
**Why it happens:** commitlint not enforced in pre-commit hooks.
**How to avoid:**
- Husky commit-msg hook runs commitlint (from Phase 2)
- CI validates commit messages on PR
- Squash commits on merge if needed
**Warning signs:** Changelog entries like "misc fixes"; version bumps don't match changes.

### Pitfall 6: Shift-Left Lip Service
**What goes wrong:** Developers still throw code over the wall to QE.
**Why it happens:** Habit from previous process; testing seen as someone else's job.
**How to avoid:**
- Include test coverage in Definition of Done
- Require test files in PRs that touch source
- Make test writing part of story points estimate
**Warning signs:** Test coverage declining; QE finding basic bugs that unit tests should catch.

## Code Examples

### Commitlint Configuration
```javascript
// commitlint.config.js
// Source: https://commitlint.js.org/
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Customize for your team
    'type-enum': [
      2,
      'always',
      [
        'feat',     // New feature
        'fix',      // Bug fix
        'docs',     // Documentation
        'style',    // Formatting
        'refactor', // Code restructure
        'perf',     // Performance
        'test',     // Testing
        'chore',    // Maintenance
        'ci',       // CI changes
        'revert',   // Revert commit
      ],
    ],
    'scope-case': [2, 'always', 'lower-case'],
    'subject-case': [2, 'always', 'lower-case'],
    'subject-max-length': [2, 'always', 72],
    'body-max-line-length': [2, 'always', 100],
  },
};
```

### Husky Commit-Msg Hook
```bash
#!/bin/sh
# .husky/commit-msg
# Source: https://typicode.github.io/husky/

npx --no -- commitlint --edit "$1"
```

### semantic-release Configuration for React Native
```javascript
// release.config.js
// Source: https://github.com/semantic-release/semantic-release
module.exports = {
  branches: ['main'],
  plugins: [
    '@semantic-release/commit-analyzer',
    '@semantic-release/release-notes-generator',
    [
      '@semantic-release/changelog',
      {
        changelogFile: 'CHANGELOG.md',
      },
    ],
    [
      'semantic-release-react-native',
      {
        versionStrategy: {
          ios: { buildNumber: 'strict' },
          android: { buildNumber: 'strict' },
        },
      },
    ],
    [
      '@semantic-release/git',
      {
        assets: [
          'CHANGELOG.md',
          'package.json',
          'ios/**/Info.plist',
          'android/app/build.gradle',
        ],
        message: 'chore(release): ${nextRelease.version} [skip ci]\n\n${nextRelease.notes}',
      },
    ],
    '@semantic-release/github',
  ],
};
```

### GitHub CODEOWNERS Example
```
# .github/CODEOWNERS
# Source: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners

# Default owners for everything
* @al-jazeera/mobile-team

# Video player owners
/src/features/video/ @ahmed @sara
/src/components/VideoPlayer/ @ahmed @sara

# Feature flags (from Phase 1)
/src/core/FeatureFlagService/ @tech-lead

# iOS native code
/ios/ @ios-specialist

# Android native code
/android/ @android-specialist

# CI/CD configuration
/.github/ @devops-team
```

### Standard PR Metrics to Track
```markdown
## PR Review Metrics (for retrospectives)

### Speed
- Average time to first review (target: < 4 hours)
- Average time to merge after approval (target: < 2 hours)
- P90 review turnaround time (target: < 24 hours)

### Quality
- Average PR size in lines (target: < 400)
- % of PRs requiring re-review (lower is better)
- Bug escape rate (bugs found in production / bugs found in review)

### Engagement
- Average comments per PR (healthy: 2-5)
- % of PRs with tests added (target: > 80%)
- Reviewer participation distribution (avoid single reviewer)
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Large PRs reviewed as-is | Stacked PRs with Graphite | 2022-2024 | Smaller, faster reviews |
| Manual changelog writing | Conventional commits + auto-changelog | Established | Accurate, automated release notes |
| Informal review expectations | Explicit SLA with metrics | Established | Reduced review delays |
| Reactive code review | Proactive pairing | Continuous | Defects caught at source |
| QE-owned testing | Shift-left developer testing | 2020+ | Faster feedback, fewer escaped bugs |

**Current trends (2026):**
- AI-assisted code review (GitHub Copilot, CodeRabbit) for initial analysis
- Stacked PRs mainstream with Graphite, gh-stack, or native GitHub
- PR review bots for automated feedback (style, security, test coverage)
- Definition of Done integrated into Jira/Linear ticket templates

## Open Questions

1. **AI Code Review Integration**
   - What we know: Team may skip Danger.js in favor of AI code review tools
   - What's unclear: Which AI tool, how it integrates with existing workflow
   - Recommendation: Document Danger.js as baseline; AI tools as optional enhancement

2. **Pairing Frequency**
   - What we know: Research shows pairing accelerates knowledge transfer
   - What's unclear: Team's current pairing culture and appetite
   - Recommendation: Start with "pair when appropriate" guidelines, not mandates

3. **Changelog vs AI Release Notes**
   - What we know: Conventional commits enable auto-changelog
   - What's unclear: Whether team wants fully automated releases or manual control
   - Recommendation: Document standard-version for manual control; semantic-release for automation

4. **PR Size Enforcement Level**
   - What we know: Danger.js can warn at 500+ and fail at 1000+ (from Phase 2)
   - What's unclear: Whether team wants hard blocks or just warnings
   - Recommendation: Start with warnings; escalate to blocks if size creep occurs

## Sources

### Primary (HIGH confidence)
- [Conventional Commits Specification v1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) - Official specification
- [Google Engineering Practices - Code Review](https://google.github.io/eng-practices/review/) - Industry-standard review principles
- [Martin Fowler - On Pair Programming](https://martinfowler.com/articles/on-pair-programming.html) - Comprehensive pairing guide
- [Microsoft Code-With Engineering Playbook](https://microsoft.github.io/code-with-engineering-playbook/code-reviews/process-guidance/) - Review SLA and process guidance
- [commitlint Documentation](https://commitlint.js.org/) - Commit message linting

### Secondary (MEDIUM confidence)
- [Graphite Blog - Stacked PRs](https://graphite.com/blog/stacked-prs) - Stacked PR patterns
- [GitHub Docs - CODEOWNERS](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners) - Automatic reviewer assignment
- [semantic-release Documentation](https://semantic-release.gitbook.io/semantic-release/) - Automated versioning
- [Atlassian - Definition of Done](https://www.atlassian.com/agile/project-management/definition-of-done) - DoD best practices
- [Minware - Review SLAs](https://www.minware.com/guide/best-practices/review-slas) - SLA implementation guide

### Tertiary (LOW confidence)
- Various blog posts on PR size research (200-400 lines optimal)
- Community discussions on shift-left testing culture

## Metadata

**Confidence breakdown:**
- PR Review Process: HIGH - Well-documented patterns from Google, Microsoft
- Small PR Culture: HIGH - Industry consensus on 200-400 line limits
- Pairing Practices: HIGH - Martin Fowler's comprehensive guide
- Conventional Commits: HIGH - Official specification, tooling mature
- Definition of Done: MEDIUM - Best practices vary by team context
- Shift-Left Culture: MEDIUM - Philosophy well-understood, implementation varies

**Research date:** 2026-02-07
**Valid until:** 2026-04-07 (60 days - process documentation is relatively stable)
