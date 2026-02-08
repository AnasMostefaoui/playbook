# Stallion OTA Platform Evaluation

> **Recommendation:** Stallion selected as the OTA platform for React Native mobile app.
> **Status:** Approved
> **Date:** 2026-02-08

## Executive Summary

After evaluating available OTA update solutions for React Native, **Stallion** is selected as our OTA platform for the following key reasons:

- **Production-ready**: v2.3.x (latest stable January 2026) with active development
- **MIT License**: No vendor lock-in, can self-host if needed
- **Auto-rollback**: Automatic crash detection and recovery
- **Staged rollouts**: Progressive deployment with percentage control
- **SOC 2 Compliant**: Enterprise-grade security for sensitive applications
- **Patch-based updates**: 90-98% smaller than full bundle downloads

## Alternatives Comparison

| Platform | Pros | Cons | Verdict |
|----------|------|------|---------|
| **Stallion** | Patch-based updates (smaller), auto-rollback, staged rollouts, SOC 2, MIT license, active development | Newer player (vs CodePush history) | **SELECTED** |
| **EAS Update** | Expo ecosystem integration, fingerprint versioning, well-documented | Requires Expo workflow, full bundles only, higher bandwidth costs at scale | Not suitable (not on Expo) |
| **Revopush** | CodePush-compatible API, easier migration for CodePush users | Less mature, smaller community, fewer features | Pass |
| **Self-hosted (Hot Updater)** | Full control, no vendor dependency, can customize | Infrastructure burden, no managed rollback, maintenance overhead | Pass |
| **CodePush** | Was industry standard, large community historically | DEPRECATED by Microsoft (2024), maintenance mode only, no new features | **Eliminated** |

## Decision Rationale

### Why Stallion

1. **App Architecture Compatibility**
   - Our app is React Native (not Expo) - EAS Update requires Expo workflow and is not suitable
   - Stallion designed for bare React Native, drops in without workflow changes

2. **Bandwidth Efficiency at Scale**
   - Patch-based updates critical for international user base with varying network conditions
   - 90-98% smaller updates vs full bundle replacements
   - Reduces CDN costs and improves update adoption rates

3. **Production Safety**
   - Automatic crash detection and rollback prevents widespread issues
   - Users automatically revert to stable version if new bundle crashes
   - Reduces incident severity and recovery time

4. **Deployment Control**
   - Staged rollouts required per roadmap success criteria (5% -> 25% -> 50% -> 100%)
   - Monitoring gates at each stage before advancing
   - Immediate rollback capability for all stages

5. **Compliance & Security**
   - SOC 2 compliance supports enterprise requirements
   - Bundle signing (RSA/ECDSA) for update verification
   - MIT license provides flexibility for future decisions

### Why Not EAS Update

- **Requires Expo workflow**: Our app is bare React Native without Expo
- **Full bundles only**: No patch-based updates, higher bandwidth usage
- **Workflow migration**: Would require significant changes to build process
- **Not a drop-in solution**: Substantial refactoring needed

### Why Not Revopush

- **Less mature**: Smaller team, fewer production deployments at scale
- **Feature gaps**: Missing some rollback and monitoring features Stallion offers
- **Community size**: Harder to find support and examples
- **Migration consideration**: Only beneficial if migrating from CodePush

### Why Not Self-Hosted (Hot Updater)

- **Infrastructure burden**: Requires managing CDN, versioning, analytics
- **No managed rollback**: Must implement crash detection and recovery
- **Maintenance overhead**: Security updates, scaling, monitoring all on us
- **Time to value**: Much longer implementation timeline

### Why CodePush is Eliminated

- **Deprecated by Microsoft**: Announced end-of-life, maintenance mode only
- **No new features**: Will not receive updates or improvements
- **Migration risk**: Investing in deprecated platform creates future migration debt
- **App Center sunset**: Part of broader App Center deprecation

## Key Stallion Features

| Feature | Description | Business Value |
|---------|-------------|----------------|
| **Patch Updates** | Differential updates (90-98% smaller) | Faster downloads, lower bandwidth costs |
| **Auto-Rollback** | Crash detection reverts to stable version | Prevents widespread outages, faster recovery |
| **Staged Rollouts** | Percentage-based progressive deployment | Controlled risk, early detection of issues |
| **Bundle Signing** | RSA/ECDSA cryptographic verification | Prevents tampering, security compliance |
| **Runtime Version** | Compatibility checks before applying | Prevents bundle/binary mismatches |
| **Console Dashboard** | Web UI for release management | Visibility, quick actions, audit trail |
| **CLI Integration** | Scriptable deployments | CI/CD automation, developer workflow |

## Migration Path

### Current State

- **No existing OTA solution** - app uses store releases only for all changes
- **No CodePush migration needed** - starting fresh without legacy constraints

### Implementation Approach

1. **Phase 1 (07-02)**: Stallion SDK integration, compatibility matrix setup
2. **Phase 2 (07-03)**: CI integration for native vs JS change detection
3. **Phase 3 (07-04)**: Staged rollout configuration with monitoring gates
4. **Phase 4 (07-05)**: Rollback procedure documentation and testing

### Timeline

- Fresh implementation following Stallion best practices
- No migration complexity from existing OTA solution
- Integration with existing CI pipeline (Phase 2)

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| **Newer platform (vs CodePush history)** | v2.3.x is production-ready; MIT license means no vendor lock-in; active development with January 2026 release |
| **Pricing at scale** | Start with free tier for initial deployment; evaluate costs after 30 days of production usage |
| **Team unfamiliarity** | Comprehensive documentation exists; patterns similar to CodePush for those familiar |
| **Platform stability** | Rollback capability means any issues can be quickly reverted |
| **Vendor dependency** | MIT license allows self-hosting if needed; export tools available |

## Cost Analysis

### Stallion Pricing Model

- **Free tier**: Available for initial deployment and evaluation
- **Pay-as-grow**: Scales with usage (MAU, bandwidth)
- **Enterprise options**: Available for compliance requirements

### Recommendation

Start with free tier during implementation and first 30 days of production. Evaluate actual usage patterns before committing to paid tier. Document usage metrics weekly during evaluation period.

## Success Criteria

After Stallion implementation is complete (Phase 7):

- [ ] JS-only changes deploy via OTA without store release
- [ ] Auto-rollback triggers on crash detection (tested in staging)
- [ ] Staged rollouts work at 5%, 25%, 50%, 100% levels
- [ ] Bundle signing verified on production builds
- [ ] Runtime version compatibility prevents mismatched deploys
- [ ] Console dashboard accessible to release team

## References

- [React Native Stallion GitHub](https://github.com/stallion-tech/react-native-stallion)
- [Stallion Documentation](https://www.stalliontech.io/react-native-ota-updates-guide)
- [Stallion Rollback Guide](https://learn.stalliontech.io/blogs/react-native-ota-rollbacks-automatic-manual-recovery-with-stallion)

---

*Related: [OTA Strategy](./ota-strategy.md)*
*Phase: 07-ota-integration*
*Decision: OTA-02 (Platform Selection)*
