# Phase 7: OTA Integration - Research

**Researched:** 2026-02-08
**Domain:** Over-the-air (OTA) JavaScript bundle updates, native vs JS change detection, staged rollouts, release automation, and compatibility management for React Native mobile apps
**Confidence:** HIGH

## Summary

Phase 7 enables rapid JavaScript-only deployments via OTA while maintaining store release paths for native changes. This research validates that **Stallion is production-ready** for OTA updates, with active development (v2.3.2 released January 2026), MIT license, SOC 2 compliance, and comprehensive rollback mechanisms. The phase builds on trunk-based development (Phase 4), risk-based QE (Phase 5), and test automation (Phase 6) to create a dual-track release system: JS-only changes ship in hours via OTA, native changes follow the biweekly store release train.

The key technical challenge is **native vs JS change detection**: PRs must be auto-classified to route appropriately. This research identifies file path patterns that indicate native changes (ios/, android/, Podfile, build.gradle, native dependencies) and recommends GitHub Actions `paths-filter` for CI classification. The compatibility matrix between JS bundles and native binaries is critical - runtime versioning ensures bundles only deploy to compatible native builds.

Fastlane remains the industry standard for release automation, with strong support for React Native through `match` for code signing, `build_app`/`gradle` for builds, and `upload_to_testflight`/`upload_to_play_store` for submissions. Integration with OTA is straightforward: Fastlane handles native builds and store submissions, while Stallion CLI handles JS bundle deployments.

**Primary recommendation:** Implement Stallion for OTA updates with automatic rollback, staged rollouts (5% -> 25% -> 50% -> 100%), native change detection via `dorny/paths-filter` in GitHub Actions, compatibility matrix using runtime versioning, and Fastlane for one-command release automation.

## Standard Stack

### Core

| Tool | Version | Purpose | Why Standard |
|------|---------|---------|--------------|
| React Native Stallion | 2.3.x | OTA updates for JS bundles | Production-ready, MIT license, auto-rollback, staged rollouts, SOC 2 compliant |
| Fastlane | 2.x | Release automation | Industry standard, handles signing, building, uploading to stores |
| dorny/paths-filter | 3.x | Native vs JS change detection | Stable GitHub Action, glob pattern matching, conditional job execution |

### Supporting

| Tool | Version | Purpose | When to Use |
|------|---------|---------|-------------|
| Fastlane Match | Included | Code signing management | Team certificate/profile sync for iOS |
| GitHub Actions | N/A | CI/CD orchestration | PR classification, build triggers, deployments |
| Bugsnag (existing) | N/A | Crash monitoring | Post-OTA release health monitoring |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Stallion | EAS Update | EAS requires Expo workflow, no patch updates (full bundles only), higher bandwidth costs at scale |
| Stallion | Revopush | Less mature, smaller community, but CodePush-compatible API |
| Stallion | Self-hosted (Hot Updater) | Full control but requires infrastructure management |
| Fastlane | Runway/Tramline | SaaS with more automation but adds vendor dependency and cost |

**Installation:**
```bash
# OTA SDK
npm install react-native-stallion@latest

# Fastlane (if not installed)
gem install fastlane

# Fastlane plugins for React Native
cd ios && fastlane init
cd android && fastlane init
```

## Architecture Patterns

### Recommended Structure

```
project/
├── .github/
│   ├── workflows/
│   │   ├── pr-classify.yml         # Classify PRs as native vs JS-only
│   │   ├── ota-deploy.yml          # Deploy JS bundles via Stallion
│   │   ├── store-build.yml         # Build native binaries
│   │   └── store-submit.yml        # Submit to App Store / Play Store
│   └── filters.yml                 # Path patterns for change detection
├── ios/
│   └── fastlane/
│       ├── Fastfile                # iOS release lanes
│       ├── Appfile                 # App identifiers
│       └── Matchfile               # Code signing config
├── android/
│   └── fastlane/
│       ├── Fastfile                # Android release lanes
│       └── Appfile                 # App identifiers
├── playbook/
│   └── ota-integration/
│       ├── ota-release-process.md  # OTA deployment procedures
│       ├── native-change-guide.md  # What triggers native builds
│       ├── staged-rollout.md       # Rollout percentages and gates
│       ├── rollback-procedure.md   # OTA rollback runbook
│       ├── hotfix-fast-path.md     # Emergency fix procedures
│       └── compatibility-matrix.md # JS bundle <-> native version mapping
└── scripts/
    ├── classify-changes.sh         # Helper for change classification
    └── stallion-deploy.sh          # OTA deployment wrapper
```

