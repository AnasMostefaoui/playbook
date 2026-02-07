# Local Quality Gates with lint-staged

Local quality gates run on every commit, catching issues before they reach CI. This document covers lint-staged configuration to run ESLint and Prettier on staged files only.

## Overview

### What Runs Locally Before Commit

When you commit code, lint-staged runs these checks on staged files:

1. **ESLint with --fix:** Lints TypeScript/JavaScript files, auto-fixes simple issues
2. **Prettier with --write:** Formats all supported file types

### Why lint-staged

lint-staged processes only files in the git staging area:

- **Fast:** Only checks files you're committing, not the entire codebase
- **Relevant:** Only shows errors for code you're changing
- **Auto-fix:** Automatically fixes issues and re-stages the files
- **Consistent:** Same rules as CI, but earlier feedback

### How It Works

```
git add src/MyComponent.tsx
       |
       v
git commit
       |
       v
lint-staged detects staged files:
  - src/MyComponent.tsx
       |
       v
Runs configured commands:
  - eslint --fix --cache src/MyComponent.tsx
  - prettier --write src/MyComponent.tsx
       |
       v
Re-stages any auto-fixed files
       |
       v
Commit succeeds (if no errors)
```

## lint-staged Configuration

### Configuration in package.json (Recommended)

Add the `lint-staged` key to your `package.json`:

