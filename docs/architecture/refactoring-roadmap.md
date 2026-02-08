# Refactoring Roadmap

## Overview

This roadmap converts coupling hotspot findings into actionable refactoring work items. The goal is to systematically reduce coupling and improve code maintainability without disrupting feature delivery.

**Key insight:** Coupling analysis without action becomes shelfware. This roadmap ensures hotspots are addressed with business justification and measurable success criteria.

**Source data:** [Coupling Hotspots Analysis](./coupling-hotspots.md)

## Refactoring Principles

### 1. Allocate Time for Tech Debt

Dedicate **20-30% of each sprint** to refactoring and tech debt reduction. This prevents the "refactoring backlog that never gets done" anti-pattern.

**Implementation:**
- Reserve 2-3 story points per developer per sprint for refactoring
- Rotate refactoring tasks to spread architectural knowledge
- Track time spent on refactoring vs feature work

### 2. Small, Focused Tickets

**Never big-bang rewrites.** Each refactoring ticket should:
- Touch 5-15 files maximum
- Complete in 1-2 days
- Have clear before/after verification
- Be independently deployable

**Anti-pattern:** "Refactor the video module" (too broad)
**Good pattern:** "Extract VideoBuffering service from VideoPlayer component"

### 3. Link to Hotspot Analysis

Every refactoring ticket must reference the coupling analysis that justifies it:
- Which hotspot category triggered this work?
- What metric will improve after completion?
- What blast radius reduction is expected?

This provides **business justification** for refactoring work.

### 4. Measure Improvement

Track coupling metrics before and after refactoring:
- Run `scripts/coupling-analysis.sh` before starting
- Document baseline in ticket
- Re-run after completion
- Update baseline in coupling-hotspots.md

## Prioritization Framework

| Priority | Criteria | Timeline | Examples |
|----------|----------|----------|----------|
| **P1 - Critical** | Bug cascade source, blocks features, security risk | Next 2 sprints | Circular dependency causing initialization crash |
| **P2 - High** | High churn rate, frequently in incidents, >20 changes/6mo | Next quarter | God component appearing in most bug fixes |
| **P3 - Medium** | Cross-cutting changes, code smell, maintenance burden | Opportunistic | Files with 5+ co-change partners |
| **P4 - Low** | Suboptimal but stable, rarely modified | Document but defer | Legacy code with low change frequency |

### Priority Escalation Rules

Automatically escalate to P1 if:
- Same file appears in 3+ production bugs within 2 sprints
- Circular dependency causes test flakiness
- Cross-feature coupling blocks a planned feature
- Security vulnerability in tightly coupled code

## Refactoring Patterns by Hotspot Type

### God Components

**Signal:** Component with 500+ lines, imported by 10+ files, or 20+ changes/6mo.

**Pattern:** Extract and Delegate

```typescript
// BEFORE: VideoPlayer.tsx (800 lines)
// Does: playback, controls, quality, analytics, captions

// AFTER: Split into focused components
src/features/video/
├── VideoPlayer.tsx       // Orchestration only (100 lines)
├── VideoControls.tsx     // Playback controls
├── VideoQuality.tsx      // Quality selection
├── VideoAnalytics.tsx    // Analytics tracking
└── VideoCaptions.tsx     // Caption rendering
```

**Steps:**
1. Identify responsibilities in god component
2. Extract one responsibility at a time
3. Create unit tests for extracted component
4. Use composition in original component
5. Verify no behavior change

### Cross-Feature Coupling

**Signal:** Features directly importing from each other, >30% cross-feature commits.

**Pattern:** Extract to Shared Service

```typescript
// BEFORE: features/video/ imports from features/auth/
import { getUserToken } from '@features/auth/services/auth';

// AFTER: Shared service in core
import { useAuth } from '@core/auth';

// @core/auth/ provides:
// - useAuth() hook for current user state
// - withAuth() HOC for protected screens
// - Event: 'auth:logout' for cleanup triggers
```

**Steps:**
1. Identify cross-feature dependencies
2. Determine if dependency is on data or behavior
3. Extract to @shared/ (UI) or @core/ (services)
4. Update all consumers to use shared abstraction
5. Add dependency-cruiser rule to prevent regression

### Hidden Dependencies

**Signal:** File pairs with 10+ co-changes but no import relationship.

**Pattern:** Make Dependency Explicit

```typescript
// BEFORE: Config and feature always change together
// config/api.ts changes → features/video/VideoService.ts changes
// Hidden assumption: VideoService reads config.API_BASE_URL

// AFTER: Explicit dependency injection
class VideoService {
  constructor(private config: { apiBaseUrl: string }) {}
}

// Or use environment-aware factory
const videoService = createVideoService({
  apiBaseUrl: Config.get('API_BASE_URL')
});
```

**Steps:**
1. Identify file pair with high co-change frequency
2. Determine the hidden dependency (shared constant, assumed format, etc.)
3. Make dependency explicit via parameter or interface
4. Consider if files should be in same module
5. Document decision in ADR if significant

### Circular Dependencies

**Signal:** dependency-cruiser "no-circular" rule failure.

**Pattern:** Dependency Inversion