### Pattern 1: Native vs JS Change Detection

**What:** Automatically classify PRs as native-touching or JS-only based on file changes.

**When to use:** Every PR merge. Critical for routing to correct deployment path.

**Implementation:**
```yaml
# .github/workflows/pr-classify.yml
name: PR Classification

on:
  pull_request:
    branches: [main]

jobs:
  classify:
    runs-on: ubuntu-latest
    outputs:
      native_changes: ${{ steps.filter.outputs.native }}
      js_only: ${{ steps.filter.outputs.js_only }}

    steps:
      - uses: actions/checkout@v4

      - uses: dorny/paths-filter@v3
        id: filter
        with:
          filters: |
            native:
              - 'ios/**'
              - 'android/**'
              - 'Podfile'
              - 'Podfile.lock'
              - '*.podspec'
              - 'Gemfile'
              - 'Gemfile.lock'
              - 'package.json'  # May include native deps
              - 'package-lock.json'
              - 'yarn.lock'
            js_only:
              - 'src/**'
              - 'assets/**'
              - '!src/**/*.native.*'

      - name: Label PR
        uses: actions/github-script@v7
        with:
          script: |
            const native = '${{ steps.filter.outputs.native }}' === 'true';
            const label = native ? 'native-change' : 'js-only';
            await github.rest.issues.addLabels({
              owner: context.repo.owner,
              repo: context.repo.repo,
              issue_number: context.issue.number,
              labels: [label]
            });
```

**Native Change Indicators:**
```markdown
## Files That Trigger Native Builds

### iOS Native Changes
- `ios/` directory (any file)
- `Podfile` or `Podfile.lock`
- `*.podspec` files
- `*.xcconfig` files

### Android Native Changes
- `android/` directory (any file)
- `build.gradle` files
- `settings.gradle`
- `gradle.properties`
- `proguard-rules.pro`

### Cross-Platform Native Changes
- `package.json` (new native dependencies)
- `package-lock.json` or `yarn.lock` (dependency changes)
- React Native version upgrade
- Any library with native code added

### Package.json Analysis
When package.json changes, check if:
1. New dependency has native code (check library docs)
2. React Native version changed
3. react-native-* packages added/updated
```

