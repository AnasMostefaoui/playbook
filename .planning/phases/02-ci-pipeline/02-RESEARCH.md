# Phase 2: CI Pipeline - Research

**Researched:** 2026-02-07
**Domain:** CI/CD pipeline for React Native with GitHub Actions, pre-commit hooks, PR automation, preview builds, and release health monitoring
**Confidence:** HIGH

## Summary

This phase establishes automated quality gates for every PR, ensuring consistent code quality before human review. The research confirms that the React Native ecosystem has converged on a standard stack: **GitHub Actions** for CI orchestration, **Husky + lint-staged** for local pre-commit hooks, **Danger.js** for PR automation, and either **EAS Build** (Expo) or **Fastlane** (bare RN) for build automation.

For preview builds, the choice depends on your React Native setup: EAS Build is ideal for Expo-based projects with built-in internal distribution, while Fastlane + Firebase App Distribution works well for bare React Native projects. With Microsoft App Center shutting down in 2025, teams must migrate to alternatives like Firebase App Distribution, EAS, or newer options like Buildstash.

For release health monitoring, **Sentry** is the clear leader for React Native with 2x the weekly downloads of Crashlytics, full source map support, and superior debugging features (breadcrumbs, session replay, suspect commits). Crashlytics lacks React Native source map support, making JS error debugging difficult.

**Primary recommendation:** Use GitHub Actions + Husky/lint-staged + Danger.js for quality gates, EAS Build or Fastlane for preview builds, Sentry for release health monitoring, and branch protection rules with required status checks to block merges on CI failures.

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| GitHub Actions | N/A | CI orchestration | Native GitHub integration, matrix builds, extensive marketplace, free for public repos |
| Husky | 9.x | Git hooks management | Ultra-fast native hooks, 103+ code snippets in Context7, de facto standard |
| lint-staged | 15.x | Run linters on staged files only | Pairs with Husky, runs only on changed files for speed |
| Danger.js | 12.x | PR automation and review rules | TypeScript support, GitHub Actions native, used by React Native itself |
| Sentry React Native | 6.x | Crash reporting and release health | 538K weekly downloads, source map support, session replay, superior debugging |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Fastlane | 2.x | iOS/Android build automation | Bare React Native projects, complex signing requirements |
| EAS Build | Latest | Cloud-based RN builds | Expo-based projects, simpler setup, managed infrastructure |
| Firebase App Distribution | Latest | Beta distribution to testers | Already using Firebase, need free tier distribution |
| commitlint | 19.x | Commit message linting | Enforce conventional commits for changelog generation |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| GitHub Actions | CircleCI, Bitrise | CircleCI has RN-specific orbs but costs more; Bitrise is RN-focused but less flexible |
| Sentry | Crashlytics | Crashlytics is free but lacks source map support for RN; harder to debug JS errors |
| Sentry | Bugsnag | Bugsnag has source maps but costs $149+/month with no free tier |
| EAS Build | App Center | App Center discontinued in 2025; do not use |
| Fastlane | Manual scripts | Fastlane handles code signing complexity; manual is error-prone |

**Installation:**
```bash
# Pre-commit hooks
npm install --save-dev husky lint-staged

# PR automation
npm install --save-dev danger

# Commit linting (optional)
npm install --save-dev @commitlint/cli @commitlint/config-conventional

# Release health monitoring
npx @sentry/wizard -s -i reactNative
```

## Architecture Patterns

### Recommended CI Structure
```
.github/
├── workflows/
│   ├── pr-checks.yml        # Lint, typecheck, test, build on every PR
│   ├── preview-build.yml    # Generate preview builds for QE
│   └── release.yml          # Production build and store submission
.husky/
├── pre-commit               # lint-staged
├── commit-msg               # commitlint (optional)
└── pre-push                 # Full test suite (optional)
dangerfile.ts                # PR automation rules
eas.json                     # EAS Build profiles (if using Expo)
fastlane/
├── Fastfile                 # Build lanes (if using Fastlane)
└── Matchfile                # Code signing config
```

