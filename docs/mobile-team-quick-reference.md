# Mobile Team Quick Reference

> Print this page and keep it at your desk

---

## Branching

```
feature/{TICKET}-{description}    ← New features
bugfix/{TICKET}-{description}     ← Bug fixes
hotfix/{TICKET}-{description}     ← Production emergencies
```

**Branch lifetime:** Same day or next day (max 48 hours)

---

## Commits

```
feat(video): add playback speed selector
fix(auth): resolve token refresh race condition
refactor(payments): extract billing service
```

| Type | When to Use |
|------|-------------|
| `feat` | New feature |
| `fix` | Bug fix |
| `refactor` | Code change (no new feature or fix) |
| `test` | Adding tests |
| `docs` | Documentation only |
| `chore` | Build, config, tooling |

**Rules:** lowercase, no period, max 72 chars

---

## Pull Requests

### Size Targets

| Size | Lines | Guidance |
|------|-------|----------|
| XS | < 50 | Ideal |
| S | 50-200 | Good |
| M | 200-400 | Acceptable |
| L | 400-600 | Split if possible |
| XL | 600+ | Must split |

### Before Opening PR

- [ ] Code compiles without warnings
- [ ] ESLint and TypeScript pass
- [ ] Unit tests written and passing
- [ ] Manual testing on device complete
- [ ] PR under 400 lines
- [ ] Feature flag if work is incomplete

### Review SLA

- **First review:** 4 hours
- **Completion:** 24 hours
- **Re-review:** 2 hours

---

## Feature Flags

```typescript
const isEnabled = useFeatureFlag('release.video_speed_selector');

if (isEnabled) {
  return <NewSpeedSelector />;
}
return <LegacyPlayer />;
```

**When to use:** Any incomplete work merging to main

**Naming:** `{type}.{area}_{description}`
- `release.video_speed_selector`
- `bugfix.auth_token_refresh`
- `ops.maintenance_mode`

---

## Testing

| Level | Owner | Coverage |
|-------|-------|----------|
| Unit | Developer | 80% minimum |
| Integration | Developer | Critical paths |
| E2E | QE | P0 journeys |
| Exploratory | QE | Edge cases |

**Critical modules (90% coverage):** auth, payments, feature flags

---

## Release Schedule

| Day | Activity |
|-----|----------|
| Monday | Release branch cut |
| Tue-Wed | QE smoke testing |
| Wednesday | Store submission |
| Thu-Fri | Staged rollout (5% → 25% → 50% → 100%) |

**Cadence:** Biweekly (every 2 weeks)

---

## Hotfix Paths

### JS-Only (OTA Fast Path) — 2-4 hours

```
1. Create hotfix branch
2. Fix + 1 reviewer
3. Merge to main
4. OTA deploy (1hr canary → 100%)
```

### Native Code — 24-48 hours

```
1. Create hotfix branch
2. Fix + 1 reviewer
3. Cherry-pick to release branch
4. fastlane ship (expedited review)
```

---

## Risk Assessment (in PR template)

| Risk | Files | Modules | QE Time |
|------|-------|---------|---------|
| Low | 1-5 | 1 | 15 min |
| Medium | 6-20 | 2-3 | 1-2 hrs |
| High | 20+ | 4+ | 5-8 hrs |

**Auto-High:** Core components, auth, payments, schema changes

---

## Key Commands

```bash
# Run tests
npm test

# Run with coverage
npm test -- --coverage

# Lint
npm run lint

# Type check
npm run typecheck

# iOS build
npm run ios

# Android build
npm run android

# Release (captain only)
fastlane ship
```

---

## Emergency Contacts

| Role | Slack |
|------|-------|
| Release Captain | Check #mobile-releases |
| QE Lead | @qe-lead |
| Mobile Team | #mobile-team |

---

## Key Documents

| Need | Document |
|------|----------|
| First day setup | `docs/runbooks/onboarding-guide.md` |
| Release procedures | `docs/runbooks/release-runbook.md` |
| PR guidelines | `playbook/developer-workflow/small-pr-guidelines.md` |
| Feature flags | `playbook/feature-flags/index.md` |
| Test strategy | `docs/architecture/qe-test-strategy.md` |

---

*Mobile Team Operating Playbook v1 — 2026-02*
