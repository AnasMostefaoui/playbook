# CI-03: Danger.js PR Automation

Automate PR feedback with Danger.js - consistent enforcement of team norms without human intervention.

## Overview

### Why Danger.js

Danger.js runs during CI and automatically comments on pull requests with:

- **Size warnings** - Large PRs are harder to review and more likely to introduce bugs
- **Test reminders** - Source changes should include test updates
- **Changelog prompts** - Keep the changelog current with each PR
- **Description quality** - Ensure PRs explain the "why" not just the "what"
- **WIP blocking** - Prevent accidental merge of work-in-progress

Danger uses TypeScript for type-safe rules and is used by React Native itself.

### Benefits

| Without Danger | With Danger |
|----------------|-------------|
| Reviewers manually check PR size | Auto-comment when PR exceeds threshold |
| "Did you add tests?" repeated in reviews | Auto-warn if source changes lack tests |
| Changelog forgotten until release | Prompted on every PR |
| WIP PRs accidentally merged | Blocked automatically |

## Installation

### 1. Install Danger

```bash
npm install --save-dev danger
# or
yarn add --dev danger
```

### 2. Create Dangerfile

Create `dangerfile.ts` at your project root:

```bash
touch dangerfile.ts
```

### 3. Add npm Script

```json
{
  "scripts": {
    "danger": "danger ci"
  }
}
```

### 4. Add to GitHub Actions

