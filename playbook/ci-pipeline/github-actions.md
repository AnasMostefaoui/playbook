# GitHub Actions for React Native CI

This document covers setting up a complete GitHub Actions workflow for React Native projects, focusing on PR quality checks that run automatically on every pull request.

## Overview

GitHub Actions is the recommended CI/CD platform for React Native projects because of:

- **Native GitHub integration**: No external service configuration, secrets management built-in
- **Matrix builds**: Run iOS and Android builds in parallel with different configurations
- **Extensive marketplace**: Pre-built actions for Node.js, caching, code coverage, and more
- **Generous limits**: Free for public repos, 2,000 minutes/month for private repos on free tier

## PR Checks Workflow

The core CI pipeline runs on every pull request to ensure code quality before human review. This workflow runs four parallel jobs after dependencies are installed.

### Complete Workflow File

Create `.github/workflows/pr-checks.yml`:

```yaml
# .github/workflows/pr-checks.yml
# PR quality checks: lint, typecheck, test, and Danger.js automation

name: PR Checks

on:
  pull_request:
    branches: [main, develop]

permissions:
  contents: read
  pull-requests: write

jobs:
  install:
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

      - name: Cache node_modules
        uses: actions/cache@v4
        with:
          path: node_modules
          key: ${{ runner.os }}-node-${{ hashFiles('yarn.lock') }}

  lint:
    needs: install
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Restore node_modules cache
        uses: actions/cache@v4
        with:
          path: node_modules
          key: ${{ runner.os }}-node-${{ hashFiles('yarn.lock') }}

      - name: Run ESLint
        run: yarn lint

  typecheck:
    needs: install
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Restore node_modules cache
        uses: actions/cache@v4
        with:
          path: node_modules
          key: ${{ runner.os }}-node-${{ hashFiles('yarn.lock') }}

      - name: Run TypeScript check
        run: yarn typecheck

  test:
    needs: install
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Restore node_modules cache
        uses: actions/cache@v4
        with:
          path: node_modules
          key: ${{ runner.os }}-node-${{ hashFiles('yarn.lock') }}

      - name: Run unit tests
        run: yarn test --coverage --ci

      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v4
        if: always()

  danger:
    needs: install
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Restore node_modules cache
        uses: actions/cache@v4
        with:
          path: node_modules
          key: ${{ runner.os }}-node-${{ hashFiles('yarn.lock') }}

      - name: Run Danger
        run: yarn danger ci
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### Job Structure

The workflow uses the `needs: install` pattern to optimize CI execution:

```
install (dependencies) ──┬──> lint      (parallel)
                         ├──> typecheck (parallel)
                         ├──> test      (parallel)
                         └──> danger    (parallel)
```

**Why this structure:**
- `install` job runs once, caches `node_modules`
- Subsequent jobs restore from cache (fast, ~10 seconds)
- All quality checks run in parallel (not sequential)
- Total time is max(lint, typecheck, test, danger), not sum

## Caching Strategy

Caching is essential for fast CI builds. Without caching, every build reinstalls dependencies from scratch, taking 5-10 minutes. With caching, dependency restoration takes ~10 seconds.

### Node Modules Caching

```yaml
- name: Cache node_modules
  uses: actions/cache@v4
  with:
    path: node_modules
    key: ${{ runner.os }}-node-${{ hashFiles('yarn.lock') }}
```

**How it works:**
- `key` is computed from OS and lockfile hash
- If lockfile changes, cache misses and fresh install occurs
- If lockfile unchanged, cache hits and node_modules restored

### CocoaPods Caching (iOS)

For workflows that build iOS (preview builds, release builds):

```yaml
- name: Cache CocoaPods
  uses: actions/cache@v4
  with:
    path: ios/Pods
    key: ${{ runner.os }}-pods-${{ hashFiles('ios/Podfile.lock') }}
```

### Gradle Caching (Android)

For workflows that build Android:

```yaml
- name: Cache Gradle
  uses: actions/cache@v4
  with:
    path: |
      ~/.gradle/caches
      ~/.gradle/wrapper
    key: ${{ runner.os }}-gradle-${{ hashFiles('**/*.gradle*', '**/gradle-wrapper.properties') }}
```

### Metro Bundler Caching

For faster JS bundling:

```yaml
- name: Cache Metro bundler
  uses: actions/cache@v4
  with:
    path: node_modules/.cache/metro
    key: ${{ runner.os }}-metro-${{ hashFiles('yarn.lock') }}
