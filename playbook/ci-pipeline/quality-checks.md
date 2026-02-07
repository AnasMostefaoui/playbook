# Quality Checks for React Native CI

This document defines the required quality checks for every pull request: lint, type check, unit tests, and build verification.

## Overview

Every PR must pass four automated quality checks before merge:

| Check | What It Catches | Time | Blocking |
|-------|-----------------|------|----------|
| Lint | Code style, unused vars, import order | 10-30s | Yes |
| Type Check | Type errors, null safety issues | 15-45s | Yes |
| Unit Tests | Logic errors, regressions | 30-120s | Yes |
| Build Check | Import/export errors, bundling issues | 30-60s | Yes |

**Why these four:**
- **Fast feedback loop**: All checks complete in under 3 minutes
- **Fail fast**: Catch issues before expensive native builds
- **Consistent standards**: Same rules for all developers

**Blocking vs warning:**
- All four checks are **blocking** - PR cannot merge if any fails
- Danger.js checks are **warnings** - developer discretion

## Lint

ESLint catches code style issues and potential bugs before they reach code review.

### What Lint Catches

- **Unused variables**: Dead code that should be removed
- **Import order**: Inconsistent import grouping
- **React hooks rules**: Invalid hook usage (conditional hooks, wrong deps)
- **TypeScript-specific**: Prefer-const, no-explicit-any
- **Accessibility**: Missing alt text, tap targets

### Configuration

Use the official React Native ESLint config:

```bash
npm install --save-dev @react-native/eslint-config
```

```javascript
// eslint.config.js (flat config)
import reactNativeConfig from '@react-native/eslint-config';

export default [
  ...reactNativeConfig,
  {
    rules: {
      // Project-specific overrides
      'no-console': 'warn',
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
];
```

### Command

```bash
yarn lint
# or
npx eslint . --cache
```

**The `--cache` flag:**
- Stores lint results in `.eslintcache`
- Only re-lints changed files
- Speeds up subsequent runs by 50-80%

### Package.json Script

```json
{
  "scripts": {
    "lint": "eslint . --cache",
    "lint:fix": "eslint . --cache --fix"
  }
}
```

## Type Check

TypeScript type checking catches type errors and null safety issues at build time.

### What Type Check Catches

- **Type mismatches**: Passing string where number expected
- **Null/undefined errors**: Accessing properties on potentially null values
- **Missing properties**: Object missing required fields
- **API contract violations**: Component props don't match expected shape

### Command

```bash
yarn typecheck
# or
npx tsc --noEmit
```

**Why `--noEmit`:**
- Checks types without producing output files
- Faster than full build
- Avoids generating JS files that conflict with bundler

### Strict Mode

Enable strict mode in `tsconfig.json` for maximum safety:

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### Package.json Script

```json
{
  "scripts": {
    "typecheck": "tsc --noEmit"
  }
}
```

## Unit Tests

Jest tests verify component behavior and catch regressions.

### What Unit Tests Catch

- **Logic errors**: Calculations, conditionals, state transitions
- **Regressions**: Previously-working features that broke
- **Edge cases**: Empty arrays, null inputs, boundary conditions
- **Component behavior**: Renders correctly, handles events

### Command

```bash
yarn test --coverage --ci
```

**Flags explained:**
- `--coverage`: Generate coverage report
- `--ci`: Deterministic output, fail on no tests, disable watch mode

### Coverage Thresholds

Enforce minimum coverage in `jest.config.js`:

```javascript
module.exports = {
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
};
```

**Why 70%:**
- Balances coverage value with development speed
- Below 70% often indicates missing critical paths
- Above 90% can lead to testing implementation details

### Coverage Reporting

Upload coverage to Codecov for tracking over time:

```yaml
- name: Upload coverage
  uses: codecov/codecov-action@v4
  with:
    token: ${{ secrets.CODECOV_TOKEN }}  # Required for private repos
    fail_ci_if_error: false  # Don't fail if upload fails
```

### Package.json Script

```json
{
  "scripts": {
    "test": "jest",
    "test:coverage": "jest --coverage",
    "test:ci": "jest --coverage --ci"
  }
}
```

## Build Check

Build verification ensures the app can bundle successfully.

### What Build Check Catches

- **Import/export errors**: Missing exports, circular dependencies
- **Bundling failures**: Metro can't resolve modules
- **Asset issues**: Missing images, fonts
- **Environment issues**: Missing env vars referenced in code

### Command Options

For JS bundle verification (fast, recommended for PRs):

