---
phase: 04-spec-compilation-trial-+-validator-baseline
plan: 03
subsystem: testing
tags: [incremental, ci, github-actions, validation, tdd]

requires:
  - phase: 04-spec-compilation-trial-+-validator-baseline
    provides: validator core (schema/reference/dependency) from 04-01

provides:
  - Deterministic incremental regeneration rules engine (REGEN_RULES + computeRegenerationTargets)
  - CLI `validate:incremental` command with --changed flag
  - GitHub Actions CI workflow running validate:all + validate:incremental
  - Unified error envelope for invalid incremental input (ERR-INCREMENTAL-INVALID-INPUT)

affects:
  - future spec compilation phases (incremental strategy is now codified)
  - CI pipeline (spec-validator job is live)

tech-stack:
  added: []
  patterns:
    - Deterministic rule tables (no heuristic guessing)
    - TDD RED-GREEN cycle with atomic commits
    - Unified error envelope across CLI modes
    - Space/comma-separated CLI flag parsing

key-files:
  created:
    - tooling/spec-validator/src/rules/incremental.ts
    - tooling/spec-validator/tests/incremental.test.ts
    - .github/workflows/spec-validator.yml
  modified:
    - tooling/spec-validator/src/cli.ts
    - tooling/spec-validator/package.json

key-decisions:
  - "增量规则采用显式映射表而非启发式猜测：PRD.md -> ACCEPTANCE.md, STATES.yaml -> TASKGRAPH.yaml"
  - "CLI --changed 支持空格和逗号两种分隔符，降低使用摩擦"
  - "CI 使用 working-directory 而非 --prefix，避免路径问题"
  - "04-02 的 preflight/gate/traceability 模块引用在 CLI 中保留但不影响本 plan 功能"

patterns-established:
  - "Regen rules pattern: 硬编码常量表 + 纯函数 + 确定性排序（去重+字典序）"
  - "CLI flag collection: getFlagValues() 统一收集空格/逗号分隔的多值参数"
  - "Incremental error handling: 使用现有 createValidationError + renderValidationError 统一错误格式"

requirements-completed:
  - UPD-01
  - UPD-02
  - UPD-03
  - VAL-07

duration: 13min
completed: 2026-03-20
---

# Phase 04 Plan 03: Incremental Rules + CI Workflow Summary

**确定性增量再生成规则引擎（REGEN_RULES + computeRegenerationTargets）、CLI `validate:incremental` 命令、GitHub Actions CI 工作流，实现 PRD/STATES 变更到 ACCEPTANCE/TASKGRAPH 再生成的显式映射。**

## Performance

- **Duration:** 13 min
- **Started:** 2026-03-20T11:17:20Z
- **Completed:** 2026-03-20T11:30:16Z
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments
- 确定性增量规则引擎：`REGEN_RULES` 常量表 + `computeRegenerationTargets` 纯函数，PRD→ACCEPTANCE、STATES→TASKGRAPH 显式映射
- CLI `validate:incremental` 子命令：支持 `--changed` 空格/逗号分隔输入，统一错误 envelope（ERR-INCREMENTAL-INVALID-INPUT）
- GitHub Actions CI 工作流：push/PR 触发，执行 validate:all + validate:incremental + tests，命令与本地完全一致
- TDD 全流程：RED (7 tests fail) → GREEN (7 tests pass) → CLI 集成 (13 tests pass)

## Task Commits

Each task was committed atomically:

1. **Task 1: 实现 deterministic 增量规则引擎** — `1a2e00b` (test/RED) + `d01b29f` (feat/GREEN)
2. **Task 2: 将增量规则接入 CLI 与统一错误模型** — `09b656a` (feat)
3. **Task 3: 新增 CI 校验工作流并复用本地命令** — `81df1f2` (chore)

## Files Created/Modified
- `tooling/spec-validator/src/rules/incremental.ts` — REGEN_RULES 常量表 + computeRegenerationTargets 纯函数
- `tooling/spec-validator/tests/incremental.test.ts` — 13 tests: 规则映射、计算逻辑、错误格式、CLI 集成
- `tooling/spec-validator/src/cli.ts` — 新增 `incremental` 子命令 + `getFlagValues` 统一参数收集
- `tooling/spec-validator/package.json` — 新增 `validate:incremental` 脚本
- `.github/workflows/spec-validator.yml` — CI 工作流：push/PR 触发 validate:all + incremental + tests

## Decisions Made
- 增量规则采用显式映射表而非启发式猜测：可预测、可审计、可测试
- CLI --changed 支持空格和逗号两种分隔符（`--changed PRD.md STATES.yaml` 或 `--changed PRD.md,STATES.yaml`）
- CI 使用 `working-directory` 而非 `--prefix`，避免路径嵌套问题
- 04-02 的 preflight/gate/traceability 模块在 CLI 中保留但不影响本 plan 功能

## Deviations from Plan

None — plan executed exactly as written.

## Issues Encountered

- `gates-and-traceability.test.ts` 是未跟踪文件（来自 04-02），引用了尚未实现的模块。不在本 plan 范围内，未影响增量测试和 validators.core.test.ts（15/15 通过）。

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- 增量规则引擎就绪，可作为后续 spec compilation 的再生成依据
- CI 工作流就绪，本地与 CI 观测一致
- Ready for 04-04 或 Phase 5

---
*Phase: 04-spec-compilation-trial-+-validator-baseline*
*Completed: 2026-03-20*

## Self-Check: PASSED

- ✅ All 4 key files exist on disk
- ✅ All 4 commits exist in git history (1a2e00b, d01b29f, 09b656a, 81df1f2)
- ✅ `validate:all` returns exit code 0
- ✅ `validate:incremental --changed PRD.md` outputs structured JSON with ACCEPTANCE.md
- ✅ `.github/workflows/spec-validator.yml` contains pull_request, push, validate:all, validate:incremental
- ✅ 13 incremental tests pass (unit + CLI integration)