```typescript
// BEFORE: Circular dependency
// A.ts → B.ts → C.ts → A.ts

// AFTER: Extract interface, invert dependency
// A.ts → IB (interface)
// B.ts implements IB
// C.ts → IB (interface)

// Create interface in @core/ or shared location
// Implementations depend on interface
// Consumers depend on interface
```

**Steps:**
1. Run `npx depcruise src --config .dependency-cruiser.js` to identify cycles
2. Find the weakest link in the cycle (easiest to break)
3. Extract interface for that component
4. Move interface to lower-level module (@shared/ or @core/)
5. Update imports to use interface
6. Verify cycle is broken

## Current Refactoring Backlog

> **Note:** This repository has limited production source history. The backlog below will be populated as coupling hotspots are identified through monthly analysis.

| Hotspot | Type | Priority | Refactoring Approach | Effort | Success Metric |
|---------|------|----------|---------------------|--------|----------------|
| *Backlog to be populated as hotspots are identified* | | | | | |

### Backlog Population Process

When hotspots are detected:

1. **Add to backlog:** Create row with hotspot details
2. **Assign priority:** Use prioritization framework above
3. **Define approach:** Select pattern from section above
4. **Estimate effort:** S (1-2 days), M (3-5 days), L (1-2 weeks)
5. **Set success metric:** Measurable outcome (e.g., "Reduce co-changes from 15 to <5")
6. **Create ticket:** Link to this roadmap entry

### Example Backlog Entry

| Hotspot | Type | Priority | Refactoring Approach | Effort | Success Metric |
|---------|------|----------|---------------------|--------|----------------|
| VideoPlayer.tsx | God component | P2 | Extract VideoControls, VideoQuality, VideoAnalytics | M | <200 lines, <5 changes/6mo |
| features/video → features/auth | Cross-feature | P2 | Extract auth state to @core/auth | S | Zero cross-feature imports |
| config/api.ts + VideoService.ts | Hidden dependency | P3 | Dependency injection for API config | S | Co-changes drop from 12 to 0 |

## Success Metrics

Track these metrics to measure refactoring progress.

### Primary Metrics

| Metric | How to Measure | Target | Current |
|--------|---------------|--------|---------|
| Average files per commit | `scripts/coupling-analysis.sh` | <5 files | 0 (baseline) |
| Cross-feature commits % | `scripts/coupling-analysis.sh` | <20% | 0% (baseline) |
| dependency-cruiser violations | `npx depcruise src` | 0 errors | Not enforced yet |
| P1 hotspots count | Manual review | 0 | 0 |

### Secondary Metrics

| Metric | How to Measure | Target |
|--------|---------------|--------|
| Bug recurrence in refactored areas | Jira/ticket tracking | 50% reduction |
| Time to change in refactored modules | PR lead time | 25% reduction |
| Test coverage in refactored areas | Jest coverage report | >80% |
| Lines of code in god components | Manual review | <300 lines |

### Tracking Over Time

Update metrics after each:
- Monthly coupling analysis run
- Major refactoring completion
- Quarterly roadmap review

## Review Cadence

| Frequency | Action | Owner |
|-----------|--------|-------|
| **Monthly** | Run coupling analysis, update hotspot priorities | Tech Lead |
| **Quarterly** | Review roadmap progress, adjust sprint allocation | Engineering Manager |
| **After major refactoring** | Re-run analysis, verify improvement | Developer |

### Monthly Review Checklist

- [ ] Run `scripts/coupling-analysis.sh`
- [ ] Compare metrics to previous month
- [ ] Update Current Hotspots in coupling-hotspots.md
- [ ] Add new items to refactoring backlog
- [ ] Re-prioritize backlog based on new data
- [ ] Select 2-3 items for next sprint's refactoring allocation

### Quarterly Review Checklist

- [ ] Review sprint allocation for refactoring (target: 20-30%)
- [ ] Assess progress on P1 and P2 items
- [ ] Update baseline metrics targets
- [ ] Identify any new hotspot categories
- [ ] Plan any larger refactoring initiatives

## Getting Started

Immediate next steps to begin architecture improvements:

- [ ] **Install dependency-cruiser:** `npm install --save-dev dependency-cruiser`
- [ ] **Initialize configuration:** `npx depcruise --init`
- [ ] **Run initial analysis:** `npx depcruise src --config .dependency-cruiser.js`
- [ ] **Address circular dependencies (P1):** Fix any circular dependency violations
- [ ] **Schedule first refactoring tickets:** Add 2-3 items to next sprint
- [ ] **Set up monthly analysis:** Add `scripts/coupling-analysis.sh` to monthly routine

### First Refactoring Sprint

For the first sprint with refactoring allocation:

1. Run coupling analysis to establish fresh baseline
2. Identify 1-2 quick wins (P2 or P3 with small effort)
3. Create focused tickets with clear success metrics
4. Complete refactoring with before/after verification
5. Update metrics to show improvement

### Quick Win Candidates

Common quick wins that provide immediate value:
- Fix circular dependencies flagged by dependency-cruiser
- Split one obvious god component into 2-3 focused components
- Extract one cross-feature dependency to @shared/ or @core/
- Add missing public API index.ts to feature modules

---

*Last updated: 2026-02-08*
*Source: [Coupling Hotspots Analysis](./coupling-hotspots.md)*
*Analysis script: `scripts/coupling-analysis.sh`*