### Pattern 1: GitHub Actions Workflow for PR Checks
**What:** A workflow that runs lint, type check, unit tests, and build verification on every PR.
**When to use:** Every project. This is the core CI pipeline.
**Example:**
```yaml
# .github/workflows/pr-checks.yml
# Source: https://docs.github.com/en/actions, verified patterns from React Native community

name: PR Checks
on:
  pull_request:
    branches: [main, develop]

jobs:
  quality:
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

      - name: Lint
        run: yarn lint

      - name: Type check
        run: yarn typecheck

      - name: Unit tests
        run: yarn test --coverage

      - name: Build check
        run: yarn build

  danger:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'yarn'
      - run: yarn install --frozen-lockfile
      - name: Danger
        run: yarn danger ci
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### Pattern 2: Husky + lint-staged Configuration
**What:** Pre-commit hooks that run linters only on staged files for fast feedback.
**When to use:** Every project. Catches issues before they reach CI.
**Example:**
```bash
# Initialize Husky
npm install --save-dev husky lint-staged
npx husky init
echo "npx lint-staged" > .husky/pre-commit
```

```json
// package.json
{
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix --cache",
      "prettier --write"
    ],
    "*.{js,jsx}": [
      "eslint --fix --cache",
      "prettier --write"
    ],
    "*.{json,md,yml,yaml}": [
      "prettier --write"
    ]
  }
}
```

### Pattern 3: Danger.js PR Automation
**What:** Automated PR feedback for size warnings, missing tests, and changelog reminders.
**When to use:** Every project with 3+ developers. Reduces review burden.
**Example:**
```typescript
// dangerfile.ts
// Source: https://danger.systems/js/guides/the_dangerfile.html

import { danger, warn, fail, message, markdown } from 'danger';

// Warn on large PRs
const BIG_PR_THRESHOLD = 600;
const linesChanged = danger.github.pr.additions + danger.github.pr.deletions;
if (linesChanged > BIG_PR_THRESHOLD) {
  warn(`This PR has ${linesChanged} lines changed. Consider splitting into smaller PRs for easier review.`);
}

// Check for test changes when source changes
const srcChanges = danger.git.modified_files.filter(f => f.startsWith('src/'));
const testChanges = danger.git.modified_files.filter(f => f.includes('.test.') || f.includes('.spec.'));
if (srcChanges.length > 0 && testChanges.length === 0) {
  warn('This PR modifies source files but has no test changes. Please add or update tests.');
}

// Changelog reminder
const hasChangelog = danger.git.modified_files.includes('CHANGELOG.md');
const isTrivial = (danger.github.pr.body + danger.github.pr.title).includes('#trivial');
if (!hasChangelog && !isTrivial) {
  warn('Please add a changelog entry for your changes, or add #trivial to the PR title/body.');
}

// PR description check
if (danger.github.pr.body.length < 50) {
  warn('Please provide a more detailed PR description.');
}

// WIP check
if (danger.github.pr.title.includes('WIP')) {
  fail('This PR is marked as Work In Progress.');
}
```

### Pattern 4: EAS Build Preview Configuration
**What:** Cloud-based preview builds for QE testing with internal distribution.
**When to use:** Expo-based projects. Simplest path to preview builds.
**Example:**
```json
// eas.json
// Source: https://docs.expo.dev/build/eas-json/
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "channel": "preview",
      "ios": {
        "simulator": false
      },
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "channel": "production"
    }
  }
}
```

```yaml
# .github/workflows/preview-build.yml
name: Preview Build
on:
  pull_request:
    types: [labeled]

jobs:
  build:
    if: github.event.label.name == 'needs-preview'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - uses: expo/expo-github-action@v8
        with:
          eas-version: latest
          token: ${{ secrets.EXPO_TOKEN }}
      - run: yarn install
      - run: eas build --platform all --profile preview --non-interactive
