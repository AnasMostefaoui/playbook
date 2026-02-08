# Phase 8: Architecture - Research

**Researched:** 2026-02-08
**Domain:** React Native architecture patterns, separation of concerns, coupling analysis, module boundaries, and Architecture Decision Records (ADRs)
**Confidence:** HIGH

## Summary

Phase 8 reduces coupling to minimize blast radius when changes are made. This is the architectural foundation that makes the risk-based testing methodology (Phase 5) effective. When modules are tightly coupled, a small change cascades across the codebase, requiring extensive testing. When modules are properly decoupled with clear boundaries, changes stay contained and testing can be precisely scoped.

The research confirms that React Native applications benefit most from **feature-based modular architecture** rather than layer-based organization. This aligns with the "Branch by Abstraction" pattern already established in Phase 1 for multi-file changes. The key insight is that coupling should be analyzed through **change coupling** (files that change together) rather than static dependencies alone. CodeScene and dependency-cruiser provide tooling for this analysis.

For documenting architecture decisions, the ADR (Architecture Decision Record) pattern is industry standard. ADRs capture the context, decision, and consequences of significant architectural choices, creating a historical record that prevents revisiting settled decisions and helps onboard new team members.

**Primary recommendation:** Implement feature-based modular architecture with: (1) documented separation of concerns principles specific to React Native, (2) change coupling analysis using dependency-cruiser to identify hotspots, (3) module boundaries enforced via TypeScript path aliases and lint rules, (4) ADR process using Michael Nygard's template, and (5) prioritized refactoring roadmap targeting high-coupling areas first.

## Standard Stack

This phase is primarily about **documentation and process**, using lightweight tooling for dependency analysis.

### Core

| Tool/Practice | Version | Purpose | Why Standard |
|---------------|---------|---------|--------------|
| dependency-cruiser | Latest | Dependency analysis and validation | Detects circular dependencies, enforces module boundaries, generates visualizations |
| TypeScript path aliases | 5.x+ | Module boundary enforcement | Compile-time checking of import paths between modules |
| ESLint import rules | 9.x | Runtime import boundary validation | Catches violations before they reach code review |
| ADR markdown files | N/A | Architecture decision documentation | Lightweight, version-controlled, searchable |

### Supporting

| Tool/Practice | Version | Purpose | When to Use |
|---------------|---------|---------|-------------|
| madge | Latest | Dependency graph visualization | Quick circular dependency detection |
| DPDM | Latest | Circular dependency detection | Alternative to dependency-cruiser for simpler setups |
| CodeScene | SaaS | Change coupling analysis | When git history analysis needed for coupling hotspots |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| dependency-cruiser | Madge | Madge is simpler but less configurable for custom rules |
| Manual ADRs | Backstage/ADR plugins | Overkill for team size; start manual, upgrade if needed |
| Path aliases | Lerna/Nx workspaces | Monorepo tools are heavy; path aliases sufficient for single app |

**Installation:**
```bash
# Dependency analysis
npm install --save-dev dependency-cruiser

# Initialize configuration
npx depcruise --init

# Optional: graph visualization
npm install --save-dev madge
```

## Architecture Patterns

### Recommended Project Structure

```
src/
├── app/                    # App shell, navigation, providers
│   ├── App.tsx
│   ├── navigation/
│   └── providers/
├── features/               # Feature modules (one folder per bounded context)
│   ├── video/              # Video playback feature
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types.ts
│   │   └── index.ts        # Public API exports only
│   ├── auth/               # Authentication feature
│   ├── profile/            # User profile feature
│   ├── payment/            # Payment and subscription
│   └── search/             # Search and discovery
├── shared/                 # Shared infrastructure
│   ├── components/         # Reusable UI components
│   ├── hooks/              # Reusable hooks
│   ├── services/           # Infrastructure services
│   ├── utils/              # Pure utility functions
│   └── types/              # Shared type definitions
└── core/                   # Core abstractions (feature flags, API client)
    ├── featureFlags/
    ├── api/
    └── analytics/
```

### Pattern 1: Feature-Based Modular Architecture

**What:** Organize code by feature/domain instead of by file type. Each feature is a self-contained module with its own components, hooks, services, and types.

