# Coupling Hotspots Analysis

## Overview

Change coupling analysis identifies tightly coupled code by examining which files change together in version control. Unlike static dependency analysis that only shows import relationships, change coupling reveals **runtime coupling** that static analysis misses.

When files frequently change together, it indicates:
- Hidden dependencies not visible in imports
- Shared assumptions about data formats or behavior
- Violation of module boundaries
- Candidates for refactoring to reduce blast radius

**Methodology Source:** [CodeScene Change Coupling Analysis](https://docs.enterprise.codescene.io/versions/6.0.5/guides/technical/change-coupling.html)

## Analysis Methodology

### 1. Most Changed Files (Churn Analysis)

Files with the most commits indicate high activity areas. High churn often correlates with:
- **God components** that do too much
- **Configuration hotspots** that many features depend on
- **Core utilities** that lack clear boundaries

**Signal:** 20+ changes in 6 months warrants investigation.

### 2. Files That Change Together (Temporal Coupling)

Files modified in the same commit reveal hidden dependencies. Categories:
- **Intentional coupling:** Type definition + implementation
- **Hidden coupling:** Unrelated features that share assumptions
- **Cascading changes:** One change forces many others

**Signal:** 5+ co-changes between unrelated modules indicates problematic coupling.

### 3. Cross-Feature Changes (Boundary Violations)

Commits touching multiple features indicate module boundaries are not respected:
- Changes should ideally stay within a single feature
- Cross-feature commits require broader testing (higher blast radius)
- May indicate features share too much internal state

**Signal:** >30% of commits touching multiple features indicates architectural issues.

### 4. File Co-Change Frequency (Coupling Pairs)

The most revealing metric: which file pairs always change together?
- High frequency = hidden dependency
- Should either be in the same module or decoupled
- Priority refactoring candidates

**Signal:** File pair with 10+ co-changes should be analyzed for refactoring.

## Current Hotspots

> **Note:** This baseline was established on 2026-02-08 using `scripts/coupling-analysis.sh`.
> The repository has limited production source history (primarily planning documentation).
> Update this section when production codebase analysis is available.

### Analysis Period

- **Date:** 2026-02-08
- **Period:** Last 6 months
- **Tool:** `scripts/coupling-analysis.sh`

### Top Changed Files

| Rank | File | Changes | Category |
|------|------|---------|----------|
| 1 | src/components/VideoCard/VideoCard.stories.tsx | 1 | Storybook |
| 2 | src/components/Button/Button.stories.tsx | 1 | Storybook |

**Assessment:** Limited source history available. Storybook files are expected to change frequently during component development.

### Cross-Feature Changes

| Commits | Feature Areas | Assessment |
|---------|---------------|------------|
| 0 | N/A | No cross-feature commits detected |

**Assessment:** Current codebase shows good isolation. Monitor as features grow.

### File Co-Change Pairs

| Co-Changes | File Pair | Assessment |
|------------|-----------|------------|
| (none detected) | N/A | Insufficient history for pattern detection |

**Assessment:** Baseline to be established as commit history accumulates.

## Baseline Metrics

Track these metrics over time to measure architectural improvement.

| Metric | Baseline (2026-02-08) | Target | Status |
|--------|----------------------|--------|--------|
| Total commits analyzed | 128 | N/A | Baseline |
| Average src files per commit | 0 | <5 | Healthy |
| Cross-feature commits | 0 (0%) | <20% | Healthy |
| File pairs with 5+ co-changes | 0 | 0 | Healthy |

## Hotspot Categories

### God Components

Components that appear in many unrelated commits:
- **Current hotspots:** None detected
- **Watch list:** Core navigation, shared state management

**Refactoring approach:** Split into smaller, focused components with single responsibilities.

### Cross-Cutting Concerns

Files that appear across many features:
- **Current hotspots:** None detected
- **Watch list:** API client, analytics, error handling

**Refactoring approach:** Extract to `@shared/` with clear interfaces. Features depend on abstraction, not implementation.

### Hidden Dependencies

File pairs that always change together but shouldn't:
- **Current hotspots:** None detected
- **Watch list:** Type definitions + multiple consumers, config + feature code

**Refactoring approach:**
1. Make dependencies explicit via imports
2. Use dependency injection or events for loose coupling
3. Consider if files belong in same module

## Recommendations

### Immediate Actions

1. **Run monthly analysis:** Schedule `scripts/coupling-analysis.sh` to run monthly
2. **Track metrics:** Update baseline metrics table after each analysis
3. **Review cross-feature commits:** Flag PRs touching 3+ feature areas for architecture review

### When Hotspots Are Detected

For each hotspot identified:

| Hotspot Type | Detection Signal | Recommended Action |
|--------------|------------------|-------------------|
| God component | 20+ changes/6mo | Create ADR for split strategy |
| Cross-feature commit | >30% cross-feature | Review module boundaries |
| High co-change pair | 10+ co-changes | Evaluate for merge or decoupling |

### Integration with Risk-Based QE

Change coupling data feeds into blast radius assessment (Phase 5):
- Files with many co-change partners have higher blast radius
- Cross-feature commits require broader test coverage
- Hotspots should trigger expanded testing scope

## Running the Analysis

```bash
# Run with default 6-month period
./scripts/coupling-analysis.sh

# Run with custom period (3 months)
./scripts/coupling-analysis.sh 3

# Run with custom period and minimum co-changes (12 months, 5+ co-changes)
./scripts/coupling-analysis.sh 12 5
```

**Output includes:**
- Most changed files (top 20)
- Large commits (4+ files)
- Cross-feature changes
- File co-change pairs
- Summary statistics

## Review Schedule

| Frequency | Action |
|-----------|--------|
| Monthly | Run analysis, update hotspot list |
| Quarterly | Review baseline metrics, set improvement targets |
| After major refactoring | Re-run to verify coupling reduction |

---

*Last updated: 2026-02-08*
*Analysis script: `scripts/coupling-analysis.sh`*
