# Conventional Commits

Conventional Commits is a specification for writing standardized commit messages. Our project uses this format to enable automatic changelog generation and semantic versioning.

## Commit Format

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Structure

| Part | Required | Description |
|------|----------|-------------|
| **type** | Yes | Category of change (feat, fix, docs, etc.) |
| **scope** | No | Component or module affected (auth, video, api) |
| **description** | Yes | Short summary in imperative mood, lowercase |
| **body** | No | Detailed explanation of what and why |
| **footer** | No | Breaking changes, issue references |

## Types

| Type | Description | Changelog Section | Version Bump |
|------|-------------|-------------------|--------------|
| **feat** | New feature | Added | MINOR |
| **fix** | Bug fix | Fixed | PATCH |
| **docs** | Documentation only | - | None |
| **style** | Formatting (no logic change) | - | None |
| **refactor** | Code change (no new feature or fix) | - | None |
| **perf** | Performance improvement | Changed | PATCH |
| **test** | Adding/updating tests | - | None |
| **chore** | Build process, dependencies | - | None |
| **ci** | CI configuration changes | - | None |
| **revert** | Revert previous commit | - | None |

## Breaking Changes

Breaking changes trigger a MAJOR version bump and must be clearly marked.

### Option 1: Append ! after type

```
feat!: remove deprecated payment API

The old /api/v1/payment endpoint has been removed.
Use /api/v2/payments instead.
```

### Option 2: Add BREAKING CHANGE footer

```
feat(api): add new authentication flow

BREAKING CHANGE: The login endpoint now requires MFA token.
Clients must update to pass the mfa_token parameter.
```

Both approaches are valid. Use the `!` for simple breaking changes and the footer when you need to explain the impact in detail.

## Examples

### Feature

```
feat(auth): add biometric login option

Add support for Face ID and Touch ID authentication on iOS devices.
Falls back to PIN entry when biometrics unavailable.

Closes #234
```

### Bug Fix

```
fix(video): resolve playback stutter on low memory devices

The video buffer size was too large for devices with less than 2GB RAM.
Reduced buffer from 30s to 10s when available memory is low.

Fixes #456
```

### Documentation

```
docs: update API reference for FeatureFlagService

Add examples for getValue<T>() method and document
the source priority order.
```

### Refactor

```
refactor(player): extract strategy pattern for video backends

Move provider-specific logic from VideoPlayer into separate
strategy classes (BrightcoveStrategy, YouTubeStrategy).

No functional changes - pure code organization.
```

### Performance

```
perf(list): virtualize article list rendering

Replace FlatList with FlashList for 60fps scrolling.
Reduces memory usage by 40% on long article lists.
```

### Test

```
test(auth): add unit tests for biometric fallback

Cover scenarios:
- Biometrics available and successful
- Biometrics available but failed
- Biometrics unavailable (falls back to PIN)
```

### Chore

```
chore(deps): update React Native to 0.73

Update RN and related dependencies for iOS 17 support.
No application code changes required.
```

### CI

```
ci: add preview build workflow for labeled PRs

Trigger Expo preview builds when 'needs-preview' label
is added to a pull request.
```

### Revert

```
revert: revert "feat(video): add picture-in-picture support"

This reverts commit a1b2c3d.

PiP causing crashes on Android 12 devices. Reverting until
root cause is identified.
```

## Scopes

Use lowercase scopes that identify the affected module:

| Scope | Usage |
|-------|-------|
| `auth` | Authentication, login, sessions |
| `video` | Video player, streaming |
| `player` | Media playback components |
| `api` | API clients, endpoints |
| `ui` | General UI components |
| `nav` | Navigation, routing |
| `flags` | Feature flag system |
| `deps` | Dependencies updates |

Scopes are optional but encouraged for clarity.

## Rules Enforced

Our commitlint configuration enforces these rules:

| Rule | Setting | Example |
|------|---------|---------|
| Type must be valid | Required | `feat`, `fix`, etc. |
| Scope must be lowercase | Required | `auth` not `Auth` |
| Subject must be lowercase | Required | `add feature` not `Add feature` |
| Subject max length | 72 chars | Keep it concise |
| Body line max length | 100 chars | Wrap long explanations |

## Validation

Commits are validated locally via Husky pre-commit hooks:

```bash
# Valid - will succeed
git commit -m "feat(auth): add password reset flow"

# Invalid - will be rejected
git commit -m "Added password reset"
# Error: subject may not be empty
# Error: type may not be empty

git commit -m "FEAT: Add password reset"
# Error: type must be lower-case
# Error: subject must be lower-case
```

To test a commit message before committing:

```bash
echo "feat(auth): add password reset" | npx commitlint
```

## Changelog Integration

Conventional commits enable automatic changelog generation:

```markdown
# Changelog

## [1.5.0] - 2026-02-07

### Added
- feat(auth): add biometric login option (#234)
- feat(video): add picture-in-picture support (#245)

### Fixed
- fix(video): resolve playback stutter on low memory devices (#456)
- fix(auth): handle expired refresh tokens (#467)

### Changed
- perf(list): virtualize article list rendering (#478)
```

The changelog is generated from commit messages during the release process.

## Related Documentation

- [Small PR Guidelines](./small-pr-guidelines.md) - Keep PRs focused
- [Definition of Done](./definition-of-done.md) - Completion checklist
- [commitlint Configuration](../../commitlint.config.js) - Enforcement rules
