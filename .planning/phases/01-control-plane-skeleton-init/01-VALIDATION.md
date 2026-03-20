---
phase: 01
slug: control-plane-skeleton-init
status: draft
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-20
---

# Phase 01 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | other（Node CLI assertions） |
| **Config file** | none — 使用内联 `node -e` 断言 |
| **Quick run command** | `node -e "const fs=require('fs');['AGENTS.md','_myagents/registry/repo-index.yaml','_myagents/registry/agents.yaml','_myagents/profiles/bootstrap.yaml','_myagents/product/principles.md'].forEach(p=>{if(!fs.existsSync(p)){throw new Error('missing '+p)}});console.log('ok')"` |
| **Full suite command** | `node -e "const fs=require('fs');const a=fs.readFileSync('AGENTS.md','utf8');if(!/L0\s*->\s*L1\s*->\s*L2\s*->\s*L3\s*->\s*L4|L0→L1→L2→L3→L4/.test(a)) throw new Error('AGENTS missing read order');if(!/execution_ready\s*=\s*false|execution_ready=false/.test(a)) throw new Error('AGENTS missing execution_ready gate');const r=fs.readFileSync('_myagents/registry/repo-index.yaml','utf8');['canonical_roots','read_order','default_profile','public_surface'].forEach(k=>{if(!r.includes(k+':')) throw new Error('repo-index missing '+k)});const g=fs.readFileSync('_myagents/registry/agents.yaml','utf8');['spec-compiler','planner','implementer','qa-planner','doc-writer'].forEach(id=>{if(!g.includes(id)) throw new Error('agents missing '+id)});['reads:','writes:','forbidden:'].forEach(k=>{if(!g.includes(k)) throw new Error('agents missing '+k)});const b=fs.readFileSync('_myagents/profiles/bootstrap.yaml','utf8');if(!/profile_id:\s*bootstrap/.test(b)) throw new Error('bootstrap profile_id missing');['AGENTS.md','_myagents/registry/repo-index.yaml','_myagents/registry/agents.yaml','_myagents/product/principles.md','_myagents/profiles/bootstrap.yaml'].forEach(p=>{if(!b.includes(p)) throw new Error('bootstrap required_files missing '+p)});const p=fs.readFileSync('_myagents/product/principles.md','utf8');['canonical first','control/execution','native toolchain first','public-safe by design','schema before prose','prompt/document'].forEach(x=>{if(!p.toLowerCase().includes(x)) throw new Error('principles missing '+x)});console.log('phase01 validation pass')"` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `quick run command`
- **After every plan wave:** Run `full suite command`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 01-01-01 | 01 | 1 | CTRL-01, CTRL-02 | contract | `node -e "/* quick run command */"` | ✅ | ⬜ pending |
| 01-02-01 | 02 | 1 | CTRL-03, CTRL-05 | contract | `node -e "/* full suite command agents/principles 子集 */"` | ✅ | ⬜ pending |
| 01-03-01 | 03 | 2 | CTRL-04 | contract | `node -e "/* full suite command bootstrap 子集 */"` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

All phase behaviors have automated verification.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 10s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
