# Pre-Commit Hooks with Husky

Pre-commit hooks catch issues at commit time, before they reach CI. This document covers setting up Husky 9.x with lint-staged for fast, local quality gates.

## Overview

### Why Pre-Commit Hooks Matter

Pre-commit hooks enforce quality at the earliest possible point in the development cycle:

- **Shift-left:** Catch lint errors, type issues, and formatting problems at commit time, not 10 minutes later in CI
- **Consistent quality:** Same rules apply regardless of IDE setup, ensuring all committed code meets standards
- **Faster feedback:** Instant local feedback vs waiting for CI round-trip
- **"Works on my machine" prevention:** Hooks run the same checks everywhere, reducing integration surprises

### The Hook Strategy

```
Developer writes code
       |
       v
  git commit
       |
       v
  [pre-commit hook] --> lint-staged --> ESLint + Prettier on staged files
       |
       v
  [commit-msg hook] --> commitlint (optional, for conventional commits)
       |
       v
  Commit created
       |
       v
  git push
       |
       v
  [pre-push hook] --> full test suite (optional)
       |
       v
  Code reaches CI
```

## Husky 9.x Setup

### Installation

Install Husky and lint-staged:

```bash
npm install --save-dev husky lint-staged
```

Initialize Husky:

```bash
npx husky init
```

This command:
1. Creates the `.husky/` directory
2. Creates a sample `.husky/pre-commit` file
3. Adds the `prepare` script to `package.json`

### The prepare Script

Husky adds this script to your `package.json`:

```json
{
  "scripts": {
    "prepare": "husky"
  }
}
```

The `prepare` script runs automatically after `npm install`, ensuring hooks are set up for every developer who clones the repo.

**Important:** If using npm, the `prepare` script works automatically. With some package managers or CI environments, you may need to ensure `npm install` runs without `--ignore-scripts`.

## Pre-Commit Hook

The pre-commit hook runs lint-staged to check only the files you're committing.

### Creating the Hook

Create or update `.husky/pre-commit`:

```bash
#!/usr/bin/env sh

npx lint-staged
```

Or via command line:

```bash
echo "npx lint-staged" > .husky/pre-commit
```

### Why lint-staged

lint-staged processes only staged files, making pre-commit hooks fast:

- **Speed:** Only lints files you're committing, not the entire codebase
- **Relevance:** Only shows errors for code you're changing
- **Auto-fix:** Automatically fixes issues and re-stages the files

See [local-quality-gates.md](./local-quality-gates.md) for complete lint-staged configuration.

## Commit-Msg Hook (Optional)

For teams using conventional commits (for automatic changelog generation, semantic versioning).

### Installation

```bash
npm install --save-dev @commitlint/cli @commitlint/config-conventional
```

### Configuration

Create `commitlint.config.js` in your project root:

```javascript
module.exports = {
  extends: ['@commitlint/config-conventional'],
};
```

### Creating the Hook

Create `.husky/commit-msg`:

```bash
#!/usr/bin/env sh

npx --no -- commitlint --edit "$1"
```

This validates commit messages against the conventional commits format:

```
type(scope): description

[optional body]

[optional footer(s)]
```

**When to use:** If your project generates changelogs from commits or uses semantic-release.

## Pre-Push Hook (Optional)

Run the full test suite before pushing to remote.

### Creating the Hook

Create `.husky/pre-push`:

```bash
#!/usr/bin/env sh

npm test
```

### When to Use

- Tests are fast (< 30 seconds total)
- You want to prevent broken tests from reaching CI
- Team prefers catching test failures before push

### When to Skip

- Tests are slow (> 30 seconds)
- CI runs tests anyway
- You prefer faster local workflow with CI as the test gate

**Recommendation:** For most React Native projects, skip pre-push hooks and let CI run tests. Native build tests can take minutes, slowing down development.

## Hook File Structure

After setup, your `.husky/` directory should look like:

```
.husky/
├── pre-commit     # Required: runs lint-staged
├── commit-msg     # Optional: validates commit messages
└── pre-push       # Optional: runs full test suite
```