```

### Pattern 5: Sentry Release Health Integration
**What:** Crash reporting with source maps for JS error debugging.
**When to use:** Every production app. Essential for release health monitoring.
**Example:**
```typescript
// App.tsx
// Source: https://github.com/getsentry/sentry-react-native

import * as Sentry from '@sentry/react-native';

Sentry.init({
  dsn: 'https://examplePublicKey@o0.ingest.sentry.io/0',

  // Performance monitoring
  tracesSampleRate: 0.2,  // 20% in production
  enableAutoPerformanceTracing: true,

  // Release health
  environment: __DEV__ ? 'development' : 'production',
  release: 'my-app@1.0.0+1',  // Match your app version

  // Native crash handling
  enableNative: true,
  enableNativeCrashHandling: true,
  enableNdk: true,  // Android NDK crashes

  // iOS specific
  enableAppHangTracking: true,
  appHangTimeoutInterval: 2,

  // Session replay (for debugging)
  replaysOnErrorSampleRate: 1.0,

  integrations: [
    Sentry.mobileReplayIntegration({
      maskAllText: true,
      maskAllImages: true,
    }),
  ],
});
```

### Pattern 6: Branch Protection Quality Gates
**What:** GitHub branch protection rules that block merge on CI failures.
**When to use:** Every project. Enforces CI as a gatekeeper.
**Configuration:**
```
Repository Settings > Branches > Branch protection rules > Add rule

Branch name pattern: main (or your default branch)

Required settings:
[x] Require a pull request before merging
    [x] Require approvals (1 minimum)
[x] Require status checks to pass before merging
    [x] Require branches to be up to date before merging
    Status checks:
    - quality (from pr-checks.yml)
    - danger (from pr-checks.yml)
[x] Require conversation resolution before merging
[ ] Do not allow bypassing the above settings (enable for strict enforcement)
```

### Anti-Patterns to Avoid
- **Skipping CI locally:** Always have pre-commit hooks; "it works on my machine" is not a defense.
- **All checks in one job:** Split into parallel jobs (lint, test, build) for faster feedback.
- **No caching:** Cache node_modules, Gradle, CocoaPods to avoid 10+ minute builds.
- **Secrets in code:** Use GitHub Secrets for API keys, never commit them.
- **Allowing bypass:** Keep "Do not allow bypassing" enabled; admins should follow rules too.

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Git hooks | Shell scripts in repo | Husky | Handles installation, cross-platform, integrates with package.json |
| Staged file linting | Custom git diff parsing | lint-staged | Handles edge cases (renames, binary files), parallel execution |
| PR feedback automation | Custom GitHub API scripts | Danger.js | Typed DSL, handles auth, CI provider abstraction |
| iOS code signing | Manual certificate management | Fastlane Match | Encrypted, shared across team, CI-ready |
| Source map upload | Manual curl scripts | Sentry Wizard / EAS | Integrated with build, handles versioning |
| Build caching | Custom cache scripts | actions/cache | Handles invalidation, cross-workflow, optimized storage |

**Key insight:** CI tooling has deep edge cases (platform differences, caching, authentication). Standard tools handle years of bug fixes; custom solutions will hit the same bugs.

## Common Pitfalls

### Pitfall 1: Pre-commit Hooks Not Installed
**What goes wrong:** Developer clones repo, makes changes, pushes without hooks ever running.
**Why it happens:** Husky requires `npm install` to set up hooks; some developers use `--ignore-scripts`.
**How to avoid:**
- Add `"prepare": "husky"` to package.json (Husky 9.x default)
- Document hook setup in README
- CI runs same checks as hooks, so issues are caught eventually
**Warning signs:** CI failing on linting that should have been caught locally.

### Pitfall 2: Slow CI Due to No Caching
**What goes wrong:** Every build takes 15-20 minutes, developers stop waiting for CI.
**Why it happens:** Installing node_modules, CocoaPods, Gradle from scratch each time.
**How to avoid:**
```yaml
# Cache node_modules
- uses: actions/cache@v4
  with:
    path: node_modules
    key: ${{ runner.os }}-node-${{ hashFiles('yarn.lock') }}