**Source:** [dorny/paths-filter](https://github.com/dorny/paths-filter)

### Pattern 2: Staged Rollout with Monitoring Gates

**What:** Progressive OTA deployment with metrics validation at each stage.

**When to use:** Every OTA release. Prevents widespread issues from bad updates.

**Rollout Schedule:**
```markdown
## Staged Rollout Protocol

### Rollout Stages
| Stage | Percentage | Duration | Gate Criteria |
|-------|------------|----------|---------------|
| Canary | 5% | 4-6 hours | Crash-free >= 99.9%, no critical errors |
| Beta | 25% | 12-24 hours | Crash-free >= 99.95%, error rate stable |
| Production | 50% | 24-48 hours | All metrics green, no user complaints |
| Full | 100% | - | Final validation, rollback disabled |

### Monitoring Gates (Before Advancing)
- [ ] Crash-free sessions >= 99.95% (from Bugsnag)
- [ ] No increase in error rate vs baseline
- [ ] No critical user complaints
- [ ] App performance metrics stable
- [ ] No rollback events detected

### Rollout Commands (Stallion CLI)
```bash
# Initial canary release
stallion release --percentage 5 --channel production

# Advance to next stage
stallion rollout --percentage 25

# Full rollout
stallion rollout --percentage 100

# Emergency rollback
stallion rollback --immediate
```

### Monitoring Integration
```yaml
# Check crash-free rate before advancing
- name: Validate crash-free rate
  run: |
    CRASH_FREE=$(curl -s "https://api.bugsnag.com/..." | jq '.crash_free_rate')
    if (( $(echo "$CRASH_FREE < 99.95" | bc -l) )); then
      echo "Crash-free rate below threshold: $CRASH_FREE"
      exit 1
    fi
```
```

**Source:** [React Native Stallion - OTA Best Practices](https://learn.stalliontech.io/blogs/react-native-ota-best-practices-stallion)

### Pattern 3: OTA Compatibility Matrix

**What:** Mapping between JS bundle versions and compatible native binary versions.

**When to use:** Every release. Prevents bundle/binary mismatches that cause crashes.

**Runtime Version Strategy:**
```markdown
## Compatibility Matrix

### Version Components
- **Native Version:** App version in stores (e.g., 2.4.0)
- **Bundle Version:** OTA bundle identifier (e.g., 2.4.0-bundle.3)
- **Runtime Version:** Compatibility key (e.g., "2.4")

### Compatibility Rules
1. Bundle can only deploy to builds with matching runtime version
2. Runtime version increments when native code changes
3. Minor JS updates share runtime version with their native base

### Example Matrix
| Native Version | Runtime Version | Compatible Bundles |
|----------------|-----------------|-------------------|
| 2.4.0 | "2.4" | 2.4.0-bundle.1, 2.4.0-bundle.2, 2.4.0-bundle.3 |
| 2.4.1 | "2.4" | All 2.4.x bundles (no native changes) |
| 2.5.0 | "2.5" | 2.5.0-bundle.1+ (new native deps) |

### Configuration (app.json or stallion config)
```json
{
  "runtimeVersion": {
    "policy": "appVersion"
  }
}
```

### Fingerprint Policy (Recommended)
For maximum safety, use fingerprint-based runtime versions:
```json
{
  "runtimeVersion": {
    "policy": "fingerprint"
  }
}
```
This auto-increments runtime version when any native file changes.

### Preventing Mismatches
1. CI validates bundle targets correct runtime version
2. Stallion rejects deploys to incompatible builds
3. App checks runtime version before applying update
4. Crash detection triggers rollback on mismatch
```

**Source:** [Expo - Runtime Versions and Updates](https://docs.expo.dev/eas-update/runtime-versions/)

### Pattern 4: OTA Rollback Procedure

**What:** Automatic and manual procedures to revert problematic OTA updates.

**When to use:** When crashes, errors, or user complaints occur after OTA release.

**Rollback Runbook:**
```markdown
## OTA Rollback Procedure

### Automatic Rollback (Handled by Stallion)
1. App downloads and installs new bundle
2. On next launch, SDK monitors for crash signals
3. If crash detected immediately after update:
   - Reverts to previous stable bundle
   - Logs rollback event
   - Prevents crash loop
4. User sees previous working version

### Manual Rollback (Admin Triggered)
```bash
# Immediate rollback to previous version
stallion rollback --channel production

# Rollback to specific version
stallion rollback --version 2.4.0-bundle.2 --channel production

# Rollback specific percentage (partial)
stallion rollback --percentage 50 --channel production
```

### Rollback Decision Tree
```
Issue Detected
    |
    v
Is crash-free rate < 99.9%? --> YES --> Immediate auto-rollback
    |
    NO
    v
Is error rate 2x+ baseline? --> YES --> Manual rollback within 1 hour
    |
    NO
    v
Critical user complaints? --> YES --> Investigate, rollback if confirmed
    |
    NO
    v
Monitor and document
```

### Post-Rollback Actions
1. Notify team via Slack (#mobile-releases)
2. Create incident ticket
3. Investigate root cause
4. Fix issue on main branch
5. Redeploy via standard OTA process

### Rollback Monitoring
- Track rollback events in Stallion Console
- Alert on automatic rollbacks
- Weekly review of rollback frequency
- Root cause analysis for each rollback
```

**Source:** [React Native Stallion - OTA Rollbacks](https://learn.stalliontech.io/blogs/react-native-ota-rollbacks-automatic-manual-recovery-with-stallion)

### Pattern 5: Hotfix Fast Path

**What:** Emergency fix procedures with different paths for JS-only vs native issues.

**When to use:** Critical production bugs requiring immediate resolution.

**Hotfix Decision Tree:**
```markdown
## Hotfix Fast Path

### Step 1: Triage Issue Type
| Question | If Yes | If No |
|----------|--------|-------|
| Is the fix JS-only? | OTA Fast Path | Native Path |
| Does it touch ios/ or android/? | Native Path | OTA Fast Path |
| Does it require new native deps? | Native Path | OTA Fast Path |

### OTA Fast Path (JS-Only Fix) - Hours
```bash
# 1. Create hotfix branch from main
git checkout -b hotfix/VIDEO-999-critical-crash main

# 2. Fix issue and test locally
# 3. Open PR with "hotfix" label
# 4. Fast-track review (1 reviewer sufficient for hotfixes)
# 5. Merge to main

# 6. Deploy via OTA with staged rollout (compressed)
stallion release --channel production --percentage 5
# Wait 1 hour, verify
stallion rollout --percentage 100
```

**Timeline:** Fix to production in 2-4 hours

### Native Fast Path (Store Submission) - Days
```bash
# 1. Create hotfix branch from main
git checkout -b hotfix/VIDEO-999-native-crash main

# 2. Fix issue and test locally
# 3. Open PR with "hotfix" and "native-change" labels
# 4. Merge to main

# 5. Cut emergency release branch
git checkout -b release/v2.4.1 main

# 6. Build via Fastlane
cd ios && fastlane build_release
cd android && fastlane build_release

# 7. Request expedited review (Apple/Google)
# Apple: Submit for expedited review in App Store Connect
# Google: Use "managed publishing" for faster review

# 8. Monitor submission status
```

**Timeline:**
- iOS: 24-48 hours (expedited review)
- Android: 4-12 hours (faster review process)

### Hotfix Checklist
- [ ] Issue triaged as hotfix priority
- [ ] Fix path determined (OTA vs Native)
- [ ] Single-focus fix (no other changes bundled)
- [ ] Tests updated/passing
- [ ] Review completed (can be 1 reviewer for hotfixes)
- [ ] Deployment completed
- [ ] User-facing issue resolved
- [ ] Post-mortem scheduled
```

### Pattern 6: Fastlane Release Automation

**What:** One-command release automation for iOS and Android native builds.

**When to use:** Every store release, every release branch.

**iOS Fastlane Configuration:**
```ruby
# ios/fastlane/Fastfile
default_platform(:ios)

platform :ios do
  desc "Sync certificates and profiles"
  lane :sync_certs do
    match(
      type: "appstore",
      app_identifier: "com.company.app",
      readonly: true
    )
  end

  desc "Build and upload to TestFlight"
  lane :beta do
    sync_certs
    increment_build_number(
      xcodeproj: "App.xcodeproj"
    )
    build_app(
      scheme: "App",
      export_method: "app-store"
    )
    upload_to_testflight(
      skip_waiting_for_build_processing: true
    )
    slack(message: "iOS beta uploaded to TestFlight")
  end

  desc "Submit to App Store"
  lane :release do
    sync_certs
    build_app(
      scheme: "App",
      export_method: "app-store"
    )
    upload_to_app_store(
      submit_for_review: true,
      automatic_release: false,
      force: true
    )
    slack(message: "iOS submitted to App Store for review")
  end
end
```

**Android Fastlane Configuration:**
```ruby
# android/fastlane/Fastfile
default_platform(:android)

platform :android do
  desc "Build and upload to Play Store beta"
  lane :beta do
    gradle(
      task: "clean assembleRelease",
      properties: {
        "android.injected.signing.store.file" => ENV["KEYSTORE_PATH"],
        "android.injected.signing.store.password" => ENV["KEYSTORE_PASSWORD"],
        "android.injected.signing.key.alias" => ENV["KEY_ALIAS"],
        "android.injected.signing.key.password" => ENV["KEY_PASSWORD"]
      }
    )
    upload_to_play_store(
      track: "beta",
      release_status: "completed"
    )
    slack(message: "Android beta uploaded to Play Store")
  end

  desc "Promote beta to production"
  lane :release do
    upload_to_play_store(
      track: "beta",
      track_promote_to: "production",
      rollout: "0.1"  # Start at 10%
    )
    slack(message: "Android promoted to production (10% rollout)")
  end
end
```

**Source:** [Fastlane Documentation](https://docs.fastlane.tools/getting-started/cross-platform/react-native/)

### Anti-Patterns to Avoid

- **OTA for native changes:** Never push native code via OTA. App will crash.
- **Skipping staged rollouts:** Always roll out gradually. 100% immediate = max risk.
- **Ignoring runtime version:** Bundle-binary mismatch causes crashes at scale.
- **Manual versioning:** Use fingerprint policy for automatic compatibility management.
- **No rollback testing:** Test rollback procedure before you need it in production.
- **Bundling multiple fixes in hotfix:** Hotfixes should be single-focus for safe, fast deployment.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| OTA update delivery | Custom CDN + client | Stallion / EAS Update | Rollback, analytics, staged rollouts built-in |
| Change detection | Custom git scripts | dorny/paths-filter | Maintained, tested, composable with Actions |
| Code signing management | Manual cert handling | Fastlane Match | Team sync, auto-renewal, encrypted storage |
| Bundle signing | Custom crypto | Stallion built-in | RSA/ECDSA, verification on device |
| Crash monitoring | Custom logging | Bugsnag (existing) | Real-time, crash-free rate, integration ready |
| Staged rollouts | Custom percentage logic | Stallion rollouts | Dashboard, API, automatic gating |

**Key insight:** OTA infrastructure is complex (CDN, versioning, signing, rollback, monitoring). Stallion provides all of this. Focus on integration, not implementation.

## Common Pitfalls

### Pitfall 1: OTA Updating Native Code

**What goes wrong:** Developer pushes update with native changes via OTA. App crashes for all users who receive update.

**Why it happens:** Confusion about what constitutes native code; no CI classification.

**How to avoid:**
- Implement path-based PR classification in CI
- Label PRs automatically as "native-change" or "js-only"
- Block OTA deployment for PRs with native changes

**Warning signs:** Crashes immediately after OTA release; "native module not found" errors.

### Pitfall 2: Skipping Staged Rollouts

**What goes wrong:** Release to 100% immediately. Bug affects all users before detected.

**Why it happens:** Urgency; overconfidence in testing; "it's just a small change."

**How to avoid:**
- Enforce staged rollout in CI (require percentage parameter)
- Minimum 4 hours at canary stage
- Automated gate checks before advancing

**Warning signs:** Team pushing to skip stages; no monitoring between stages.

### Pitfall 3: Ignoring Compatibility Matrix

**What goes wrong:** Bundle deployed to users with older native binary. Features fail or crash.

**Why it happens:** Manual version tracking; runtime version not enforced.

**How to avoid:**
- Use fingerprint policy for automatic runtime versioning
- CI validates bundle targets correct runtime
- Stallion rejects incompatible deploys

**Warning signs:** "Feature not available" errors in production; intermittent crashes by app version.

### Pitfall 4: No Rollback Testing

**What goes wrong:** First rollback is during production incident. Team unfamiliar with process. Extended outage.

**Why it happens:** Rollback seems obvious; testing it feels wasteful.

**How to avoid:**
- Document rollback procedure in playbook
- Test rollback in staging monthly
- Include rollback in release captain training

**Warning signs:** No one on team has done rollback; procedure only in someone's head.

### Pitfall 5: Hotfix Scope Creep

**What goes wrong:** Hotfix includes "while we're at it" changes. Hotfix causes new bug.

**Why it happens:** Opportunism; desire to minimize releases.

**How to avoid:**
- Hotfixes are single-focus only
- Separate PR for non-critical fixes
- Review enforces scope limitation

**Warning signs:** Hotfix PRs with 10+ files changed; "also fixed X" in hotfix description.

### Pitfall 6: Store Expedited Review Abuse

**What goes wrong:** Every release marked as expedited. Apple/Google start rejecting requests.

**Why it happens:** Want faster releases; misunderstanding of expedited criteria.

**How to avoid:**
- Reserve expedited for true emergencies (crashes, security, legal)
- Document criteria for expedited request
- Track expedited request frequency

**Warning signs:** More than 1 expedited request per quarter; rejections from stores.

## Code Examples

### GitHub Actions: PR Classification

```yaml
# .github/workflows/pr-classify.yml
name: Classify PR Changes

on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  classify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: dorny/paths-filter@v3
        id: changes
        with:
          filters: |
            native:
              - 'ios/**'
              - 'android/**'
              - 'Podfile*'
              - '*.podspec'
              - '**/build.gradle'
              - '**/settings.gradle'
              - 'package.json'
              - 'package-lock.json'
              - 'yarn.lock'
            js:
              - 'src/**'
              - 'assets/**'
              - '!**/*.native.*'

      - name: Apply labels
        uses: actions/github-script@v7
        with:
          script: |
            const hasNative = '${{ steps.changes.outputs.native }}' === 'true';
            const labels = hasNative ? ['native-change'] : ['js-only'];

            // Remove opposite label if exists
            const existingLabels = context.payload.pull_request.labels.map(l => l.name);
            const toRemove = hasNative ? 'js-only' : 'native-change';
            if (existingLabels.includes(toRemove)) {
              await github.rest.issues.removeLabel({
                owner: context.repo.owner,
                repo: context.repo.repo,
                issue_number: context.issue.number,
                name: toRemove
              });
            }

            await github.rest.issues.addLabels({
              owner: context.repo.owner,
              repo: context.repo.repo,
              issue_number: context.issue.number,
              labels: labels
            });
```

### GitHub Actions: OTA Deployment

```yaml
# .github/workflows/ota-deploy.yml
name: OTA Deployment

on:
  push:
    branches: [main]

jobs:
  check-changes:
    runs-on: ubuntu-latest
    outputs:
      js_only: ${{ steps.filter.outputs.js }}
    steps:
      - uses: actions/checkout@v4
      - uses: dorny/paths-filter@v3
        id: filter
        with:
          filters: |
            js:
              - 'src/**'
              - 'assets/**'

  deploy-ota:
    needs: check-changes
    if: needs.check-changes.outputs.js_only == 'true'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - run: npm ci

      - name: Build bundle
        run: npx react-native bundle --platform ios --dev false --entry-file index.js --bundle-output ios/main.jsbundle

      - name: Deploy to Stallion (Canary)
        run: |
          npx stallion release \
            --channel production \
            --percentage 5 \
            --notes "${{ github.event.head_commit.message }}"
        env:
          STALLION_API_KEY: ${{ secrets.STALLION_API_KEY }}

      - name: Notify Slack
        run: |
          curl -X POST ${{ secrets.SLACK_WEBHOOK }} \
            -H 'Content-type: application/json' \
            -d '{"text":"OTA release deployed to 5% canary. Monitor: https://console.stalliontech.io"}'
```

### Fastlane: One-Command Release

```ruby
# ios/fastlane/Fastfile
default_platform(:ios)

platform :ios do
  desc "Complete release: build, sign, upload, submit"
  lane :ship do |options|
    version = options[:version] || "patch"

    # 1. Sync certificates
    match(type: "appstore", readonly: true)

    # 2. Bump version
    increment_version_number(bump_type: version)
    increment_build_number(xcodeproj: "App.xcodeproj")

    # 3. Build
    build_app(
      scheme: "App",
      export_method: "app-store",
      include_bitcode: false
    )

    # 4. Upload to App Store Connect
    upload_to_app_store(
      submit_for_review: true,
      automatic_release: false,
      submission_information: {
        add_id_info_uses_idfa: false
      },
      force: true
    )

    # 5. Notify team
    slack(
      message: "iOS #{lane_context[SharedValues::VERSION_NUMBER]} submitted for review",
      success: true
    )
  end
end
```

### Stallion Integration (App Root)

```typescript
// App.tsx
import { withStallion, StallionSyncStatus } from 'react-native-stallion';

function App() {
  return (
    <NavigationContainer>
      {/* Your app content */}
    </NavigationContainer>
  );
}

// Wrap root component with Stallion
export default withStallion(App, {
  // Check for updates on app foreground
  checkFrequency: 'ON_APP_RESUME',
  // Show update modal when available
  updateDialog: true,
  // Auto-install mandatory updates
  installMode: 'IMMEDIATE',
  // Enable crash detection for auto-rollback
  crashRecovery: true,
});
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| CodePush (Microsoft) | Stallion / EAS Update | CodePush deprecated 2024 | Teams must migrate to modern solutions |
| Full bundle downloads | Patch-based updates | 2025+ | 90-98% smaller updates, faster deployment |
| Manual rollouts | Staged rollouts with gates | Industry standard by 2024 | Reduced blast radius from bad updates |
| Manual version tracking | Fingerprint-based runtime version | EAS Update 2024 | Automatic compatibility management |
| Manual release process | Fastlane automation | Established | Hours to minutes for release |
| Store-only releases | OTA + store hybrid | React Native pattern | JS fixes in hours, not days |

**Current trends (2026):**
- Patch-based OTA updates (Stallion) replacing full bundle downloads
- Fingerprint-based runtime versioning for automatic compatibility
- Self-hosted OTA options for enterprises (SOC 2, GDPR compliance)
- AI-assisted change classification emerging
- Weekly release trains for mature teams (from biweekly)

**Deprecated/outdated:**
- CodePush: Deprecated by Microsoft, in maintenance mode
- App Center: End-of-life announced
- Full bundle OTA updates: Bandwidth-inefficient at scale
- Manual change classification: Error-prone, doesn't scale

## Open Questions

1. **Stallion Pricing at Scale**
   - What we know: Free tier available, pay-as-grow pricing
   - What's unclear: Exact cost at team's expected scale (MAU, bandwidth)
   - Recommendation: Start with free tier, evaluate costs after 30 days of usage

2. **Native Change Detection Accuracy**
   - What we know: Path-based detection covers most cases
   - What's unclear: Edge cases (native deps in JS, auto-linking)
   - Recommendation: Start with path patterns, add package.json analysis if needed

3. **Rollout Timing**
   - What we know: 5% -> 25% -> 50% -> 100% is recommended
   - What's unclear: Optimal time at each stage for this team's user base
   - Recommendation: Start with 4h -> 24h -> 48h, adjust based on metrics

4. **Fastlane Match Storage**
   - What we know: Can use Git repo, Google Cloud, or S3
   - What's unclear: Team's existing certificate management
   - Recommendation: Use private Git repo for simplicity; migrate to cloud if needed

5. **Integration with Existing Bugsnag**
   - What we know: Bugsnag provides crash-free rate for monitoring gates
   - What's unclear: API access for automated gate checks
   - Recommendation: Verify Bugsnag API access, configure alerting integration

## Sources

### Primary (HIGH confidence)
- [React Native Stallion GitHub](https://github.com/stallion-tech/react-native-stallion) - Production-ready OTA platform, v2.3.2 January 2026
- [Stallion OTA Guide](https://www.stalliontech.io/react-native-ota-updates-guide) - Comprehensive OTA documentation
- [Stallion Rollback Documentation](https://learn.stalliontech.io/blogs/react-native-ota-rollbacks-automatic-manual-recovery-with-stallion) - Automatic and manual rollback procedures
- [Expo Runtime Versions](https://docs.expo.dev/eas-update/runtime-versions/) - Compatibility matrix patterns
- [Fastlane Documentation](https://docs.fastlane.tools/getting-started/cross-platform/react-native/) - Release automation (Context7)
- [dorny/paths-filter](https://github.com/dorny/paths-filter) - GitHub Actions path-based filtering

### Secondary (MEDIUM confidence)
- [Capgo - App Store Compliant OTA](https://capgo.app/blog/ultimate-guide-to-app-store-compliant-ota-updates/) - Store policy compliance
- [Google Play Staged Rollouts](https://support.google.com/googleplay/android-developer/answer/6346149) - Official rollout documentation
- [Callstack - CI for React Native](https://www.callstack.com/blog/how-continuous-integration-can-improve-react-native-apps) - CI/CD patterns

### Tertiary (LOW confidence)
- Community blog posts on CodePush migration
- Various Medium articles on OTA best practices

## Metadata

**Confidence breakdown:**
- Stallion production readiness: HIGH - Active development (v2.3.2 Jan 2026), MIT license, SOC 2 compliance
- Native vs JS detection: HIGH - Standard GitHub Actions pattern, well-documented
- Staged rollout patterns: HIGH - Industry standard, documented by Google/Apple and OTA providers
- Fastlane automation: HIGH - Context7 documentation, widely adopted
- Compatibility matrix: HIGH - Expo documentation verified, applicable to Stallion
- Store policy compliance: MEDIUM - General guidelines verified, specific 2026 changes unclear

**Research date:** 2026-02-08
**Valid until:** 2026-03-08 (30 days - OTA tooling evolves rapidly)