**When to use:** All React Native projects of medium+ size. This is the recommended default.

**Example:**
```typescript
// Source: https://martinfowler.com/articles/modularizing-react-apps.html

// GOOD: Feature-based structure
src/features/video/
├── components/
│   ├── VideoPlayer.tsx
│   ├── VideoControls.tsx
│   └── VideoQualitySelector.tsx
├── hooks/
│   ├── useVideoPlayer.ts
│   └── useVideoState.ts
├── services/
│   ├── VideoAnalytics.ts
│   └── VideoBuffering.ts
├── types.ts
└── index.ts              # Public API only

// BAD: Layer-based structure (creates cross-cutting coupling)
src/
├── components/           # All components mixed together
├── hooks/                # All hooks mixed together
├── services/             # All services mixed together
```

**Key principle:** Each feature's `index.ts` exports ONLY the public API. Internal components are not exported. This enforces encapsulation.

```typescript
// features/video/index.ts - Public API
export { VideoPlayer } from './components/VideoPlayer';
export { useVideoPlayer } from './hooks/useVideoPlayer';
export type { VideoPlayerProps, VideoState } from './types';

// NOT exported: VideoControls, VideoQualitySelector, useVideoState
// These are implementation details
```

### Pattern 2: Dependency Direction Rules

**What:** Dependencies flow inward toward core abstractions. Features depend on shared/core, never on each other directly.

**When to use:** Always. This is the fundamental rule that prevents coupling.

**Dependency graph:**
```
                    ┌─────────────┐
                    │   features  │ (depend on shared, core)
                    └──────┬──────┘
                           │
            ┌──────────────┼──────────────┐
            │              │              │
            v              v              v
       ┌────────┐    ┌──────────┐   ┌──────────┐
       │ shared │    │   core   │   │   app    │
       └────────┘    └──────────┘   └──────────┘
            │              │
            └──────┬───────┘
                   │
                   v
            ┌──────────────┐
            │  (no deps)   │
            └──────────────┘
```

**Forbidden dependencies:**
- `features/video/` cannot import from `features/auth/`
- `shared/` cannot import from `features/`
- `core/` cannot import from `features/` or `shared/`

**How to enforce:** dependency-cruiser rules (see Code Examples section).

### Pattern 3: Module Boundary Enforcement

**What:** Use TypeScript path aliases and lint rules to enforce module boundaries at compile time.

**When to use:** All projects with feature-based architecture. Catches violations early.

**Configuration:**
```json
// tsconfig.json
{
  "compilerOptions": {
    "baseUrl": "./src",
    "paths": {
      "@features/*": ["features/*"],
      "@shared/*": ["shared/*"],
      "@core/*": ["core/*"],
      "@app/*": ["app/*"]
    }
  }
}
```

```javascript
// .dependency-cruiser.js (partial)
module.exports = {
  forbidden: [
    {
      name: "no-feature-to-feature",
      comment: "Features cannot depend on other features directly",
      severity: "error",
      from: { path: "^src/features/([^/]+)/" },
      to: {
        path: "^src/features/([^/]+)/",
        pathNot: "^src/features/$1/"  // Can depend on self
      }
    }
  ]
};
```

### Pattern 4: ADR (Architecture Decision Record) Process

**What:** Document significant architecture decisions in a standardized format. Store with code in version control.

**When to use:** Any decision that affects multiple modules, introduces new patterns, or would be questioned by future developers.

**Template (Michael Nygard format):**
```markdown
# ADR-001: [Short title]

**Status:** Proposed | Accepted | Deprecated | Superseded by ADR-XXX

**Date:** YYYY-MM-DD

## Context

What is the issue that we're seeing that is motivating this decision?
What are the constraints and requirements?

## Decision

What is the change that we're proposing and/or doing?
State the decision in active voice: "We will..."

## Consequences

### Positive
- What becomes easier?
- What new capabilities do we gain?

### Negative
- What becomes harder?
- What are the tradeoffs?
- What technical debt is introduced?

### Neutral
- What related decisions need to be made?
- What needs to be documented?
```