# Cache CocoaPods
- uses: actions/cache@v4
  with:
    path: ios/Pods
    key: ${{ runner.os }}-pods-${{ hashFiles('ios/Podfile.lock') }}

# Cache Gradle
- uses: actions/cache@v4
  with:
    path: |
      ~/.gradle/caches
      ~/.gradle/wrapper
    key: ${{ runner.os }}-gradle-${{ hashFiles('**/*.gradle*') }}
```
**Warning signs:** CI takes 15+ minutes; developers merge without waiting for green.

### Pitfall 3: Danger.js Token Permissions
**What goes wrong:** Danger fails with "Could not find GitHub token" or can't comment on PRs.
**Why it happens:** GITHUB_TOKEN needs write permissions for PR comments.
**How to avoid:**
```yaml
# Ensure workflow has write permissions
permissions:
  pull-requests: write
  contents: read
```
**Warning signs:** Danger job passes but no comments appear on PRs.

### Pitfall 4: Required Checks Not Found
**What goes wrong:** Branch protection says "Required check not found" and blocks all PRs.
**Why it happens:** Job name in workflow doesn't match required check name exactly.
**How to avoid:**
- Check names are job names from workflow files
- Workflow must have run successfully at least once on the protected branch
- Use exact job names, not workflow names
**Warning signs:** "Waiting for status to be reported" on PRs for checks that should exist.

### Pitfall 5: Preview Builds Without Signing
**What goes wrong:** iOS preview builds fail with code signing errors.
**Why it happens:** Ad-hoc/enterprise distribution requires proper provisioning profiles.
**How to avoid:**
- EAS handles this automatically with `distribution: "internal"`
- For Fastlane: set up Match with `adhoc` or `enterprise` type
- Register all tester UDIDs for ad-hoc distribution
**Warning signs:** "No signing certificate" or "provisioning profile" errors in CI.

### Pitfall 6: Sentry Source Maps Not Uploading
**What goes wrong:** JS errors show minified stack traces, unhelpful for debugging.
**Why it happens:** Source maps must be uploaded to Sentry with matching release version.
**How to avoid:**
```bash
# In CI after build
npx sentry-cli sourcemaps upload \
  --release my-app@1.0.0+1 \
  --dist 1 \
  ./dist
