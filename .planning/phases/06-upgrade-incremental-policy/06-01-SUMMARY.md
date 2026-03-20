---
phase: 06-upgrade-incremental-policy
plan: 01
subsystem: testing
tags: [incremental, human-modified, cli, vitest]

requires:
  - phase: 04
    provides: computeRegenerationTargets + CLI incremental mode (UPD-01/02/03)
provides:
  - human-modified file filtering in regeneration engine
  - --human-modified CLI flag for incremental mode
  - 6 new test cases for filtering logic + backward compatibility
affects: upgrade workflows, CI incremental checks

tech-stack:
  added: []
  patterns: [optional parameter extension, backward-compatible API]

key-files:
  created: []
  modified:
    - tooling/spec-validator/src/rules/incremental.ts
    - tooling/spec-validator/src/cli.ts
    - tooling/spec-validator/tests/incremental.test.ts

key-decisions:
  - "require_confirm 继承 RegenReason[] 类型，复用 source→target 结构"
  - "humanModified 可选参数，undefined 时行为完全不变（向后兼容）"
  - "CLI 通过 getFlagValues 读取 --human-modified，与 --changed 共用解析逻辑"

patterns-established:
  - "Optional filter parameter pattern: 传入集合 → 过滤主输出到副输出"

requirements-completed:
  - UPD-04

duration: 6min
completed: 2026-03-20
---

# Phase 6 Plan 1: Human-Modified File Protection Summary

**扩展增量再生成引擎，支持 human-modified 文件自动过滤到 require_confirm 列表**

## Performance

- **Duration:** 6 min
- **Started:** 2026-03-20T13:01:10Z
- **Completed:** 2026-03-20T13:07:17Z
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments
- Extended `RegenResult` with `require_confirm` field and `computeRegenerationTargets` with optional `humanModified` parameter
- Added `--human-modified` CLI flag to incremental mode, passing through to engine
- 6 new test cases covering basic filtering, mixed scenarios, all-human-modified, backward compatibility, empty list, and CLI integration — all 55 tests pass

## Task Commits

Each task was committed atomically:

1. **Task 1: extend computeRegenerationTargets** - `46dbfc6` (feat)
2. **Task 2: add --human-modified CLI flag** - `70f09de` (feat)
3. **Task 3: add 6 human-modified filtering tests** - `aa4f21f` (test)

**Plan metadata:** pending (docs: complete plan)

## Files Created/Modified
- `tooling/spec-validator/src/rules/incremental.ts` - RegenResult + computeRegenerationTargets extended with require_confirm/humanModified
- `tooling/spec-validator/src/cli.ts` - --human-modified flag read and passed to engine
- `tooling/spec-validator/tests/incremental.test.ts` - 6 new test cases in human-modified filtering describe block

## Decisions Made
- require_confirm 复用 RegenReason[] 类型，无需新增接口
- humanModified 为可选参数（默认 undefined），确保 Phase 4 调用方无需任何修改
- CLI 与 --changed 共用 getFlagValues 解析，统一空格/逗号分隔逻辑

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- UPD-04 要求已满足：人工修改文件标记 human-modified 后，自动再生成不会静默覆盖
- Phase 6 是最后一个 phase，全部完成

---
*Phase: 06-upgrade-incremental-policy*
*Completed: 2026-03-20*
