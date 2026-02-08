# QE Quick Reference

## On Merge Checklist

- [ ] Smoke passed in CI?
- [ ] Blast radius reviewed (Low/Medium/High)?
- [ ] Scoped testing completed per risk level?
- [ ] Findings documented in test log?

## Release Week Checklist

| Day | Checklist |
|-----|-----------|
| **Mon (T-2)** | [ ] Branch cut [ ] Smoke passes [ ] Spot-check critical paths |
| **Tue (T-1)** | [ ] Cherry-picks tested [ ] Final bug count [ ] Sign-off decision |
| **Wed (T)** | [ ] Monitor staged rollout metrics |

## Severity Quick Reference

| Level | Impact | Example |
|-------|--------|---------|
| **S0** | Can't use app / data at risk | Crash on launch |
| **S1** | Core experience broken | Video won't play |
| **S2** | Annoying but usable | Subtitles offset |
| **S3** | Barely notice | Color slightly off |

## Risk Level Quick Reference

| Risk | QE Time | Action |
|------|---------|--------|
| **Low** | 15 min | Verify smoke only |
| **Medium** | 1-2 hrs | Affected journey E2E + exploratory |
| **High** | 5-8 hrs | Full E2E + extended exploratory |

## Escalation Path

| Issue | Escalate To |
|-------|-------------|
| Smoke failure | Author + tech lead (2 hrs) |
| S0/S1 bug | Captain (immediate) |
| Severity dispute | Tech lead (2 hrs) |
| QE veto challenged | Tech lead + product (4 hrs) |

## Release Thresholds

```
S0: Zero (blocks release)
S1: Zero (blocks release)
S2: Max 3 (document as known issues)
Crash-free: >= 99.95%
```