All files should be committed to version control so all developers get the same hooks.

## Troubleshooting

### Hooks Not Running

**Symptom:** Commits succeed without running lint checks.

**Causes and fixes:**

1. **Hooks not installed:** Run `npx husky` or `npm install`
2. **Missing prepare script:** Ensure `"prepare": "husky"` is in package.json
3. **Installed with --ignore-scripts:** Re-run `npm install` without that flag
4. **Wrong directory:** Ensure you're in the repo root when committing

### Permission Issues

**Symptom:** Error like "permission denied" when running hook.

**Fix:**

```bash
chmod +x .husky/pre-commit
chmod +x .husky/commit-msg
chmod +x .husky/pre-push
```

### Bypassing Hooks

When you need to skip hooks (use sparingly):

```bash
git commit --no-verify -m "emergency fix"
git push --no-verify
```

**Warning:** This defeats the purpose of hooks. Use only for genuine emergencies. CI will still catch issues.

### Hooks Don't Run in CI

This is expected and correct behavior. CI runners typically:
- Clone the repo fresh (no local Git hooks)
- Run their own lint/test commands in the workflow

Husky detects CI environments and skips installation, avoiding redundant checks.

### Hook Runs But Changes Aren't Staged

**Symptom:** lint-staged fixes files but changes aren't in the commit.

**Cause:** This shouldn't happen with lint-staged 15.x which auto-stages fixes.

**Fix:** Ensure lint-staged version 15.x or higher.

## Migration from Husky 4.x

If upgrading from Husky 4.x, the configuration format has changed significantly.

### Old Format (Husky 4.x)

Configuration in `.huskyrc`, `.huskyrc.json`, or `package.json`:

```json
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged",
      "commit-msg": "commitlint -E HUSKY_GIT_PARAMS"
    }
  }
}
```

### New Format (Husky 9.x)

Configuration in `.husky/` directory with shell scripts:

```
.husky/
├── pre-commit     # Contains: npx lint-staged
└── commit-msg     # Contains: npx --no -- commitlint --edit "$1"
```

### Migration Steps

1. Remove old configuration:
   ```bash
   # Delete old config files
   rm .huskyrc .huskyrc.json .huskyrc.js 2>/dev/null

   # Remove husky key from package.json if present
   ```

2. Upgrade Husky:
   ```bash
   npm install --save-dev husky@latest
   ```

3. Initialize new format:
   ```bash
   npx husky init
   ```

4. Create hook files:
   ```bash
   echo "npx lint-staged" > .husky/pre-commit
   echo 'npx --no -- commitlint --edit "$1"' > .husky/commit-msg
   ```

5. Remove `HUSKY_GIT_PARAMS` usage:
   - Old: `commitlint -E HUSKY_GIT_PARAMS`
   - New: `commitlint --edit "$1"`

6. Verify:
   ```bash
   git add . && git commit -m "test: migration verification"
   ```

## Quick Reference

### Minimum Setup (Most Projects)

```bash
# Install
npm install --save-dev husky lint-staged

# Initialize
npx husky init

# Configure pre-commit
echo "npx lint-staged" > .husky/pre-commit

# Configure lint-staged in package.json (see local-quality-gates.md)
```

### Full Setup (With Commit Linting)

```bash
# Install all tools
npm install --save-dev husky lint-staged @commitlint/cli @commitlint/config-conventional

# Initialize Husky
npx husky init

# Create hooks
echo "npx lint-staged" > .husky/pre-commit
echo 'npx --no -- commitlint --edit "$1"' > .husky/commit-msg

# Create commitlint config
echo "module.exports = { extends: ['@commitlint/config-conventional'] };" > commitlint.config.js
```

## Related Documentation

- [Local Quality Gates](./local-quality-gates.md) - lint-staged configuration for ESLint and Prettier
- [CI Quality Gates](./ci-quality-gates.md) - GitHub Actions workflow that mirrors local checks