```

## Permissions Configuration

GitHub Actions workflows require explicit permissions for security. The workflow above uses:

```yaml
permissions:
  contents: read      # Required for actions/checkout
  pull-requests: write  # Required for Danger.js to comment on PRs
```

**Why explicit permissions matter:**
- Default `GITHUB_TOKEN` permissions are restrictive
- Danger.js needs `write` access to post PR comments
- Principle of least privilege: only grant what's needed

**Common permission errors:**

| Error | Cause | Fix |
|-------|-------|-----|
| "Resource not accessible by integration" | Missing `pull-requests: write` | Add permission to workflow |
| "Not Found" on checkout | Missing `contents: read` | Add permission to workflow |

## Branch Triggers

Configure when CI runs with the `on` section:

### Basic PR Trigger

```yaml
on:
  pull_request:
    branches: [main, develop]
```

Runs on PRs targeting `main` or `develop` branches.

### With Push Trigger

For protected branches that also need CI on direct pushes:

```yaml
on:
  pull_request:
    branches: [main, develop]
  push:
    branches: [main]
```

### With Path Filters

To skip CI for documentation-only changes:

```yaml
on:
  pull_request:
    branches: [main, develop]
    paths-ignore:
      - '**.md'
      - 'docs/**'
```

### Event Types

Control which PR events trigger CI:

```yaml
on:
  pull_request:
    types: [opened, synchronize, reopened]
    branches: [main, develop]
```

- `opened`: New PR created
- `synchronize`: New commits pushed to PR
- `reopened`: Closed PR reopened

## Workflow File Structure

Organize workflow files by purpose:

```
.github/
└── workflows/
    ├── pr-checks.yml      # Quality checks on every PR
    ├── preview-build.yml  # Preview builds for QE (label-triggered)
    └── release.yml        # Production builds and store submission
```

**Naming conventions:**
- Use descriptive names that match the job purpose
- Keep filenames lowercase with hyphens
- One concern per workflow file

## Troubleshooting

### "Required check not found"

**Symptom:** Branch protection shows "Waiting for status to be reported" for a check that should exist.

**Cause:** The required check name doesn't match the job name in the workflow.

**Fix:**
1. Check names in branch protection must match job names exactly
2. Job names are the keys under `jobs:` (e.g., `lint`, `typecheck`, `test`)
3. The workflow must have run successfully at least once on the protected branch

### Slow Builds

**Symptom:** CI takes 15+ minutes per run.

**Cause:** No caching configured, reinstalling dependencies every time.

**Fix:**
1. Add `actions/cache@v4` for node_modules
2. Add CocoaPods and Gradle caching for native builds
3. Verify cache is hitting (check "Cache restored" in logs)

### Token Permission Errors

**Symptom:** Danger job fails with "Could not find GitHub token" or "Resource not accessible".

**Cause:** Workflow missing explicit permissions for PR comments.

**Fix:**
1. Add `permissions:` block at workflow level
2. Include `pull-requests: write` for Danger.js
3. Verify `GITHUB_TOKEN` is passed to Danger step

### Codecov Upload Failing

**Symptom:** Coverage report not appearing in Codecov.

**Cause:** Missing Codecov token for private repos, or coverage file not found.

**Fix:**
1. For private repos, add `CODECOV_TOKEN` to repository secrets
2. Pass token: `with: { token: ${{ secrets.CODECOV_TOKEN }} }`
3. Verify coverage file exists at expected path

### Cache Never Hits

**Symptom:** Cache restore shows "Cache not found" every run.

**Cause:** Key changes every run (often due to lockfile changes or wrong path).

**Fix:**
1. Verify lockfile is committed and not changing
2. Check cache key uses `hashFiles('yarn.lock')` not `package.json`
3. Ensure cache path matches actual dependency location

## Required Package.json Scripts

The workflow expects these scripts in your `package.json`:

```json
{
  "scripts": {
    "lint": "eslint . --cache",
    "typecheck": "tsc --noEmit",
    "test": "jest",
    "danger": "danger ci"
  }
}
```

These scripts should produce the same results locally as in CI.

## Next Steps

- Set up branch protection rules requiring these checks (see quality-checks.md)
- Configure Danger.js for PR automation (see 02-02-PLAN.md)
- Add preview builds for QE testing (see 02-03-PLAN.md)
