# ADR-0001: Feature-Based Modular Architecture

**Status:** Accepted

**Date:** 2026-02-08

**Deciders:** Mobile Team

## Context

Our React Native codebase has grown to 200+ components with significant coupling between features. Analysis from Phase 5 (Risk-Based QE) and Phase 8 (Architecture) revealed:

- Changes to authentication affect video playback
- Changes to payment affect profile
- Risk assessment shows most PRs touch 4+ modules
- Hotspot analysis identified cross-cutting dependencies

The current layer-based organization (`components/`, `hooks/`, `services/`) creates cross-cutting dependencies where unrelated features share folders. A change in one feature requires understanding code across multiple directories, and files that change together are scattered across the codebase.

**Constraints:**
- Existing codebase cannot be rewritten - migration must be incremental
- Team size (6-10 devs) requires lightweight architecture, not heavy framework
- React Native has specific patterns (navigation, native modules) to consider

## Decision

We will organize code by feature/domain rather than by file type:

```
src/
├── features/           # Feature modules (business domains)
│   ├── video/
│   ├── auth/
│   ├── payment/
│   └── profile/
├── shared/             # Shared infrastructure (UI, utils)
│   ├── components/
│   ├── hooks/
│   └── utils/
├── core/               # Core abstractions (feature flags, API client)
│   ├── featureFlags/
│   ├── api/
│   └── analytics/
└── app/                # App shell (navigation, providers)
```

Each feature:
- Contains its own components, hooks, services, types
- Exports only public API via `index.ts`
- Cannot import from other features directly
- Depends only on `@shared/` and `@core/`

We will enforce boundaries with:
1. **dependency-cruiser** - Automated violation detection in CI
2. **TypeScript path aliases** - Compile-time import validation
3. **Code review** - Manual verification of boundary compliance

## Consequences

### Positive

- **Reduced blast radius**: Changes are contained to affected feature folder
- **Predictable impact**: Developers know exactly which code a change affects
- **Clear ownership**: Each feature has explicit boundaries and responsibilities
- **Parallel development**: Teams can work on different features without conflicts
- **Simpler onboarding**: New developers understand ownership from folder structure
- **Easier testing**: Feature modules can be tested in isolation
- **Safer refactoring**: Internal changes don't affect other features if public API stable

### Negative

- **Migration effort**: Existing code needs to be reorganized incrementally
- **Some duplication**: Features may duplicate utilities rather than share (acceptable tradeoff)
- **Cross-feature complexity**: Features that genuinely need to communicate require shared service design
- **Learning curve**: Team needs to understand new patterns and boundary rules

### Neutral

- **Shared service patterns**: Need to establish patterns for cross-feature communication (events, core services)
- **Path alias configuration**: Requires babel and TypeScript configuration for `@features/`, `@shared/`, `@core/`
- **Ongoing discipline**: Requires consistent enforcement in code review
- **Documentation**: Module boundaries need to be documented and kept current

---

## Related ADRs

- None (this is the first ADR)

## References

- [Martin Fowler - Modularizing React Applications](https://martinfowler.com/articles/modularizing-react-apps.html)
- [Phase 8 Research](../../.planning/phases/08-architecture/08-RESEARCH.md)
- [Module Boundaries Documentation](../architecture/module-boundaries.md)
- [Separation of Concerns](../architecture/separation-of-concerns.md)
- [Dependency Rules](../architecture/dependency-rules.md)
