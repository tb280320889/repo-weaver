# Phase 6 Research: Upgrade/Incremental Policy

**Researched:** 2026-03-20

## RESEARCH COMPLETE

## Domain Analysis

Phase 6 has 1 requirement: **UPD-04** — 人工修改的文件标记为 human-modified，不自动覆盖。

### What's Needed

1. **human-modified marker**: A metadata convention to flag files that have been manually edited after generation
2. **Regeneration guard**: Before auto-overwriting a generated file, check if it's human-modified
3. **CLI integration**: Add `validate:human-modified` or extend existing validators
4. **Documentation**: Clear rules for when to mark, when to clear

### Technical Approach

- Add `human_modified: true` to frontmatter of manually edited files
- Extend the incremental validator (Phase 4) to skip human-modified files during auto-regeneration
- Add a CLI command to mark/unmark files as human-modified
- Document the policy in the validator docs

### Context

- Phase 4 already built incremental update rules (UPD-01/02/03)
- Phase 4's incremental validator detects which files need regeneration based on source changes
- This phase adds the "human-modified" filter to that pipeline