**Source:** [AWS Architecture Blog - Master ADRs](https://aws.amazon.com/blogs/architecture/master-architecture-decision-records-adrs-best-practices-for-effective-decision-making/)

### Pattern 5: Change Coupling Analysis

**What:** Identify tightly coupled modules by analyzing which files change together in version control, not just static dependencies.

**When to use:** When identifying coupling hotspots for refactoring prioritization.

**Key concepts:**
- **Change coupling:** Files modified in the same commit, or by same developer in a time window, or referencing the same ticket
- **Sum of couplings:** How frequently a module co-evolves with others (higher = more central/coupled)
- **Temporal coupling:** Dependencies discovered through change history, often invisible in static analysis

**Analysis approach:**
```bash
# Find files that frequently change together (using git log)
git log --name-only --pretty=format: --since="6 months ago" | \
  sort | uniq -c | sort -rn | head -20

# Find files that change with a specific file
git log --pretty=format: --name-only --follow -- src/features/auth/AuthService.ts | \
  sort | uniq -c | sort -rn | head -10
```

**Source:** [CodeScene - Change Coupling](https://docs.enterprise.codescene.io/versions/6.0.5/guides/technical/change-coupling.html)

### Anti-Patterns to Avoid

- **God components:** Components that know about many unrelated features. Violates single responsibility.
- **Barrel files that re-export everything:** Creates dependency on entire module. Export only public API.
- **Feature-to-feature imports:** Direct dependencies between features. Use shared services or events instead.
- **Shared components with business logic:** Shared layer should be UI primitives, not business rules.
- **Circular dependencies:** Creates tight coupling and initialization issues. dependency-cruiser detects these.
- **Layer-based organization for large apps:** Leads to cross-cutting changes and high coupling.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Dependency graph visualization | Custom graphing | dependency-cruiser + graphviz | Maintained, handles edge cases |
| Circular dependency detection | grep/find scripts | dependency-cruiser rules | Handles transitive dependencies |
| Import validation | Custom ESLint rules | @typescript-eslint + import plugin | Battle-tested, IDE integration |
| ADR templates | Custom wiki format | Markdown in repo (docs/adr/) | Version controlled, searchable |
| Coupling analysis | Manual review | Git log analysis + CodeScene | Data-driven, historical trends |

**Key insight:** The value is in the documentation and process discipline, not tooling. Use simple tools and focus on consistent application.

## Common Pitfalls

### Pitfall 1: Analysis Paralysis on Module Boundaries

**What goes wrong:** Team spends weeks debating where each feature boundary should be. Nothing gets done.

**Why it happens:** Boundaries feel permanent. Fear of "getting it wrong."

**How to avoid:**
- Start with obvious boundaries (auth, payment, video, profile)
- Accept that boundaries will evolve
- Document current boundaries in ADR with rationale
- Review and adjust quarterly

**Warning signs:** Multiple meetings about the same boundary decision. No code being written.

### Pitfall 2: Coupling Analysis Without Action

**What goes wrong:** Team identifies hotspots but never refactors them. Analysis becomes shelfware.

**Why it happens:** Refactoring is "not a feature." Pressure to ship new functionality.

**How to avoid:**
- Allocate 20-30% of each sprint to refactoring
- Create small, focused refactoring tickets
- Link hotspots to bug patterns (business justification)
- Track coupling metrics over time

**Warning signs:** Hotspot list unchanged for 3+ months. Same modules appear in every bug investigation.

### Pitfall 3: ADR Bureaucracy

**What goes wrong:** ADRs become required for every decision. Team resists writing them. Process dies.

**Why it happens:** Overenthusiastic adoption without clear scope.

**How to avoid:**
- Only require ADRs for decisions affecting 3+ modules
- Keep ADRs short (1 page max)
- Don't require committee approval
- Accept "Proposed -> Accepted" transition by author after 48hr comment period

**Warning signs:** ADR backlog. Decisions made without ADRs and then back-filled.

### Pitfall 4: Enforcing Boundaries Before Understanding Them

**What goes wrong:** Team adds strict lint rules before understanding current state. Build breaks everywhere.

**Why it happens:** Enthusiasm for enforcement without baseline assessment.

**How to avoid:**
- Run dependency analysis first (report mode, not error mode)
- Document current violations
- Create incremental plan to fix violations
- Add enforcement gradually (warn first, then error)

**Warning signs:** CI disabled or rules ignored. Developers frustrated.

### Pitfall 5: Feature Flags as Module Substitute

**What goes wrong:** Team uses feature flags to hide cross-cutting code instead of proper module boundaries.

**Why it happens:** Feature flags feel like isolation. Quick fix for coupling.

**How to avoid:**
- Feature flags hide incomplete features, not coupling problems
- If a flag touches 10+ files, use Branch by Abstraction (Phase 1)
- Refactor coupling, then add flag if needed

**Warning signs:** Flags never removed. Same flag checked in many modules.

### Pitfall 6: Ignoring Runtime Coupling

**What goes wrong:** Static analysis shows clean dependencies, but runtime is tightly coupled via global state.

**Why it happens:** Static analysis doesn't see state management coupling.

**How to avoid:**
- Include state management in coupling analysis
- Zustand/Redux stores should be scoped per feature
- Global state should be minimal (auth token, theme)

**Warning signs:** Every feature test requires complex global state setup.

## Code Examples

Verified patterns from official sources:

### Dependency-Cruiser Configuration

```javascript
// .dependency-cruiser.js
// Source: https://github.com/sverweij/dependency-cruiser

module.exports = {
  forbidden: [
    // No circular dependencies
    {
      name: "no-circular",
      severity: "error",
      from: { pathNot: "^(node_modules)" },
      to: { circular: true }
    },

    // Features cannot depend on other features
    {
      name: "no-feature-to-feature",
      comment: "Features should be independent. Use shared services for cross-feature communication.",
      severity: "error",
      from: { path: "^src/features/([^/]+)/" },
      to: {
        path: "^src/features/(?!$1)[^/]+/",
      }
    },

    // Shared cannot depend on features
    {
      name: "no-shared-to-features",
      comment: "Shared components must be feature-agnostic.",
      severity: "error",
      from: { path: "^src/shared/" },
      to: { path: "^src/features/" }
    },

    // Core cannot depend on features or shared
    {
      name: "no-core-to-higher-layers",
      comment: "Core abstractions must be independent.",
      severity: "error",
      from: { path: "^src/core/" },
      to: { path: "^src/(features|shared)/" }
    },

    // Only import from feature's index.ts (public API)
    {
      name: "respect-feature-public-api",
      comment: "Import from feature's index.ts, not internal files.",
      severity: "warn",
      from: { pathNot: "^src/features/([^/]+)/" },
      to: {
        path: "^src/features/([^/]+)/(?!index)",
        pathNot: "\\.(test|spec)\\."
      }
    }
  ],

  options: {
    doNotFollow: { path: "node_modules" },
    tsConfig: { fileName: "tsconfig.json" },
    reporterOptions: {
      text: { highlightFocused: true }
    }
  }
};
```

### Running Dependency Analysis

```bash
# Check for violations (CI integration)
npx depcruise src --config .dependency-cruiser.js

# Generate visual graph
npx depcruise src --include-only "^src" --output-type dot | dot -T svg > dependency-graph.svg

# Focus on specific feature
npx depcruise src/features/video --include-only "^src" --output-type dot | dot -T svg > video-deps.svg

# Report mode (no errors, just info)
npx depcruise src --config .dependency-cruiser.js --output-type err-html > dep-report.html
```

### TypeScript Path Aliases for Module Boundaries

```json
// tsconfig.json
{
  "compilerOptions": {
    "baseUrl": "./src",
    "paths": {
      "@app/*": ["app/*"],
      "@features/*": ["features/*"],
      "@shared/*": ["shared/*"],
      "@core/*": ["core/*"]
    }
  }
}
```

```javascript
// babel.config.js (for Metro bundler)
module.exports = {
  presets: ['module:metro-react-native-babel-preset'],
  plugins: [
    ['module-resolver', {
      root: ['./src'],
      alias: {
        '@app': './src/app',
        '@features': './src/features',
        '@shared': './src/shared',
        '@core': './src/core'
      }
    }]
  ]
};
```

### ADR Directory Structure

```
docs/
└── adr/
    ├── README.md              # How to write ADRs
    ├── 0001-feature-based-architecture.md
    ├── 0002-state-management-zustand.md
    ├── 0003-video-player-strategy.md
    └── template.md            # Copy this for new ADRs
```

```markdown
<!-- docs/adr/README.md -->
# Architecture Decision Records

## What is an ADR?

An ADR documents a significant architecture decision along with its context
and consequences. We use ADRs to:

- Record decisions for future reference
- Communicate decisions to the team
- Prevent revisiting settled decisions
- Onboard new team members

## When to Write an ADR

Write an ADR when:
- Introducing a new pattern or library
- Changing how modules communicate
- Establishing conventions across the codebase
- Making a decision that affects 3+ modules

## How to Write an ADR

1. Copy `template.md` to `NNNN-short-title.md`
2. Fill in Context, Decision, Consequences
3. Submit PR for team review (48hr comment period)
4. Merge when no blocking objections
5. Update status to "Accepted"

## ADR Index

| ID | Title | Status | Date |
|----|-------|--------|------|
| 0001 | Feature-based architecture | Accepted | 2026-02-08 |
| 0002 | State management with Zustand | Accepted | 2026-02-10 |
```

### Example ADR

```markdown
<!-- docs/adr/0001-feature-based-architecture.md -->
# ADR-0001: Feature-Based Module Architecture

**Status:** Accepted
**Date:** 2026-02-08
**Deciders:** [Team members]

## Context

Our codebase has grown to 200+ components with significant coupling between
features. Changes to authentication affect video playback. Changes to
payment affect profile. Risk assessment shows most PRs touch 4+ modules.

Layer-based organization (components/, hooks/, services/) creates cross-cutting
dependencies where unrelated features share folders.

## Decision

We will organize code by feature/domain rather than by file type:

```
src/features/
├── video/
├── auth/
├── payment/
└── profile/
```

Each feature:
- Contains its own components, hooks, services, types
- Exports only public API via `index.ts`
- Cannot import from other features directly
- Depends only on `@shared/` and `@core/`

We will enforce boundaries with dependency-cruiser and TypeScript path aliases.

## Consequences

### Positive
- Changes are contained to affected feature
- Blast radius is predictable from folder structure
- New developers understand ownership immediately
- Features can be developed in parallel

### Negative
- Some code duplication between features (acceptable)
- Cross-feature features require shared service design
- Migration effort for existing code

### Neutral
- Need to establish shared service patterns for cross-feature communication
- Requires ongoing discipline in code review
```

### Feature Module Template

```typescript
// features/[feature-name]/index.ts - Public API only

// Components
export { FeatureScreen } from './screens/FeatureScreen';
export { FeatureCard } from './components/FeatureCard';

// Hooks
export { useFeature } from './hooks/useFeature';

// Types
export type { FeatureItem, FeatureState } from './types';

// DO NOT EXPORT internal implementation:
// - Internal components
// - Internal hooks
// - Service implementations
// - Internal types
```

### Change Coupling Analysis Script

```bash
#!/bin/bash
# scripts/coupling-analysis.sh
# Find files that frequently change together

echo "=== Most Changed Files (Last 6 Months) ==="
git log --name-only --pretty=format: --since="6 months ago" | \
  grep -E "^src/" | sort | uniq -c | sort -rn | head -20

echo ""
echo "=== Files That Change With auth/AuthService.ts ==="
git log --pretty=format: --name-only -- src/features/auth/AuthService.ts | \
  grep -v AuthService | grep -E "^src/" | sort | uniq -c | sort -rn | head -10

echo ""
echo "=== Commits Touching Multiple Features ==="
git log --oneline --since="3 months ago" | while read commit msg; do
  features=$(git show --name-only --pretty=format: $commit | \
    grep -oE "src/features/[^/]+" | sort -u | wc -l)
  if [ "$features" -gt 1 ]; then
    echo "$commit: $features features - $msg"
  fi
done | head -20
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Layer-based organization | Feature-based modules | 2020-2022 | 50%+ reduction in cross-cutting changes |
| Verbal architecture decisions | ADRs in version control | 2018+ | Decisions preserved, onboarding faster |
| Static dependency analysis only | Change coupling + static | 2019+ | Identifies runtime coupling patterns |
| Manual boundary review | Automated lint rules | 2020+ | Catches violations before merge |
| Monolithic state management | Feature-scoped state | 2021+ | Reduces state coupling |

**Current trends (2026):**
- AI-assisted dependency analysis (emerging but not mature)
- Module federation for React Native (experimental with Re.Pack)
- Domain-driven design principles applied to mobile
- Micro-frontends for mobile (via Webpack code splitting)
- Event-driven architecture for cross-feature communication

**Deprecated/outdated:**
- Layer-based organization for large apps (leads to coupling)
- Wiki-based architecture documentation (not version controlled)
- All-in-one Redux store (couples features via shared state)
- Manual dependency tracking (error-prone, not scalable)

## Open Questions

1. **Feature-to-Feature Communication Pattern**
   - What we know: Features should not import from each other directly
   - What's unclear: What pattern for cross-feature coordination? (Events? Shared services? Mediator?)
   - Recommendation: Document in ADR when first cross-feature need arises. Start with shared service.

2. **Existing Codebase Migration**
   - What we know: Current codebase likely has mixed organization
   - What's unclear: Scope of refactoring needed
   - Recommendation: Run dependency analysis first to assess current state. Create incremental migration plan.

3. **State Management Coupling**
   - What we know: Global Redux/Zustand stores create coupling
   - What's unclear: Current state management patterns
   - Recommendation: Feature-scoped stores for feature state. Minimal global state (auth, theme).

4. **Coupling Metrics Baseline**
   - What we know: Change coupling analysis requires git history
   - What's unclear: Current coupling metrics for this codebase
   - Recommendation: Run coupling analysis script early in phase. Establish baseline before refactoring.

5. **ADR Adoption Velocity**
   - What we know: Too many required ADRs kills adoption
   - What's unclear: Right threshold for "significant" decisions
   - Recommendation: Start with "3+ modules affected" threshold. Adjust based on team feedback.

## Sources

### Primary (HIGH confidence)
- [Martin Fowler - Modularizing React Applications](https://martinfowler.com/articles/modularizing-react-apps.html) - Layered architecture, separation of concerns, dependency rules
- [dependency-cruiser Documentation](https://github.com/sverweij/dependency-cruiser) - Configuration, rules, circular dependency detection (Context7)
- [AWS Architecture Blog - Master ADRs](https://aws.amazon.com/blogs/architecture/master-architecture-decision-records-adrs-best-practices-for-effective-decision-making/) - ADR template, best practices
- [ADR GitHub](https://adr.github.io/) - ADR standards, templates, status lifecycle
- [CodeScene - Change Coupling](https://docs.enterprise.codescene.io/versions/6.0.5/guides/technical/change-coupling.html) - Change coupling analysis, hotspot identification

### Secondary (MEDIUM confidence)
- [React Native Example - Architecture Patterns](https://reactnativeexample.com/react-native-app-architecture-patterns-complete-guide-2025/) - Feature-based vs layer-based organization
- [Medium - Modular Architecture in React Native](https://the-expert-developer.medium.com/modular-architecture-in-react-native-for-scalable-mobile-apps-f1dc6d555201) - Module boundary patterns
- [OneUpTime - Structure Large-Scale React Native](https://oneuptime.com/blog/post/2026-01-15-structure-react-native-applications/view) - 2026 best practices
- [MobiDev - Application Refactoring Strategy](https://mobidev.biz/blog/application-refactoring-strategy-techniques-best-practices) - Incremental refactoring, prioritization

### Tertiary (LOW confidence)
- Various Medium articles on React Native architecture
- Community discussions on module boundaries
- Team-specific adaptations will be needed

## Metadata

**Confidence breakdown:**
- Separation of concerns: HIGH - Martin Fowler's modularization article is authoritative
- Coupling analysis: HIGH - dependency-cruiser documentation verified via Context7
- Module boundaries: MEDIUM - Patterns established but team-specific adaptation needed
- ADR process: HIGH - AWS and industry standard templates verified
- Refactoring prioritization: MEDIUM - General principles apply, specific roadmap requires codebase analysis

**Research date:** 2026-02-08
**Valid until:** 2026-04-08 (60 days - architectural patterns are stable)