```
- Use Sentry Wizard during setup to configure this automatically
- Ensure release version in Sentry.init matches upload
**Warning signs:** Stack traces show line numbers like `bundle.js:1:12345`.

## Code Examples

### Complete GitHub Actions PR Workflow
```yaml
# .github/workflows/pr-checks.yml
# Source: Composite of patterns from React Native community, Context7 docs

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
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'yarn'
      - run: yarn install --frozen-lockfile
      - uses: actions/cache@v4
        with:
          path: node_modules
          key: ${{ runner.os }}-node-${{ hashFiles('yarn.lock') }}

  lint:
    needs: install
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/cache@v4
        with:
          path: node_modules
          key: ${{ runner.os }}-node-${{ hashFiles('yarn.lock') }}
      - run: yarn lint

  typecheck:
    needs: install
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/cache@v4
        with:
          path: node_modules
          key: ${{ runner.os }}-node-${{ hashFiles('yarn.lock') }}
      - run: yarn typecheck

  test:
    needs: install
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/cache@v4
        with:
          path: node_modules
          key: ${{ runner.os }}-node-${{ hashFiles('yarn.lock') }}
      - run: yarn test --coverage --ci
      - uses: codecov/codecov-action@v4
        if: always()

  danger:
    needs: install
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/cache@v4
        with:
          path: node_modules
          key: ${{ runner.os }}-node-${{ hashFiles('yarn.lock') }}
      - run: yarn danger ci
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### Complete Dangerfile with All Checks
```typescript
// dangerfile.ts
// Source: https://danger.systems/js/, React Native patterns

import { danger, warn, fail, message } from 'danger';

const { pr, commits } = danger.github;
const modifiedFiles = danger.git.modified_files;
const createdFiles = danger.git.created_files;
const allChangedFiles = [...modifiedFiles, ...createdFiles];

// 1. PR Size Warning
const BIG_PR_THRESHOLD = 500;
const HUGE_PR_THRESHOLD = 1000;
const linesChanged = pr.additions + pr.deletions;

if (linesChanged > HUGE_PR_THRESHOLD) {
  fail(`This PR is huge (${linesChanged} lines). Please split into smaller PRs.`);
} else if (linesChanged > BIG_PR_THRESHOLD) {
  warn(`This PR is large (${linesChanged} lines). Consider splitting for easier review.`);
}

// 2. Test Coverage Check
const srcFiles = allChangedFiles.filter(f =>
  f.startsWith('src/') &&
  !f.includes('.test.') &&
  !f.includes('.spec.') &&
  (f.endsWith('.ts') || f.endsWith('.tsx'))
);
const testFiles = allChangedFiles.filter(f =>
  f.includes('.test.') || f.includes('.spec.')
);

if (srcFiles.length > 0 && testFiles.length === 0) {
  warn('Source files changed without test updates. Please add or update tests.');
}

// 3. Changelog Reminder
const hasChangelog = modifiedFiles.includes('CHANGELOG.md');
const isTrivial = (pr.body + pr.title).toLowerCase().includes('#trivial');
const isDocs = srcFiles.length === 0 && allChangedFiles.every(f =>
  f.endsWith('.md') || f.startsWith('.github/')
);

if (!hasChangelog && !isTrivial && !isDocs) {
  warn('Please add a CHANGELOG.md entry, or add #trivial to skip.');
}

// 4. PR Description Quality
if (!pr.body || pr.body.length < 50) {
  warn('Please provide a detailed PR description explaining what and why.');
}

// 5. WIP Check
if (pr.title.includes('WIP') || pr.title.includes('[WIP]')) {
  fail('This PR is marked as Work In Progress and cannot be merged.');
}

// 6. Console.log Detection
const jsFiles = allChangedFiles.filter(f =>
  f.endsWith('.ts') || f.endsWith('.tsx') || f.endsWith('.js')
);
// Note: This requires diff inspection which may need additional setup
// Consider using eslint no-console rule instead

// 7. Lockfile Check
const hasLockfileChange = modifiedFiles.includes('yarn.lock') ||
                          modifiedFiles.includes('package-lock.json');
const hasPackageJsonChange = modifiedFiles.includes('package.json');

if (hasPackageJsonChange && !hasLockfileChange) {
  warn('package.json changed but lockfile did not. Did you forget to run install?');
}
```

