# Phase 5 Research: Public/Private + Boundary Hardening

**Researched:** 2026-03-20

## RESEARCH COMPLETE

## Domain Analysis

Phase 5 implements two related concerns:
1. **Public/Private Split** (SPLIT-01/02/03): visibility metadata + public-safe validator
2. **Boundary Hardening** (BOUND-01/02/03, VAL-04/05): ownership + agent read/write enforcement

### Public/Private Split

**SPLIT-01**: `_myagents/public/` directory — currently doesn't exist, needs creation.
- Houses projected docs safe for external consumption
- Should contain: public roadmap, system READMEs (when published)

**SPLIT-02**: `visibility` field in frontmatter — public or private.
- Add to all existing `_myagents/` documents
- Default: `private` for control-plane docs, `public` for projected docs

**SPLIT-03**: Public-safety validator — scans `public/` for private file references.
- Extend existing `tooling/spec-validator/` with new validator command
- Check: no paths in public/ reference `_myagents/prompts/`, `_myagents/registry/`, etc.

### Boundary Hardening

**BOUND-01**: agents.yaml already defines reads/writes/forbidden (Phase 1).
- Need runtime check script that validates operations against rules

**BOUND-02**: Runtime boundary checker script.
- `tooling/spec-validator/src/boundary.ts` — checks agent actions against agents.yaml rules
- Validates: file path in reads/writes/forbidden for given agent role

**BOUND-03**: Cross-role write prevention.
- spec-compiler forbidden from systems/* ✓ (already in agents.yaml)
- implementer forbidden from _myagents/specs/* ✓ (already in agents.yaml)
- Need validator that confirms these rules are enforced

**VAL-04/05**: Extend existing validator suite.
- `validate:public-safety` — check public/ references
- `validate:ownership` — check all systems/modules have owners in systems.yaml

### Technical Approach

- Extend `tooling/spec-validator/` with 3 new validators
- Add `visibility` field to all existing frontmatter
- Create `_myagents/public/` with initial structure
- Reuse existing error model and CLI patterns from Phase 4
