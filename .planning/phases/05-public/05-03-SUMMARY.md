---
phase: 05-public/private-+-boundary-hardening
plan: "03"
subsystem: testing
tags: [cli, spec-validator, boundary, public-safety, ownership, integration]

# Dependency graph
requires:
  - phase: 05-01
    provides: public/ directory, visibility fields on all _myagents/ docs
  - phase: 05-02
    provides: public-safety, ownership, boundary validators (ValidatorFn + ValidationError[])
provides:
  - CLI subcommands for validate:public-safety, validate:ownership, validate:boundary
  - 7-step validate-all pipeline (schema -> reference -> dependency -> traceability -> public-safety -> ownership -> boundary)
  - npm scripts for independent validator execution
  - CI workflow automatically covers new validators via validate:all
affects: [ci, spec-validator-cli, all-future-validators]

# Tech tracking
tech-stack:
  added: []
  patterns: "Optional validator pattern in validate-all (extend fn signature + optional chain + add CLI branch)"

key-files:
  created: []
  modified:
    - tooling/spec-validator/src/cli.ts
    - tooling/spec-validator/src/validate-all.ts
    - tooling/spec-validator/package.json

key-decisions:
  - "validate-all: 3 new validators are optional params (backward compatible)"
  - "CI workflow: no new steps needed — validate:all already executes all 7 validators"
  - "Fixed execution order extended per LOCKED DECISION #20: schema -> reference -> dependency -> traceability -> public-safety -> ownership -> boundary"

patterns-established:
  - "CLI subcommand pattern: import validator -> extend Mode union -> add parseMode condition -> add handler branch -> pass to runAllValidators"

requirements-completed:
  - SPLIT-03
  - VAL-04
  - VAL-05
  - BOUND-02
  - BOUND-03

# Metrics
duration: 3min
completed: 2026-03-20
---

# Phase 5 Plan 3: CLI Integration for New Validators Summary

**3 new CLI subcommands (public-safety/ownership/boundary) integrated into validate-all 7-step pipeline with npm scripts**

## Performance

- **Duration:** 3 min
- **Started:** 2026-03-20T12:40:25Z
- **Completed:** 2026-03-20T12:45:27Z
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments
- Extended CLI with public-safety, ownership, boundary subcommands (Mode union + parseMode + handler branches)
- Extended validate-all pipeline from 4 to 7 steps with optional validator pattern
- Added 3 new npm scripts; CI workflow automatically covers new validators

## Task Commits

1. **Task 1: Extend CLI subcommands** - `6613d25` (feat)
2. **Task 2: Extend validate-all pipeline to 7 steps** - `f4770b1` (feat)
3. **Task 3: Update npm scripts** - `c714e89` (feat)

**Plan metadata:** pending (docs: complete plan)

## Files Created/Modified
- `tooling/spec-validator/src/cli.ts` — 3 imports, Mode union +3, parseMode +3, handler branches +3, runAllValidators +3 params
- `tooling/spec-validator/src/validate-all.ts` — validators type +3 optional fields, fixed order +3 steps
- `tooling/spec-validator/package.json` — 3 new npm scripts

## Decisions Made
- New validators are optional params in runAllValidators (backward compatible)
- CI workflow needs no changes — validate:all step already covers all 7 validators automatically
- Fixed execution order follows LOCKED DECISION #20

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Phase 5 complete: all 3 plans (05-01, 05-02, 05-03) done
- public-safety/ownership/boundary fully integrated into CLI and validate-all pipeline
- Ready for Phase 6

---
*Phase: 05-public/private-+-boundary-hardening*
*Completed: 2026-03-20*

## Self-Check: PASSED

- [x] SUMMARY.md exists at `.planning/phases/05-public/05-03-SUMMARY.md`
- [x] Commit 6613d25: Task 1 CLI subcommands
- [x] Commit f4770b1: Task 2 validate-all pipeline
- [x] Commit c714e89: Task 3 npm scripts
- [x] Commit 1e819de: Metadata commit (SUMMARY + STATE + ROADMAP)
- [x] 49/49 tests pass
- [x] STATE.md updated (Phase 5 complete)
- [x] ROADMAP.md updated (Phase 5 plan count 3/3)
