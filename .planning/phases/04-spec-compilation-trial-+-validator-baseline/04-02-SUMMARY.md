---
phase: 04-spec-compilation-trial-+-validator-baseline
plan: 02
subsystem: testing
tags: [gates, traceability, preflight, execution-ready, cli, tdd, vitest]

requires:
  - phase: 04-spec-compilation-trial-+-validator-baseline
    provides: spec-validator core (schema/reference/dependency validators + unified error model)

provides:
  - Preflight flow with human-confirm gate for compile
  - execution_ready gate blocking implementation entry
  - L0 read-order compliance verification
  - Traceability chain validator (PRD→ACCEPTANCE, STATES→TASKGRAPH)
  - validate:all CLI command with traceability included
  - CLI subcommands: preflight, compile, gate, trace

affects:
  - spec-compiler workflow
  - CI pipeline integration
  - All future feature specs using INDEX.yaml

tech-stack:
  added: []
  patterns:
    - Preflight gate pattern (detect → block → confirm → proceed)
    - execution_ready boolean gate with L0 evidence check
    - Traceability chain validation with cross-reference verification
    - CLI subcommand architecture with flag-based bypass

key-files:
  created:
    - tooling/spec-validator/src/gates/preflight.ts
    - tooling/spec-validator/src/gates/execution-ready.ts
    - tooling/spec-validator/src/validators/traceability.ts
    - tooling/spec-validator/tests/gates-and-traceability.test.ts
  modified:
    - tooling/spec-validator/src/cli.ts
    - tooling/spec-validator/src/validate-all.ts
    - tooling/spec-validator/package.json

key-decisions:
  - "Preflight 只检查 prd/ux/states/acceptance 四个核心文档（非全部 canonical_docs），避免过度阻断"
  - "compile 命令用 --confirm=true 唯一开关跳过确认，禁止默认 auto-confirm"
  - "validate:all 固定顺序为 schema→reference→dependency→traceability，保持可预测性"
  - "Traceability 交叉引用检查区分 file-level 和 anchor-level（PRD↔ACCEPTANCE 双向引用）"
  - "ERR-READ-ORDER-L0 仅验证文件存在，不解析内容（最小化 L0 token 成本）"

patterns-established:
  - "Gate pattern: preflight 检测 + requires_human_confirm 标记 + CLI flag 绕过"
  - "validate:all 扩展模式: 新增 validator 只需在 runAllValidators validators 参数中追加"

requirements-completed:
  - SPEC-08
  - SPEC-09
  - VAL-03
  - VAL-07
  - ERR-02
  - ERR-03

# Metrics
duration: 9min
completed: 2026-03-20
---

# Phase 04 Plan 02: Gates + Traceability Validator Summary

**Preflight gate (detect→confirm→compile), execution_ready gate with L0 evidence check, and PRD↔TASKGRAPH traceability chain validator, all integrated into CLI with validate:all**

## Performance

- **Duration:** 9 min
- **Started:** 2026-03-20T11:19:20Z
- **Completed:** 2026-03-20T11:28:18Z
- **Tasks:** 3 (TDD: RED→GREEN for all)
- **Files modified:** 7 (4 created, 3 modified)

## Accomplishments
- Implemented `runPreflight` that scans INDEX.yaml canonical_docs for missing required docs (prd/ux/states/acceptance), returns `SPEC-COMPILE-MISSING-DOCS` with `requires_human_confirm=true`
- Implemented `assertExecutionReady` blocking when `execution_ready=false` (SPEC-EXECUTION-NOT-READY) and verifying L0 registry files exist (ERR-READ-ORDER-L0)
- Implemented `validateTraceability` verifying PRD→UX→STATES→ACCEPTANCE→TESTPLAN→TASKGRAPH chain with cross-reference checks
- CLI subcommands: `preflight`, `compile` (with `--confirm=true` bypass), `gate`, `trace`
- `validate:all` now includes traceability in the fixed validation order: schema→reference→dependency→traceability
- 11 new tests in `gates-and-traceability.test.ts`, full suite 32 tests passing

## Task Commits

Each task was committed atomically:

1. **Task 1: Preflight gate** - `fc92cea` (feat)
   - `tooling/spec-validator/src/gates/preflight.ts` — runPreflight implementation
   - `tooling/spec-validator/tests/gates-and-traceability.test.ts` — 11 tests

2. **Task 2: Execution-ready + traceability** - `630551c` (feat)
   - `tooling/spec-validator/src/gates/execution-ready.ts` — assertExecutionReady
   - `tooling/spec-validator/src/validators/traceability.ts` — validateTraceability

3. **Task 3: CLI integration** - `91893ea` (feat)
   - `tooling/spec-validator/src/cli.ts` — subcommands: preflight/compile/gate/trace/validate:all
   - `tooling/spec-validator/src/validate-all.ts` — traceability in validators chain
   - `tooling/spec-validator/package.json` — scripts: validate:trace, gate, preflight

**Plan metadata:** *pending* (docs: complete plan)

## Files Created/Modified
- `tooling/spec-validator/src/gates/preflight.ts` - Preflight flow: scan INDEX.yaml canonical_docs, detect missing docs, return SPEC-COMPILE-MISSING-DOCS
- `tooling/spec-validator/src/gates/execution-ready.ts` - execution_ready gate + L0 registry file existence check
- `tooling/spec-validator/src/validators/traceability.ts` - Traceability chain validator with cross-reference checks (PRD↔ACCEPTANCE, TASKGRAPH↔ACCEPTANCE)
- `tooling/spec-validator/tests/gates-and-traceability.test.ts` - 11 TDD tests covering preflight, gate, and traceability
- `tooling/spec-validator/src/cli.ts` - Added preflight/compile/gate/trace subcommands, integrate traceability into validate:all
- `tooling/spec-validator/src/validate-all.ts` - Optional validateTraceability in runAllValidators chain
- `tooling/spec-validator/package.json` - New scripts: validate:trace, gate, preflight

## Decisions Made
- Preflight only checks prd/ux/states/acceptance (4 core docs), not all canonical_docs entries, to avoid over-blocking
- `--confirm=true` is the sole bypass mechanism for compile — no auto-confirm defaults
- L0 read-order check only verifies file existence, not content parsing (minimal token cost)
- Traceability cross-references are split into file-level (existence) and anchor-level (PRD↔ACCEPTANCE references)

## Deviations from Plan

None — plan executed exactly as written (TDD RED→GREEN for all 3 tasks).

## Issues Encountered
- Stale vitest cache (`node_modules/.vite`) caused `changedFiles` redeclaration error on first full-suite run. Cleared cache and all 32 tests passed. (Dev environment issue, not code issue.)

## User Setup Required
None — no external service configuration required.

## Next Phase Readiness
- Validator baseline complete: schema + reference + dependency + traceability + gates
- `validate:all` CLI ready for CI integration
- `npm --prefix tooling/spec-validator run validate:all` passes with no errors
- Ready for 04-03 (final plan of Phase 4)

---
*Phase: 04-spec-compilation-trial-+-validator-baseline*
*Completed: 2026-03-20*