```bash
# React Native CLI
npx react-native bundle --platform ios --dev false --entry-file index.js --bundle-output /tmp/bundle.js

# Or with Metro directly
npx metro build --platform ios --out /tmp/bundle.js
```

For a quick syntax check without full bundle:

```bash
yarn build
# where build is: "tsc && echo 'Build OK'"
```

### Native Build Checks

Full native builds are expensive (10-30 minutes) and typically reserved for:
- Preview builds (label-triggered)
- Release builds
- Post-merge to main

For PR checks, JS bundle verification is sufficient.

### Package.json Script

```json
{
  "scripts": {
    "build": "tsc --noEmit",
    "build:ios": "react-native bundle --platform ios --dev false --entry-file index.js --bundle-output /tmp/bundle.js",
    "build:android": "react-native bundle --platform android --dev false --entry-file index.js --bundle-output /tmp/bundle.js"
  }
}
```

## Parallel Execution

Run checks in parallel for faster CI:

```yaml
jobs:
  install:
    # Install dependencies once
    steps:
      - run: yarn install --frozen-lockfile
      - uses: actions/cache@v4  # Cache node_modules

  lint:
    needs: install
    steps:
      - run: yarn lint

  typecheck:
    needs: install
    steps:
      - run: yarn typecheck

  test:
    needs: install
    steps:
      - run: yarn test --coverage --ci
```

**Why parallel:**
- Sequential: lint (30s) + typecheck (45s) + test (90s) = 2.75 min
- Parallel: max(30s, 45s, 90s) = 1.5 min (after install)
- 45% faster CI feedback

## Local vs CI Consistency

Run the same checks locally as in CI:

### Pre-commit Hooks

```bash
# Install husky
npm install --save-dev husky lint-staged
npx husky init
echo "npx lint-staged" > .husky/pre-commit
```

### lint-staged Configuration

```json
{
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix --cache",
      "prettier --write"
    ],
    "*.{js,jsx}": [
      "eslint --fix --cache"
    ]
  }
}
```

### Pre-push Hooks (Optional)

For full test suite before push:

```bash
echo "yarn test" > .husky/pre-push
```

### Complete Scripts Section

```json
{
  "scripts": {
    "lint": "eslint . --cache",
    "lint:fix": "eslint . --cache --fix",
    "typecheck": "tsc --noEmit",
    "test": "jest",
    "test:coverage": "jest --coverage",
    "test:ci": "jest --coverage --ci",
    "build": "tsc --noEmit",
    "prepare": "husky"
  }
}
```

**Script naming convention:**
- Base command: `lint`, `test`, `build`
- CI variant: `test:ci`
- Fix variant: `lint:fix`
- Verbose variant: `test:coverage`

## Anti-Patterns

### Running All Checks in One Job

**Bad:**
```yaml
jobs:
  ci:
    steps:
      - run: yarn lint
      - run: yarn typecheck
      - run: yarn test
```

**Problem:** Sequential execution, if lint fails you wait for nothing.

**Good:**
```yaml
jobs:
  lint:
    steps: [yarn lint]
  typecheck:
    steps: [yarn typecheck]
  test:
    steps: [yarn test]
```

### Skipping Lint in CI

**Bad:** "We run lint locally, no need in CI"

**Problem:** Not all developers have hooks installed, PRs merge with lint errors.

**Good:** Always run lint in CI as safety net.

### No Coverage Enforcement

**Bad:** Coverage report generated but no threshold.

**Problem:** Coverage drops from 80% to 40% over months without anyone noticing.

**Good:** Set 70% threshold, fail CI if below.

### Testing Implementation Details

**Bad:** Testing that `setState` was called 3 times.

**Problem:** Tests break when refactoring, don't catch bugs.

**Good:** Test behavior - given input X, output is Y.

### Ignoring Flaky Tests

**Bad:** Adding `skip` or `retry: 3` to flaky tests.

**Problem:** Flaky tests hide real failures, erode trust in CI.

**Good:** Fix the flakiness or delete the test.

## Branch Protection Integration

Configure GitHub branch protection to require these checks:

```
Repository Settings > Branches > Add rule

Branch name pattern: main

[x] Require status checks to pass before merging
    [x] Require branches to be up to date
    Status checks:
    - lint
    - typecheck
    - test

[x] Require a pull request before merging
    [x] Require approvals: 1
```

This ensures no code reaches main without passing all quality checks.

## Next Steps

- Set up GitHub Actions workflow (see github-actions.md)
- Configure Danger.js for PR automation (see 02-02-PLAN.md)
- Add pre-commit hooks with Husky (see 02-02-PLAN.md)
