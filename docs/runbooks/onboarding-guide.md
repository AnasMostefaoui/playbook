# Developer Onboarding Guide

Get from zero to your first PR in under 1 hour.

## Overview

This guide walks you through setting up your development environment and making your first contribution. Each step includes time estimates and verification commands so you know when you've succeeded.

**Total Time:** ~55 minutes (assumes prerequisites are installed)

## Prerequisites (Before Day 1)

Complete these before your first day to avoid delays:

- [ ] **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- [ ] **Xcode** (v15+) - Mac App Store (iOS development)
- [ ] **Android Studio** (Hedgehog+) - [Download](https://developer.android.com/studio) (Android development)
- [ ] **Git** configured with SSH keys - [GitHub SSH Setup](https://docs.github.com/en/authentication/connecting-to-github-with-ssh)
- [ ] **Repository access** - Request from team lead if needed

**Verify prerequisites:**

```bash
node --version    # Should show v18.x or higher
git --version     # Should show 2.x
xcode-select -p   # Should show Xcode path (macOS)
```

## Day 1: Environment Setup (Target: 55 minutes)

### Step 1: Clone Repository (5 min)

```bash
git clone git@github.com:AJAMediaGroup/ump.git
cd ump
```

**Verification:**

```bash
ls -la
```

Expected output includes: `package.json`, `src/`, `ios/`, `android/`

### Step 2: Install Dependencies (10 min)

```bash
npm install
```

**Verification:**

```bash
ls node_modules | head -5
```

Expected output: Multiple directories listed (confirms `node_modules/` was created)

No errors in npm install output.

### Step 3: iOS Setup (15 min)

Install CocoaPods dependencies:

```bash
cd ios && pod install && cd ..
```

**Verification:**

```bash
ls ios/Pods | head -3
```

Expected output: Multiple pod directories listed (confirms `ios/Pods/` was created)

**Troubleshooting:**

| Issue | Solution |
|-------|----------|
| `pod: command not found` | Install CocoaPods: `sudo gem install cocoapods` |
| `pod install` fails with repo errors | Run `pod repo update` first |
| M1/M2 architecture issues | Run with Rosetta: `arch -x86_64 pod install` |

### Step 4: Android Setup (10 min)

Ensure Android SDK is configured:

```bash
echo $ANDROID_HOME
```

Expected output: Path to Android SDK (e.g., `/Users/yourname/Library/Android/sdk`)

If not set, add to your shell profile (`~/.zshrc` or `~/.bashrc`):

```bash
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

**Verification:**

```bash
adb devices
```

Expected output: `List of devices attached` (may be empty if no emulator running)

**Troubleshooting:**

| Issue | Solution |
|-------|----------|
| `adb: command not found` | Add Android platform-tools to PATH (see above) |
| `ANDROID_HOME not set` | Set in shell profile and restart terminal |
| Emulator won't start | Open Android Studio > AVD Manager > Create device |

### Step 5: Run Application (10 min)

Start the Metro bundler and launch the app:

**iOS:**

```bash
npm run ios
```

**Android:**

```bash
npm run android
```

**Verification:**

- Simulator/emulator launches
- App loads without red error screen
- You can interact with the app UI

**Troubleshooting:**

| Issue | Solution |
|-------|----------|
| Metro bundler port conflict | Kill process: `lsof -ti:8081 \| xargs kill` |
| iOS build fails | Try `cd ios && xcodebuild clean && cd ..` then retry |
| Android build fails | Try `cd android && ./gradlew clean && cd ..` then retry |
| "Unable to find device" | Start simulator manually first |

### Step 6: Run Tests (5 min)

Verify the test suite runs correctly:

```bash
npm test
```

**Verification:**

- Tests complete without failures
- Coverage report displays (if configured)

Expected output includes: `Tests: X passed` with no failures.

### Step 7: First Commit Workflow (5 min)

Verify your local development workflow works:

```bash
# Create a test branch
git checkout -b test/onboarding-verification

# Make a trivial change (e.g., add a comment)
echo "// Onboarding test" >> src/App.tsx

# Stage and attempt commit
git add src/App.tsx
git commit -m "test: verify onboarding setup"
```

**Verification:**

Pre-commit hooks run:
- Lint check executes
- Type check executes
- Commit succeeds (or shows specific lint errors to fix)

**Cleanup:**

```bash
# Discard the test branch
git checkout main
git branch -D test/onboarding-verification
git checkout -- src/App.tsx
```

## Your First PR

Now that your environment is set up, here's the workflow for your first real contribution.

### Workflow

1. **Create a branch** from `main`:
   ```bash
   git checkout main
   git pull origin main
   git checkout -b feature/TICKET-123-your-description
   ```

2. **Make changes** in small, focused commits

3. **Commit** using conventional commit format:
   ```bash
   git commit -m "feat(scope): description of change"
   ```
   See: [Conventional Commits Guide](../../playbook/developer-workflow/conventional-commits.md)

4. **Push and open PR**:
   ```bash
   git push -u origin feature/TICKET-123-your-description
   ```
   Then open PR in GitHub

5. **Address review feedback** within 24 hours

6. **Merge** within 2 days of opening

See: [PR Review Process](../../playbook/developer-workflow/pr-review-process.md)

### PR Guidelines

- Keep PRs under 400 lines when possible
- Fill out the PR template completely
- Ensure CI passes before requesting review
- Respond to feedback promptly

## Deep Dives (Day 2-5)

After setup is complete, explore these topics based on your work area:

| Topic | When to Read | Link |
|-------|--------------|------|
| Feature Flags | Before adding new features | [Feature Flags](../../playbook/feature-flags/index.md) |
| Testing | Before writing tests | [Test Levels](../../playbook/quality-engineering/test-levels.md) |
| Release Process | Before release week | [Release Train](../../playbook/trunk-based-development/release-train.md) |
| Code Review | Before first PR review | [PR Review Process](../../playbook/developer-workflow/pr-review-process.md) |
| Pre-commit Hooks | To understand local tooling | [Pre-commit Hooks](../../playbook/ci-pipeline/pre-commit-hooks.md) |

## Getting Help

- **Slack:** #mobile-team for questions
- **Code Owners:** See `CODEOWNERS` file for module experts
- **Playbook:** Browse `playbook/` for process documentation
- **This Guide:** File issues if steps are outdated

## Troubleshooting Summary

| Issue | Solution |
|-------|----------|
| `pod install` fails | Run `pod repo update` first |
| Metro bundler port conflict | Kill process: `lsof -ti:8081 \| xargs kill` |
| Android build fails | Verify `ANDROID_HOME` is set correctly |
| Hooks not running | Run `npm install` to reinstall Husky |
| Tests fail on first run | Pull latest `main` and reinstall dependencies |
| Permission denied on hooks | Run `chmod +x .husky/*` |

---

**Time Check:** If you completed all steps, you should have spent approximately 55 minutes. If it took longer, please let the team know so we can update this guide.