```json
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

### Alternative: .lintstagedrc Configuration

For larger configs, use a separate file `.lintstagedrc.json`:

```json
{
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
```

Or `.lintstagedrc.js` for dynamic configuration:

```javascript
module.exports = {
  '*.{ts,tsx}': ['eslint --fix --cache', 'prettier --write'],
  '*.{js,jsx}': ['eslint --fix --cache', 'prettier --write'],
  '*.{json,md,yml,yaml}': ['prettier --write'],
};
```

## ESLint with --fix

### What --fix Does

The `--fix` flag automatically corrects issues that have safe fixes:

**Auto-fixed by ESLint:**
- Missing semicolons (if required by config)
- Unused imports (with appropriate plugin)
- Incorrect spacing/indentation (style rules)
- Quote style (single vs double)
- Trailing commas

**Not auto-fixed (will fail the commit):**
- Unused variables
- Type errors (if using @typescript-eslint)
- Logic errors
- Missing dependencies in hooks (React hooks rules)

### The --cache Flag

The `--cache` flag speeds up subsequent runs:

```json
"*.{ts,tsx}": ["eslint --fix --cache"]
```

How it works:
- Creates `.eslintcache` file in project root
- Skips files that haven't changed since last lint
- Significantly faster on large codebases

**Tip:** Add `.eslintcache` to `.gitignore`:

```
# .gitignore
.eslintcache
```

### ESLint Order Matters

ESLint should run before Prettier:

```json
"*.{ts,tsx}": [
  "eslint --fix --cache",  // First: fix code issues
  "prettier --write"        // Second: format the result
]
```

Why: ESLint may add/remove code (like imports), then Prettier formats the final result.

## Prettier Integration

### What --write Does

The `--write` flag formats files in place:

```json
"*.{json,md,yml,yaml}": ["prettier --write"]
```

Prettier automatically:
- Fixes line lengths
- Normalizes quotes
- Adds/removes trailing commas
- Fixes indentation
- Normalizes line endings

### Supported File Types

Configure Prettier for all file types it supports:

| Pattern | Files |
|---------|-------|
| `*.{ts,tsx}` | TypeScript files |
| `*.{js,jsx}` | JavaScript files |
| `*.json` | JSON configuration files |
| `*.md` | Markdown documentation |
| `*.{yml,yaml}` | YAML configuration (GitHub Actions, etc.) |
| `*.css` | CSS stylesheets |
| `*.scss` | SCSS stylesheets |
| `*.html` | HTML files |

### Prettier After ESLint

Running Prettier after ESLint ensures:
- No conflicts between ESLint style rules and Prettier
- Final output is consistently formatted
- ESLint style rules can be disabled (Prettier handles formatting)

## File Type Patterns

### Glob Pattern Syntax

lint-staged uses minimatch for glob patterns:

| Pattern | Matches |
|---------|---------|
| `*.ts` | TypeScript files in root only |
| `**/*.ts` | TypeScript files in any directory |
| `*.{ts,tsx}` | .ts and .tsx files |
| `src/**/*.ts` | TypeScript files under src/ |

**Recommendation:** Use `*.{ts,tsx}` without `**/` prefix. lint-staged applies patterns to the actual staged file paths.

### Be Explicit About File Types

Don't use catch-all patterns:

```json
// Bad: too broad, may process unexpected files
"*": ["prettier --write"]

// Good: explicit file types
"*.{ts,tsx,js,jsx,json,md,yml,yaml}": ["prettier --write"]
```

Why: Explicit patterns prevent processing binary files, generated files, or files Prettier doesn't support.

### TypeScript vs JavaScript

If your codebase has both:

```json
{
  "*.{ts,tsx}": [
    "eslint --fix --cache",
    "prettier --write"
  ],
  "*.{js,jsx}": [
    "eslint --fix --cache",
    "prettier --write"
  ]
}
```

If TypeScript only (most React Native projects):

```json
{
  "*.{ts,tsx}": [
    "eslint --fix --cache",
    "prettier --write"
  ],
  "*.{json,md,yml,yaml}": [
    "prettier --write"
  ]
}
```

## Staged Files Only

### How lint-staged Detects Staged Files

lint-staged uses `git diff --staged --name-only` to find staged files, then:

1. Filters files by configured patterns
2. Runs configured commands with matching files as arguments
3. Re-stages any files modified by --fix/--write

### Modified but Unstaged Files

Files you've modified but not staged are ignored:

```bash
# Modified file.ts (not staged)
# Staged other.ts

git commit -m "feat: add other"
# lint-staged only processes other.ts
```

This is intentional: only check what you're committing.

### Partially Staged Files

If you've staged only some changes from a file:

```bash
git add -p src/Component.tsx  # Stage partial changes
```

lint-staged handles this correctly:
1. Stashes unstaged changes
2. Runs linters on staged version
3. Applies fixes
4. Restores unstaged changes

## CI Consistency

### Local Mirrors CI

Your local lint-staged config should run the same ESLint and Prettier as CI:

| Local (lint-staged) | CI (GitHub Actions) |
|---------------------|---------------------|
| `eslint --fix --cache` | `eslint` (no --fix) |
| `prettier --write` | `prettier --check` |

**Key difference:** Local uses `--fix`/`--write` (auto-fix), CI uses check-only mode (fails on issues).

### Same Configuration Files

Both environments use:
- Same `.eslintrc.js` or `eslint.config.js`
- Same `.prettierrc`
- Same `.prettierignore`

If it passes locally, it should pass CI.

### When Local and CI Diverge

If CI fails but local passed, check:

1. **ESLint version mismatch:** Lock versions in package.json
2. **Missing cache clear:** Delete `.eslintcache` and retry
3. **Different Node version:** Match local Node version to CI

## Performance Tips

### Use --cache for ESLint

Always include `--cache`:

```json
"*.{ts,tsx}": ["eslint --fix --cache"]
```

Performance impact on a 500-file codebase:
- Without cache: ~15 seconds
- With cache: ~2 seconds (after first run)

### Keep lint-staged Config Minimal

Only include essential checks:

```json
// Good: fast essential checks
{
  "*.{ts,tsx}": ["eslint --fix --cache", "prettier --write"],
  "*.{json,md}": ["prettier --write"]
}

// Bad: too many slow tools
{
  "*.{ts,tsx}": [
    "eslint --fix",
    "prettier --write",
    "tsc --noEmit",      // Too slow for pre-commit
    "jest --findRelatedTests"  // Too slow for pre-commit
  ]
}
```

### Avoid Running Tests in Pre-Commit

Tests are too slow for pre-commit:

```json
// Don't do this
"*.{ts,tsx}": ["jest --findRelatedTests"]
```

Instead:
- Run tests manually before push: `npm test`
- Or use pre-push hook: `.husky/pre-push`
- Or rely on CI (recommended for slow tests)

### Parallel Execution

lint-staged runs commands in parallel by default for different file patterns:

```json
{
  "*.{ts,tsx}": ["eslint --fix"],     // Runs in parallel
  "*.{json,md}": ["prettier --write"]  // Runs in parallel
}
```

Commands within the same pattern run sequentially (ESLint before Prettier).

## Complete Configuration Example

### package.json

```json
{
  "name": "my-react-native-app",
  "scripts": {
    "prepare": "husky",
    "lint": "eslint . --cache",
    "lint:fix": "eslint . --fix --cache",
    "format": "prettier --write .",
    "format:check": "prettier --check ."
  },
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
  },
  "devDependencies": {
    "eslint": "^9.0.0",
    "husky": "^9.0.0",
    "lint-staged": "^15.0.0",
    "prettier": "^3.0.0"
  }
}
```

### .gitignore additions

```
# ESLint cache
.eslintcache
```

## Related Documentation

- [Pre-Commit Hooks](./pre-commit-hooks.md) - Husky setup that runs lint-staged
- [CI Quality Gates](./ci-quality-gates.md) - GitHub Actions workflow that mirrors local checks
