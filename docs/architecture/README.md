# Architecture Documentation

This directory contains architecture documentation for the React Native mobile app.

## Core Documents

| Document | Purpose |
|----------|---------|
| [Separation of Concerns](./separation-of-concerns.md) | Layer definitions and code organization principles |
| [Dependency Rules](./dependency-rules.md) | Allowed and forbidden dependencies between modules |
| [Coupling Hotspots](./coupling-hotspots.md) | Analysis of high-coupling areas and baseline metrics |
| [Refactoring Roadmap](./refactoring-roadmap.md) | Prioritized plan for reducing coupling |

## Related Documentation

- [Architecture Decision Records](../adr/README.md) - Significant architecture decisions
- [Coupling Analysis Script](../../scripts/coupling-analysis.sh) - Tool to identify hotspots

## Quick Start

**New to the codebase?**
Start with [Separation of Concerns](./separation-of-concerns.md) to understand how code is organized.

**Creating a new feature?**
See [Dependency Rules](./dependency-rules.md) for what imports are allowed.

**Need to make an architecture decision?**
Follow the [ADR process](../adr/README.md) for decisions affecting 3+ modules.

**Planning refactoring work?**
Check [Coupling Hotspots](./coupling-hotspots.md) for high-priority areas and [Refactoring Roadmap](./refactoring-roadmap.md) for the prioritized backlog.

## Architecture Principles

1. **Feature-based organization:** Code is organized by feature/domain, not by file type
2. **Inward dependencies:** Features depend on shared and core, never on each other
3. **Public APIs only:** Import from feature index.ts, not internal files
4. **Measured improvement:** Coupling metrics are tracked and improved over time

## Project Structure

```
src/
├── app/                    # App shell, navigation, providers
├── features/               # Feature modules (one per bounded context)
│   ├── video/
│   ├── auth/
│   ├── profile/
│   └── payment/
├── shared/                 # Reusable UI components and hooks
└── core/                   # Core abstractions (feature flags, API client)
```

## Enforcement

Architecture rules are enforced via:

| Level | Mechanism | Status |
|-------|-----------|--------|
| **Documentation** | This guide + dependency rules | Active |
| **Code Review** | Manual verification of patterns | Active |
| **Automated** | dependency-cruiser rules | Planned |

### Running Dependency Analysis

```bash
# Check for violations (once dependency-cruiser is configured)
npx depcruise src --config .dependency-cruiser.js

# Run coupling analysis (change coupling from git history)
./scripts/coupling-analysis.sh
```

## Key Decisions

Major architecture decisions are documented as ADRs:

| ADR | Decision | Status |
|-----|----------|--------|
| 0001 | Feature-based module architecture | Accepted |

See [Architecture Decision Records](../adr/README.md) for the full list.

## Getting Help

- **Architecture questions:** Ask in #mobile-engineering or tag the tech lead
- **Coupling analysis help:** See [Coupling Hotspots](./coupling-hotspots.md) for methodology
- **Proposing changes:** Create an ADR following the [ADR process](../adr/README.md)

---

*Last updated: 2026-02-08*
