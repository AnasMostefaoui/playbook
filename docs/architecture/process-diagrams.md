# Mobile Team Process Diagrams

Visual guides for key processes in the Mobile Team Operating Playbook.

> **Tip:** These diagrams render in GitHub, VS Code (with Mermaid extension), and most markdown viewers.

---

## Quality = Speed (Not Bureaucracy)

```mermaid
flowchart LR
    subgraph "OLD WAY (Slow)"
        A1[Big PR] --> A2[Long review]
        A2 --> A3[Bugs found late]
        A3 --> A4[QE restarts testing]
        A4 --> A5[Release delayed]
    end

    subgraph "NEW WAY (Fast)"
        B1[Small PR] --> B2[Quick review]
        B2 --> B3[Tests catch bugs early]
        B3 --> B4[QE tests only changes]
        B4 --> B5[Release on schedule]
    end
```

| Practice | Why It's FASTER (Not Slower) |
|----------|------------------------------|
| Small PRs (< 400 lines) | Reviewed in hours, not days. Less back-and-forth. |
| Write tests as you code | Bugs caught in minutes, not weeks. No rework. |
| Feature flags | Merge incomplete work. Unblocked immediately. |
| Risk-based QE | Test what changed, not everything. QE unblocked. |
| Trunk-based dev | No merge conflicts. No parallel RC chaos. |
| OTA updates | Ship JS fixes in hours, not weeks. |

**The math:**
- Rush a 1000-line PR → 3 days review + bugs found in QE + rework = **2 weeks**
- Ship five 200-line PRs → same-day reviews + bugs caught by tests = **3 days**

> **Quality isn't a gate that slows you down. It's the infrastructure that lets you go fast without breaking things.**

---

---

## Table of Contents