### Fastlane iOS Beta Lane
```ruby
# fastlane/Fastfile
# Source: https://docs.fastlane.tools/, Context7 verified

default_platform(:ios)

platform :ios do
  desc "Build and upload to Firebase App Distribution"
  lane :preview do
    setup_ci if ENV['CI']

    # Sync signing certificates
    match(type: 'adhoc', readonly: true)

    # Build the app
    build_app(
      scheme: "MyApp",
      export_method: "ad-hoc",
      output_directory: "./build",
      output_name: "MyApp.ipa"
    )

    # Upload to Firebase App Distribution
    firebase_app_distribution(
      app: ENV['FIREBASE_APP_ID'],
      groups: "internal-testers",
      release_notes: "PR ##{ENV['PR_NUMBER']}: #{ENV['PR_TITLE']}"
    )
  end

  desc "Build and upload to TestFlight"
  lane :beta do
    setup_ci if ENV['CI']
    match(type: 'appstore', readonly: true)
    build_app(scheme: "MyApp")
    upload_to_testflight(skip_waiting_for_build_processing: true)
  end
end

platform :android do
  desc "Build APK for internal distribution"
  lane :preview do
    gradle(
      task: "assemble",
      build_type: "Release",
      project_dir: "./android"
    )

    firebase_app_distribution(
      app: ENV['FIREBASE_ANDROID_APP_ID'],
      groups: "internal-testers",
      android_artifact_path: "./android/app/build/outputs/apk/release/app-release.apk"
    )
  end
end
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| App Center builds | EAS Build or Fastlane + self-hosted | 2025 (App Center shutdown) | Must migrate; App Center is deprecated |
| Husky 4.x with .huskyrc | Husky 9.x with .husky/ directory | 2023 | Simpler setup, native speed |
| .eslintrc.json | eslint.config.js (flat config) | 2024 | Better performance, TypeScript native |
| Manual iOS signing | Fastlane Match or EAS managed | Established | No more certificate chaos |
| Crashlytics for RN | Sentry for RN | Ongoing | Sentry has source map support, Crashlytics doesn't |

**Deprecated/outdated:**
- **App Center:** Shut down 2025. Migrate to EAS, Firebase App Distribution, or Buildstash.
- **Husky 4.x:** Old config format. Upgrade to 9.x with `.husky/` directory.
- **CodePush:** Shut down March 2025 with App Center. Use EAS Updates or custom solution.
- **Travis CI:** Less common for RN; GitHub Actions is now standard.

## Open Questions

1. **EAS vs Fastlane for Bare RN Projects**
   - What we know: EAS supports bare projects via `expo prebuild`; Fastlane is more flexible
   - What's unclear: Team's current build setup and signing configuration
   - Recommendation: Audit current setup in Phase 2 planning; choose based on existing infra

2. **Sentry vs Existing Crashlytics Setup**
   - What we know: Sentry is better for RN; migration requires setup effort
   - What's unclear: Current Crashlytics/Bugsnag usage and dashboards
   - Recommendation: CI-05 should assess current setup before recommending migration

3. **Preview Build Trigger Strategy**
   - What we know: Can trigger on PR labels, comments, or all PRs
   - What's unclear: Build costs and how frequently QE needs previews
   - Recommendation: Start with label-triggered (`needs-preview`) to control costs

## Sources

### Primary (HIGH confidence)
- [Husky Documentation](https://typicode.github.io/husky/) - Context7 /typicode/husky - Setup, configuration, lint-staged integration
- [Danger.js Documentation](https://danger.systems/js/) - Context7 /websites/danger_systems_js - PR automation, GitHub Actions setup
- [Fastlane Documentation](https://docs.fastlane.tools/) - Context7 /fastlane/docs - iOS/Android build automation, CI integration
- [EAS Build Documentation](https://docs.expo.dev/build/) - Context7 /websites/expo_dev - Preview builds, internal distribution
- [Sentry React Native SDK](https://github.com/getsentry/sentry-react-native) - Context7 /getsentry/sentry-react-native - Crash reporting, source maps

### Secondary (MEDIUM confidence)
- [GitHub Actions Branch Protection](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) - Status checks, quality gates
- [React Native CI/CD Best Practices](https://blog.logrocket.com/react-native-ci-cd-using-github-actions/) - Community patterns
- [App Center Alternatives 2026](https://dev.to/r0bbie/app-center-alternatives-for-mobile-beta-distribution-in-2026-565) - Migration options after App Center shutdown
- [Sentry vs Crashlytics Comparison](https://sentry.io/from/crashlytics/) - Feature comparison for RN

### Tertiary (LOW confidence)
- Community blog posts on lint-staged configuration patterns
- NPM trends for React Native crash reporting libraries

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Well-documented tools with official documentation in Context7
- Architecture: HIGH - Patterns verified across multiple sources (Danger.js, Fastlane, EAS docs)
- Pitfalls: HIGH - Common issues documented in official troubleshooting guides
- Preview builds: MEDIUM - Depends on team's Expo vs bare RN setup
- Release health: HIGH - Sentry is clear leader for RN based on npm trends and feature comparison

**Research date:** 2026-02-07
**Valid until:** 2026-03-07 (30 days - CI tooling is relatively stable)