See [GitHub Actions Integration](#github-actions-integration) below.

## Core Dangerfile

This is a complete, production-ready Dangerfile with all standard checks:

```typescript
// dangerfile.ts

import { danger, warn, fail, message } from 'danger';

const { pr, commits } = danger.github;
const modifiedFiles = danger.git.modified_files;
const createdFiles = danger.git.created_files;
const allChangedFiles = [...modifiedFiles, ...createdFiles];

// =============================================================================
// 1. PR SIZE WARNING
// =============================================================================
// Large PRs are harder to review and more likely to have bugs slip through.
// Encourage smaller, focused PRs.

const BIG_PR_THRESHOLD = 500;
const HUGE_PR_THRESHOLD = 1000;
const linesChanged = pr.additions + pr.deletions;

if (linesChanged > HUGE_PR_THRESHOLD) {
  fail(
    `This PR is huge (${linesChanged} lines). ` +
    `Please split into smaller PRs for easier review and safer merging.`
  );
} else if (linesChanged > BIG_PR_THRESHOLD) {
  warn(
    `This PR is large (${linesChanged} lines). ` +
    `Consider splitting into smaller PRs for easier review.`
  );
}

// =============================================================================
// 2. TEST COVERAGE CHECK
// =============================================================================
// Source file changes should include corresponding test updates.

const srcFiles = allChangedFiles.filter(f =>
  f.startsWith('src/') &&
  !f.includes('.test.') &&
  !f.includes('.spec.') &&
  !f.includes('__tests__') &&
  (f.endsWith('.ts') || f.endsWith('.tsx') || f.endsWith('.js') || f.endsWith('.jsx'))
);

const testFiles = allChangedFiles.filter(f =>
  f.includes('.test.') ||
  f.includes('.spec.') ||
  f.includes('__tests__')
);

if (srcFiles.length > 0 && testFiles.length === 0) {
  warn(
    'Source files changed without test updates. ' +
    'Please add or update tests for your changes.'
  );
}

// =============================================================================
// 3. CHANGELOG REMINDER
// =============================================================================
// Keep the changelog current with each meaningful PR.
// Use #trivial in PR title/body to skip for minor changes.

const hasChangelog = modifiedFiles.includes('CHANGELOG.md');
const isTrivial = (pr.body + pr.title).toLowerCase().includes('#trivial');
const isDocs = srcFiles.length === 0 && allChangedFiles.every(f =>
  f.endsWith('.md') || f.startsWith('.github/')
);

if (!hasChangelog && !isTrivial && !isDocs) {
  warn(
    'Please add a CHANGELOG.md entry for your changes. ' +
    'Add #trivial to the PR title or body to skip this check.'
  );
}

// =============================================================================
// 4. PR DESCRIPTION QUALITY
// =============================================================================
// PRs should explain what changed and why.

const MIN_DESCRIPTION_LENGTH = 50;

if (!pr.body || pr.body.length < MIN_DESCRIPTION_LENGTH) {
  warn(
    'Please provide a more detailed PR description. ' +
    'Explain what changed and why, not just what files were modified.'
  );
}

// =============================================================================
// 5. WIP CHECK
// =============================================================================
// Prevent accidental merge of work-in-progress PRs.

const wip = pr.title.toUpperCase().includes('WIP') ||
            pr.title.includes('[WIP]') ||
            pr.title.startsWith('WIP:');

if (wip) {
  fail(
    'This PR is marked as Work In Progress and cannot be merged. ' +
    'Remove WIP from the title when ready for review.'
  );
}

// =============================================================================
// 6. LOCKFILE CONSISTENCY
// =============================================================================
// If package.json changed, lockfile should too.

const hasPackageJsonChange = modifiedFiles.includes('package.json');
const hasYarnLock = modifiedFiles.includes('yarn.lock');
const hasNpmLock = modifiedFiles.includes('package-lock.json');
const hasPnpmLock = modifiedFiles.includes('pnpm-lock.yaml');
const hasLockfileChange = hasYarnLock || hasNpmLock || hasPnpmLock;

if (hasPackageJsonChange && !hasLockfileChange) {
  warn(
    'package.json changed but no lockfile was updated. ' +
    'Did you forget to run `yarn install` or `npm install`?'
  );
}
```

## GitHub Actions Integration

Add a Danger job to your PR workflow:

```yaml
# .github/workflows/pr-checks.yml

name: PR Checks

on:
  pull_request:
    branches: [main, develop]

permissions:
  contents: read
  pull-requests: write  # Required for Danger to comment

jobs:
  # ... your other jobs (lint, test, etc.) ...

  danger:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'yarn'

      - name: Install dependencies
        run: yarn install --frozen-lockfile

      - name: Run Danger
        run: yarn danger ci
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### Permissions Required

The `GITHUB_TOKEN` needs write access to pull requests for Danger to post comments:

```yaml
permissions:
  contents: read
  pull-requests: write
```

### Running Danger Locally

To test your Dangerfile without pushing:

```bash
# Run against a specific PR
DANGER_GITHUB_API_TOKEN=your_token yarn danger pr https://github.com/owner/repo/pull/123

# Dry run (no comments posted)
yarn danger local --dangerfile dangerfile.ts
```

## Customizing Rules

### Adjusting Thresholds

Modify the constants at the top of your Dangerfile:

```typescript
// For teams that prefer smaller PRs
const BIG_PR_THRESHOLD = 300;
const HUGE_PR_THRESHOLD = 600;

// For projects with larger changesets
const BIG_PR_THRESHOLD = 800;
const HUGE_PR_THRESHOLD = 1500;
```

### Adding Custom Checks

#### Require Specific File Updates

```typescript
// Require README update for new components
const newComponents = createdFiles.filter(f =>
  f.includes('/components/') && f.endsWith('.tsx')
);
const hasReadmeUpdate = modifiedFiles.includes('README.md');

if (newComponents.length > 0 && !hasReadmeUpdate) {
  warn('New component added - please update README.md documentation.');
}
```

#### Check for Forbidden Patterns

```typescript
// Warn on console.log (should use proper logging)
// Note: Consider using ESLint no-console rule instead for accuracy
const jsFiles = allChangedFiles.filter(f =>
  f.endsWith('.ts') || f.endsWith('.tsx')
);
if (jsFiles.length > 0) {
  message('Remember: Use Logger instead of console.log in production code.');
}
```

#### Require Label

```typescript
// Require at least one label
if (!pr.labels || pr.labels.length === 0) {
  warn('Please add at least one label to categorize this PR.');
}
```

### Disabling Rules

Comment out or delete the rule block you don't need:

```typescript
// DISABLED: Our team doesn't use CHANGELOG.md
// const hasChangelog = modifiedFiles.includes('CHANGELOG.md');
// ...
```

## Danger API Reference

### PR Metadata (`danger.github.pr`)

| Property | Type | Description |
|----------|------|-------------|
| `pr.title` | string | PR title |
| `pr.body` | string | PR description |
| `pr.additions` | number | Lines added |
| `pr.deletions` | number | Lines deleted |
| `pr.user.login` | string | Author's username |
| `pr.labels` | array | Labels attached to PR |
| `pr.head.ref` | string | Source branch name |
| `pr.base.ref` | string | Target branch name |

### Changed Files (`danger.git`)

| Property | Type | Description |
|----------|------|-------------|
| `git.modified_files` | string[] | Files that were modified |
| `git.created_files` | string[] | Files that were created |
| `git.deleted_files` | string[] | Files that were deleted |
| `git.diffForFile(path)` | Promise | Get diff content for a file |

### Output Functions

| Function | Effect | When to Use |
|----------|--------|-------------|
| `message(text)` | Info comment | Neutral information |
| `warn(text)` | Warning comment | Should fix, but not blocking |
| `fail(text)` | Error comment | Blocks PR merge |
| `markdown(text)` | Markdown block | Rich formatted output |

### Example: Using File Diffs

```typescript
import { danger, warn } from 'danger';

const modifiedTsFiles = danger.git.modified_files.filter(f => f.endsWith('.ts'));

for (const file of modifiedTsFiles) {
  const diff = await danger.git.diffForFile(file);
  if (diff && diff.added.includes('TODO')) {
    warn(`New TODO comment added in ${file}`);
  }
}
```

## Troubleshooting

### "Could not find GitHub token"

**Cause:** GITHUB_TOKEN not set in environment.

**Fix:**
```yaml
- name: Run Danger
  run: yarn danger ci
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}  # Must be set explicitly
```

### No Comments Appearing on PR

**Cause:** Missing write permissions for pull-requests.

**Fix:**
```yaml
permissions:
  contents: read
  pull-requests: write  # Add this
```

### Job Passes but No Output

**Cause 1:** Dangerfile syntax error - check logs for TypeScript errors.

**Cause 2:** Dangerfile not found - ensure it's at project root as `dangerfile.ts`.

**Cause 3:** Wrong danger command - use `yarn danger ci` not `yarn danger local`.

### "Danger has failed" but No Message

**Cause:** Unhandled exception in Dangerfile.

**Fix:** Check CI logs for full error. Common issues:
- Undefined property access (e.g., `pr.labels` might be undefined)
- Async code without await
- Import path issues

### Danger Running on Non-PR Builds

**Cause:** Workflow trigger includes push events.

**Fix:** Only run Danger on pull_request:
```yaml
on:
  pull_request:
    branches: [main]  # Not "push"
```

## Related

- [CI-01: PR Checks Workflow](./pr-workflow.md) - The GitHub Actions workflow that runs Danger
- [CI-06: Branch Protection](./branch-protection.md) - Making Danger a required check
- [Danger.js Official Docs](https://danger.systems/js/)