1. [PR Lifecycle](#1-pr-lifecycle)
2. [Release Train Timeline](#2-release-train-timeline)
3. [Hotfix Decision Tree](#3-hotfix-decision-tree)
4. [OTA Staged Rollout](#4-ota-staged-rollout)
5. [Risk Assessment Flow](#5-risk-assessment-flow)
6. [Test Pyramid](#6-test-pyramid)
7. [Feature Flag Lifecycle](#7-feature-flag-lifecycle)
8. [Branch Strategy](#8-branch-strategy)
9. [Module Dependencies](#9-module-dependencies)
10. [QE Workflow](#10-qe-workflow)
11. [Standup Flow](#11-standup-flow)

---

## 1. PR Lifecycle

The journey from code change to merged PR.

```mermaid
flowchart LR
    subgraph Developer
        A[Create Branch] --> B[Write Code]
        B --> C[Write Tests]
        C --> D[Commit]
        D --> E[Push]
    end

    subgraph CI Pipeline
        E --> F{CI Checks}
        F -->|Lint| G[ESLint]
        F -->|Types| H[TypeScript]
        F -->|Tests| I[Jest]
        F -->|Build| J[Metro]
    end

    subgraph Review
        G & H & I & J --> K{All Pass?}
        K -->|No| B
        K -->|Yes| L[Request Review]
        L --> M{Review}
        M -->|Changes| B
        M -->|Approved| N[Merge to Main]
    end

    subgraph Post-Merge
        N --> O[Delete Branch]
        O --> P{JS Only?}
        P -->|Yes| Q[OTA Deploy]
        P -->|No| R[Next Release]
    end
```

**Key Points:**
- CI must pass before review
- Branch deleted after merge
- JS-only changes deploy via OTA automatically

---

## 2. Release Train Timeline

Biweekly release cadence with parallel development.

### The Key Insight: Main Never Stops

```mermaid
flowchart TD
    subgraph "Common Misconception ❌"
        M1[Main freezes during release]
    end

    subgraph "Reality ✅"
        M2[Main continues for NEXT release]
        M3[Release branch is a snapshot]
        M4[Only cherry-picks go to release branch]
    end
```

### How Two Releases Overlap

```mermaid
gitGraph
    commit id: "feat-A"
    commit id: "feat-B"
    commit id: "feat-C" tag: "v9.5.0 cut here"
    branch release/9.5.0
    checkout main
    commit id: "feat-D (v9.6.0)"
    commit id: "feat-E (v9.6.0)"
    checkout release/9.5.0
    commit id: "cherry-pick fix"
    commit id: "submit to stores"
    checkout main
    commit id: "feat-F (v9.6.0)"
    commit id: "feat-G (v9.6.0)"
```

### Timeline Explained

```mermaid
gantt
    title Release Train: v9.5.0 and v9.6.0 Overlap
    dateFormat  YYYY-MM-DD

    section Main Branch
        v9.5.0 features      :a1, 2026-02-03, 14d
        Branch Cut           :milestone, m2, 2026-02-17, 0d
        v9.6.0 features      :a2, 2026-02-17, 14d

    section v9.5.0 Release
        Last Call Announced  :milestone, m1, 2026-02-13, 0d
        QE + Fixes           :a3, 2026-02-17, 2d
        Submit               :milestone, m3, 2026-02-19, 0d
        Rollout              :a4, 2026-02-19, 3d
        Branch Deleted       :milestone, m4, 2026-02-22, 0d
```

> **Reading the chart:** The branch cut (Feb 17) marks the exact point where v9.5.0 features end and v9.6.0 features begin on main. Everything before that line goes into v9.5.0. Everything after goes into v9.6.0.

### What "Last Call" Means (Not "Freeze")

```mermaid
flowchart TD
    A[Thursday: Last Call Announced] --> B{What's your PR status?}

    B -->|Already merged| C[✅ Included in v9.5.0]
    B -->|In review, tests passing| D{Will review complete by Friday?}
    B -->|Still in development| F[➡️ Goes in v9.6.0]
    B -->|Tests failing / bugs found| F

    D -->|Yes, approved + merged| C
    D -->|No, or issues found| F

    F --> G[Continue working at normal pace]
    G --> H[Merge when ready - goes to v9.6.0]

    subgraph "The Golden Rule"
        I[Never rush to meet a release]
        J[Quality > Schedule]
        K[Next train leaves in 2 weeks]
    end

    style F fill:#74c0fc
    style G fill:#51cf66
    style I fill:#ffd43b
    style J fill:#ffd43b
    style K fill:#ffd43b
```

**The healthy mindset:**

| PR Status at Last Call | Action | Why |
|------------------------|--------|-----|
| ✅ Merged | In this release | Already done |
| 🔍 In review, tests pass | Can make it IF approved by Friday | No rushing, normal review |
| 🚧 Still coding | Next release | Don't rush = don't create bugs |
| ❌ Tests failing | Next release | Fix properly, don't ship broken |
| 🐛 Bugs found in review | Next release | Quality over schedule |

> **Remember:** The release train runs every 2 weeks. Missing one train is not a crisis — shipping bugs is.

### The Two Parallel Tracks

```mermaid
flowchart LR
    subgraph "Main Branch (never stops)"
        M1[v9.5.0 features] --> M2[Branch cut point]
        M2 --> M3[v9.6.0 features]
        M3 --> M4[v9.6.0 continues...]
    end

    subgraph "Release Branch (short-lived)"
        M2 -.->|snapshot| R1[release/9.5.0]
        R1 --> R2[QE testing]
        R2 --> R3[Cherry-pick fixes]
        R3 --> R4[Submit to stores]
        R4 --> R5[Delete branch]
    end

    subgraph "Cherry-picks (critical fixes only)"
        M3 -.->|critical bug found| R3
    end
```

### Commit-Level View: Normal Release (No Bugs)

This shows a clean release with no bugs found.

```mermaid
gitGraph
    commit id: "feat-1 (9.5.0)"
    commit id: "feat-2 (9.5.0)"
    commit id: "feat-3 (9.5.0)"
    branch release/9.5.0
    commit id: "bump-version"
    checkout main
    commit id: "feat-4 (9.6.0)"
    commit id: "feat-5 (9.6.0)"
    checkout release/9.5.0
    commit id: "submit-to-stores" tag: "v9.5.0"
    checkout main
    commit id: "feat-6 (9.6.0)"
```

**Reading this diagram:**
- **Branch point**: Release branch created after `feat-3` — that's the cut point
- **Main continues**: `feat-4`, `feat-5`, `feat-6` are v9.6.0 work (happens in parallel)
- **Release branch**: Only has version bump and submission — no feature work

---

### Commit-Level View: Bug Found During QE

What happens when QE finds a bug in the release candidate.

```mermaid
gitGraph
    commit id: "feat-1 (9.5.0)"
    commit id: "feat-2 (9.5.0)"
    commit id: "feat-3 (9.5.0)"
    branch release/9.5.0
    commit id: "bump-version"
    checkout main
    commit id: "feat-4 (9.6.0)"
    commit id: "BUG-FIX-101" type: HIGHLIGHT
    commit id: "feat-5 (9.6.0)"
    checkout release/9.5.0
    commit id: "pick-BUG-FIX-101" type: HIGHLIGHT
    commit id: "submit" tag: "v9.5.0"
    checkout main
    commit id: "feat-6 (9.6.0)"
```

**The bug fix flow (numbered steps):**

```
1. QE tests release/9.5.0, finds bug
2. Developer creates PR to fix bug on MAIN (not release branch)
3. PR merged to main as "BUG-FIX-101"
4. Developer runs: git cherry-pick <commit-hash> on release branch
5. Cherry-picked commit appears as "pick-BUG-FIX-101" on release
6. Both branches now have the fix
```

**Why fix on main first?**
- Fix goes into v9.6.0 automatically (no regression)
- Release branch only gets the specific fix
- Clean history on both branches

---

### Commit-Level View: Multiple Bugs During Release

A realistic scenario: 2 bugs during QE, 1 bug during rollout.

```mermaid
gitGraph
    commit id: "feat-1"
    commit id: "feat-2"
    commit id: "feat-3"
    branch release/9.5.0
    commit id: "bump"
    checkout main
    commit id: "feat-4"
    commit id: "FIX-BUG-A" type: HIGHLIGHT
    checkout release/9.5.0
    commit id: "pick-FIX-A" type: HIGHLIGHT
    checkout main
    commit id: "feat-5"
    commit id: "FIX-BUG-B" type: HIGHLIGHT
    checkout release/9.5.0
    commit id: "pick-FIX-B" type: HIGHLIGHT
    commit id: "submit"
    checkout main
    commit id: "feat-6"
    commit id: "FIX-BUG-C" type: REVERSE
    checkout release/9.5.0
    commit id: "pick-FIX-C" type: REVERSE
    commit id: "rollout-100" tag: "v9.5.0"
```

**Timeline of events:**
| When | What Happened | On Main | On Release |
|------|---------------|---------|------------|
| Day 1 | Branch cut | feat-3 is last 9.5.0 commit | Branch created |
| Day 2 | QE finds Bug A | FIX-BUG-A merged | Cherry-pick applied |
| Day 2 | QE finds Bug B | FIX-BUG-B merged | Cherry-pick applied |
| Day 3 | Submit to stores | feat-5, feat-6 continue | Submitted |
| Day 4 | Bug C found in 5% rollout | FIX-BUG-C merged | Cherry-pick applied |
| Day 5 | All clear | v9.6.0 continues | Rollout to 100% |

---

### Commit-Level View: Hotfix After Release Complete

Bug found in production AFTER the release branch was deleted.

```mermaid
gitGraph
    commit id: "v9.5.0-release" tag: "v9.5.0"
    commit id: "feat-A (9.6.0)"
    commit id: "feat-B (9.6.0)"
    commit id: "CRITICAL-FIX" type: REVERSE
    branch hotfix/9.5.1
    checkout hotfix/9.5.1
    commit id: "pick-CRITICAL" type: REVERSE
    commit id: "bump-9.5.1"
    commit id: "expedited-submit" tag: "v9.5.1"
    checkout main
    commit id: "feat-C (9.6.0)"
    commit id: "feat-D (9.6.0)"
```

**Hotfix scenario:**
1. v9.5.0 shipped, release branch deleted
2. Critical bug found in production (by users)
3. Fix created on main as `CRITICAL-FIX`
4. Create `hotfix/9.5.1` branch FROM the v9.5.0 tag (not from main!)
5. Cherry-pick the fix to hotfix branch
6. Expedited store submission

---

### Decision Tree: Where Does the Fix Go?

```mermaid
flowchart TD
    A[🐛 Bug Found] --> B{Where was it found?}

    B -->|During QE on release branch| C[Fix on main first]
    B -->|During staged rollout| C
    B -->|In production after release| D{Is release branch still alive?}

    D -->|Yes| C
    D -->|No| E[Create hotfix branch from tag]

    C --> F[Cherry-pick to release branch]
    E --> G[Cherry-pick to hotfix branch]

    F --> H[Continue release process]
    G --> I[Expedited submission]

    subgraph "Golden Rule"
        J[Always fix on main FIRST]
        K[Then cherry-pick to release/hotfix]
        L[Never commit directly to release branch]
    end
```

---

### Summary: What Happens When

| Day | Main Branch | Release Branch |
|-----|-------------|----------------|
| **Thursday** | "Last call for v9.5.0" announced | — |
| **Friday** | Keep merging PRs | — |
| **Monday AM** | Branch cut from main | Created from main |
| **Monday PM** | Start v9.6.0 work | QE testing begins |
| **Tuesday** | v9.6.0 development | Fix critical bugs (cherry-pick) |
| **Wednesday** | v9.6.0 development | Submit to stores |
| **Thu-Fri** | v9.6.0 development | Staged rollout |
| **Friday** | v9.6.0 development | Branch deleted |

**Key Points:**
- **Main never freezes** - only the release branch is short-lived
- **"Last call"** (not "freeze") = deadline to merge for this release
- **After branch cut**: main = next release, release branch = current release
- **Cherry-picks**: critical fixes go from main → release branch
- **Overlap is normal**: v9.5.0 is rolling out while v9.6.0 is being built

---

## 3. Hotfix Decision Tree

How to route production bugs.

```mermaid
flowchart TD
    A[🐛 Bug Detected in Production] --> B{Severity?}

    B -->|S0: Critical| C[Immediate Action]
    B -->|S1: Major| C
    B -->|S2: Minor| D[Next Release]
    B -->|S3: Low| D

    C --> E{Change Type?}

    E -->|JS Only| F[OTA Fast Path]
    E -->|Native Code| G[Native Fast Path]
    E -->|Unsure| H{Check Files}

    H -->|*.ts *.tsx *.js| F
    H -->|*.m *.swift *.java *.kt| G
    H -->|package.json| G
    H -->|Podfile| G

    subgraph "OTA Fast Path (2-4 hours)"
        F --> F1[Create hotfix branch]
        F1 --> F2[Fix + 1 reviewer]
        F2 --> F3[Merge to main]
        F3 --> F4[OTA deploy 5%]
        F4 --> F5{Metrics OK?}
        F5 -->|Yes| F6[Promote to 100%]
        F5 -->|No| F7[Rollback]
    end

    subgraph "Native Fast Path (24-48 hours)"
        G --> G1[Create hotfix branch]
        G1 --> G2[Fix + 1 reviewer]
        G2 --> G3[Cherry-pick to release]
        G3 --> G4[fastlane ship]
        G4 --> G5[Expedited Review]
        G5 --> G6[Staged Rollout]
    end
```

**Key Points:**
- S0/S1 severity triggers hotfix path
- JS-only = OTA (hours), Native = Store (days)
- 1 reviewer sufficient for hotfixes
- Always monitor metrics after deploy

---

## 4. OTA Staged Rollout

Progressive deployment with monitoring gates.

```mermaid
flowchart TD
    A[Merge to Main] --> B[Auto-Deploy to 5%]

    B --> C{Monitor 1 hour}
    C -->|Crash-free ≥ 99.9%| D[Manual: Promote to 25%]
    C -->|Crash-free < 99.9%| X[🚨 Auto-Rollback]

    D --> E{Monitor 2 hours}
    E -->|Crash-free ≥ 99.95%| F[Manual: Promote to 50%]
    E -->|Crash-free < 99.95%| X

    F --> G{Monitor 4 hours}
    G -->|Crash-free ≥ 99.95%| H[Manual: Promote to 100%]
    G -->|Crash-free < 99.95%| X

    H --> I[✅ Rollout Complete]
    X --> Y[Investigate & Fix]

    style X fill:#ff6b6b
    style I fill:#51cf66
```

```mermaid
flowchart LR
    subgraph "Canary"
        A[5%]
    end
    subgraph "Early Adopters"
        B[25%]
    end
    subgraph "Majority"
        C[50%]
    end
    subgraph "Full"
        D[100%]
    end

    A -->|1 hr + metrics OK| B
    B -->|2 hrs + metrics OK| C
    C -->|4 hrs + metrics OK| D
```

**Hotfix Compressed Rollout:**

```mermaid
flowchart LR
    A[5% Canary] -->|1 hour| B{Metrics OK?}
    B -->|Yes| C[100%]
    B -->|No| D[Rollback]
```

**Key Points:**
- 5% canary is automatic on merge
- Promotion requires manual approval
- Crash-free thresholds: 99.9% (canary), 99.95% (promotion)
- Hotfixes use compressed rollout (1hr then 100%)

---

## 5. Risk Assessment Flow

Determining test scope based on change blast radius.

```mermaid
flowchart TD
    A[PR Submitted] --> B[Analyze Changes]

    B --> C{Files Changed?}
    C -->|1-5 files| D1[Low Base]
    C -->|6-20 files| D2[Medium Base]
    C -->|20+ files| D3[High Base]

    D1 & D2 & D3 --> E{Modules Touched?}
    E -->|1 module| F1[Keep Level]
    E -->|2-3 modules| F2[Bump to Medium+]
    E -->|4+ modules| F3[Bump to High]

    F1 & F2 & F3 --> G{Critical Area?}
    G -->|Auth| H[Force High]
    G -->|Payments| H
    G -->|Core Components| H
    G -->|Schema Changes| H
    G -->|No| I[Keep Level]

    H & I --> J{Final Risk Level}

    J -->|Low| K[15 min: Smoke Suite]
    J -->|Medium| L[1-2 hrs: + Affected Journeys]
    J -->|High| M[5-8 hrs: Full E2E + Exploratory]

    style H fill:#ff6b6b
    style K fill:#51cf66
    style L fill:#ffd43b
    style M fill:#ff6b6b
```

**Risk Matrix Summary:**

```mermaid
quadrantChart
    title Risk Assessment Matrix
    x-axis Few Files --> Many Files
    y-axis Few Modules --> Many Modules
    quadrant-1 High Risk
    quadrant-2 Medium Risk
    quadrant-3 Low Risk
    quadrant-4 Medium Risk

    Small Change: [0.2, 0.2]
    Focused Refactor: [0.7, 0.2]
    Cross-Module: [0.3, 0.8]
    Major Change: [0.8, 0.8]
```

**Key Points:**
- Risk = files × modules × critical areas
- Auth/payments/core = always High
- QE time scales with risk level

---

## 6. Test Pyramid

Test levels and ownership.

```mermaid
flowchart TB
    subgraph "Test Pyramid"
        direction TB
        E2E[🔺 E2E Tests<br/>Slow, Expensive<br/>QE Owned]
        INT[🔶 Integration Tests<br/>Medium Speed<br/>Developer Owned]
        UNIT[🟩 Unit Tests<br/>Fast, Cheap<br/>Developer Owned]
    end

    E2E --- INT
    INT --- UNIT
```

```mermaid
flowchart LR
    subgraph "Unit Tests"
        U1[Functions]
        U2[Components]
        U3[Hooks]
        U4[Utils]
    end

    subgraph "Integration Tests"
        I1[API Contracts]
        I2[Feature Flows]
        I3[State Management]
    end

    subgraph "E2E Tests"
        E1[P0: Critical Paths]
        E2[P1: Core Flows]
        E3[P2: Extended Coverage]
    end

    subgraph "Exploratory"
        X1[Edge Cases]
        X2[UX Review]
        X3[Device Testing]
    end
```

**Coverage Targets:**

```mermaid
pie title Coverage Distribution
    "Unit Tests (80%)" : 80
    "Integration (15%)" : 15
    "E2E (5%)" : 5
```

**Key Points:**
- Unit tests: 80% coverage minimum
- Critical modules (auth, payments): 90% coverage
- Developers own unit + integration
- QE owns E2E + exploratory

---

## 7. Feature Flag Lifecycle

From creation to cleanup.

```mermaid
stateDiagram-v2
    [*] --> Created: Developer creates flag

    Created --> Development: Flag OFF in prod
    Development --> Testing: Feature complete
    Testing --> Canary: QE approved
    Canary --> Rollout: Metrics OK
    Rollout --> FullRelease: 100% rollout
    FullRelease --> Cleanup: Flag removed
    Cleanup --> [*]

    Canary --> Rollback: Metrics bad
    Rollout --> Rollback: Issues found
    Rollback --> Development: Fix issues

    note right of Created
        Max lifetime: 90 days
        Default: 30 days
    end note

    note right of Cleanup
        Remove flag code
        Delete from config
    end note
```

```mermaid
flowchart LR
    subgraph "Flag Types"
        R[🚀 Release<br/>30-day default]
        B[🐛 Bugfix<br/>14-day default]
        O[⚙️ Ops<br/>No expiration]
        E[🧪 Experiment<br/>90-day max]
    end
```

**Key Points:**
- Every flag has an owner and expiration
- Release flags: 30 days default, 90 max
- Ops flags: Can be permanent
- Cleanup is mandatory (not optional)

---

## 8. Branch Strategy

Trunk-based development with short-lived branches.

```mermaid
gitGraph
    commit id: "main"
    commit id: "feat-1"
    branch feature/VIDEO-123-player
    commit id: "wip"
    commit id: "tests"
    checkout main
    merge feature/VIDEO-123-player id: "merge-1"
    commit id: "feat-2"
    branch release/9.5.0
    commit id: "bump version"
    checkout main
    commit id: "feat-3"
    branch feature/AUTH-456-refresh
    commit id: "fix"
    checkout main
    merge feature/AUTH-456-refresh id: "merge-2"
    checkout release/9.5.0
    commit id: "cherry-pick" type: HIGHLIGHT
    commit id: "submit"
```

```mermaid
flowchart TB
    subgraph "Main Branch (Always Releasable)"
        M1[commit] --> M2[commit] --> M3[commit] --> M4[commit] --> M5[commit]
    end

    subgraph "Feature Branches (< 48 hours)"
        M1 -.-> F1[feature/VIDEO-123]
        F1 -.-> M2
        M3 -.-> F2[feature/AUTH-456]
        F2 -.-> M5
    end

    subgraph "Release Branch (2-3 days)"
        M3 -.-> R1[release/9.5.0]
        R1 --> R2[cherry-pick]
        R2 --> R3[submit]
        R3 -.-> |delete| X[🗑️]
    end

    style M1 fill:#51cf66
    style M2 fill:#51cf66
    style M3 fill:#51cf66
    style M4 fill:#51cf66
    style M5 fill:#51cf66
```

**Branch Naming:**

```mermaid
flowchart LR
    subgraph "Branch Types"
        A[feature/TICKET-description]
        B[bugfix/TICKET-description]
        C[hotfix/TICKET-description]
        D[release/X.Y.Z]
    end
```

**Key Points:**
- Main is always releasable
- Feature branches: same-day or next-day merge
- Release branches: cut Monday, delete by Friday
- No long-lived branches

---

## 9. Module Dependencies

Feature-based architecture with clear boundaries.

```mermaid
flowchart TD
    subgraph "Features (Independent)"
        F1[📺 Video]
        F2[🔐 Auth]
        F3[💳 Payments]
        F4[📰 News]
        F5[⚙️ Settings]
    end

    subgraph "Shared (Cross-Feature)"
        S1[🧩 UI Components]
        S2[🔧 Utilities]
        S3[📡 API Client]
    end

    subgraph "Core (Foundation)"
        C1[🚩 Feature Flags]
        C2[📊 Analytics]
        C3[🔄 State Management]
        C4[🧭 Navigation]
    end

    F1 & F2 & F3 & F4 & F5 --> S1 & S2 & S3
    S1 & S2 & S3 --> C1 & C2 & C3 & C4

    F1 -.-x F2
    F2 -.-x F3

    style F1 fill:#74c0fc
    style F2 fill:#74c0fc
    style F3 fill:#74c0fc
    style F4 fill:#74c0fc
    style F5 fill:#74c0fc
```

**Dependency Rules:**

```mermaid
flowchart LR
    A[Features] -->|✅ Can import| B[Shared]
    B -->|✅ Can import| C[Core]
    C -->|❌ Cannot import| B
    B -->|❌ Cannot import| A
    A -->|❌ Cannot import| A2[Other Features]

    style A fill:#74c0fc
    style B fill:#ffd43b
    style C fill:#51cf66
```

**Key Points:**
- Features never import from other features
- Shared services live in core
- Dependencies flow down only
- Enforced by dependency-cruiser

---

## 10. QE Workflow

Continuous testing integrated with development.

```mermaid
flowchart TD
    A[PR Merged to Main] --> B[CI Runs Smoke Tests]

    B --> C{Smoke Pass?}
    C -->|No| D[🚨 Alert Team]
    C -->|Yes| E[QE Notified]

    D --> F[Author Fixes]
    F --> A

    E --> G[Check PR Risk Assessment]

    G --> H{Risk Level?}
    H -->|Low| I[Smoke Suite Only ✓]
    H -->|Medium| J[+ Affected Journeys]
    H -->|High| K[+ Full E2E + Exploratory]

    I & J & K --> L{Issues Found?}
    L -->|Yes| M[File Bug]
    L -->|No| N[✅ Verified]

    M --> O{Severity?}
    O -->|S0/S1| P[Block Release]
    O -->|S2/S3| Q[Track for Release]

    N --> R[Update QE Dashboard]
```

**Release Week QE:**

```mermaid
flowchart LR
    subgraph "Release Week (< 8 hours total)"
        A[Monday: Smoke Suite] --> B[Tue: P0 Journeys]
        B --> C[Wed: Sign-off Decision]
        C --> D{Go/No-Go?}
        D -->|Go| E[Submit]
        D -->|No-Go| F[Block + Fix]
    end
```

**Key Points:**
- QE tests each merge, not batch RC
- Risk level determines test scope
- Release week is sign-off, not testing crunch
- Target: < 8 hours QE time in release week

---

## 11. Standup Flow

10-minute trunk-focused standup.

```mermaid
flowchart TD
    subgraph "1. Trunk Health (2 min)"
        A[Check CI Status] --> B{Green?}
        B -->|No| C[Someone claims fix]
        B -->|Yes| D[Check Blocked PRs]
        D --> E[Check PRs > 2 days]
    end

    subgraph "2. Release Captain (2 min, if active)"
        F[Current Stage] --> G[Blockers?]
        G --> H[Metrics Status]
    end

    subgraph "3. Walk the Board (5 min)"
        I[Done ✓] --> J[In Review]
        J --> K[In Progress]
        K --> L[Ready]
    end

    subgraph "4. Risks (1 min)"
        M[External Blockers?]
        N[Decisions Needed?]
    end

    A --> F
    E --> F
    H --> I
    L --> M & N
```

**Walk the Board Pattern:**

```mermaid
flowchart LR
    subgraph "Board (Right to Left)"
        D[✅ Done] --> R[👀 Review] --> P[🔨 Progress] --> T[📋 Ready]
    end

    D -.- D1[Quick acknowledgment]
    R -.- R1[Blocked? Aging?]
    P -.- P1[Help needed?]
    T -.- T1[Picking up today?]
```

**Key Points:**
- 10 minutes max
- Focus on work, not people
- Right-to-left (closest to done first)
- Only discuss blockers

---

## Quick Reference: All Diagrams

| # | Diagram | Shows |
|---|---------|-------|
| 1 | PR Lifecycle | Code → CI → Review → Merge → Deploy |
| 2 | Release Train | Biweekly schedule with milestones |
| 3 | Hotfix Decision | JS vs Native routing |
| 4 | OTA Rollout | 5% → 25% → 50% → 100% with gates |
| 5 | Risk Assessment | Files × Modules × Critical = Risk |
| 6 | Test Pyramid | Unit → Integration → E2E ownership |
| 7 | Flag Lifecycle | Created → Rollout → Cleanup |
| 8 | Branch Strategy | Trunk-based with short-lived branches |
| 9 | Module Dependencies | Features → Shared → Core |
| 10 | QE Workflow | Continuous testing per merge |
| 11 | Standup Flow | 10-min trunk-focused meeting |

---

## Rendering These Diagrams

**GitHub:** Renders automatically in markdown preview

**VS Code:** Install "Markdown Preview Mermaid Support" extension

**Confluence:** Use Mermaid macro or paste rendered images

**Presentations:** Use [Mermaid Live Editor](https://mermaid.live) to export as PNG/SVG

---

*Created: 2026-02-08*
*Mobile Team Operating Playbook v1*
