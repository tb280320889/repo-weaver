---
phase: 05-public/private-+-boundary-hardening
plan: "02"
subsystem: testing
tags: [validators, tdd, public-safety, ownership, boundary, fast-glob, yaml]

# Dependency graph
requires:
  - phase: 05-01
    provides: _myagents/public/ directory, visibility fields on all docs, agents.yaml boundary audit
provides:
  - public-safety validator scanning _myagents/public/ for private path references
  - ownership validator checking systems.yaml owner completeness
  - boundary validator enforcing agent role read/write/forbidden rules
  - 17 new test cases (6 + 5 + 6) across 3 test files
affects: spec-validator CLI, CI validate:all pipeline, future boundary enforcement

# Tech tracking
tech-stack:
  added: []
  patterns: [TDD RED-GREEN, fast-glob file scanning, loadYamlFile for YAML parsing, glob path matching with */** wildcards]

key-files:
  created:
    - tooling/spec-validator/src/validators/public-safety.ts
    - tooling/spec-validator/src/validators/ownership.ts
    - tooling/spec-validator/src/validators/boundary.ts
    - tooling/spec-validator/tests/public-safety.test.ts
    - tooling/spec-validator/tests/ownership.test.ts
    - tooling/spec-validator/tests/boundary.test.ts
  modified: []

key-decisions:
  - "matchPath 中 * 匹配一个或多个路径段，** 匹配零个或多个路径段，确保 /_myagents/specs/* 可拦截嵌套写入"
  - "boundary 验证器跳过结构不完整的角色（缺少 reads/writes/forbidden）的后续检查，避免空指针"
  - "ownership 验证器在 systems.yaml 不存在时返回空数组，保持与 reference/dependency 验证器一致的容错策略"

patterns-established:
  - "TDD validators: 先写临时目录测试 → 确认 RED → 实现最小代码 → 确认 GREEN → 合并提交"
  - "Validator 遵循 ValidatorFn 签名：(context: ValidationContext) => Promise<ValidationError[]>"
  - "每个 ValidationError 必须包含 requirement_ids，以便 traceability 回溯"

requirements-completed: [SPLIT-03, VAL-04, VAL-05, BOUND-02, BOUND-03]

# Metrics
duration: 8min
completed: 2026-03-20
---

# Phase 5 Plan 02: TDD Public-Safety / Ownership / Boundary Validators Summary

**三个自动化验证器（public-safety、ownership、boundary）通过 TDD RED-GREEN 交付，17 个新测试全部通过，新增 49/49 total tests**

## Performance

- **Duration:** 8 min
- **Started:** ~20:25 UTC
- **Completed:** ~20:33 UTC
- **Tasks:** 3
- **Files modified:** 6

## Accomplishments
- public-safety 验证器：fast-glob 扫描 `_myagents/public/**/*.{md,yaml,yml}`，正则检测 `_myagents/registry|prompts|specs/` 引用
- ownership 验证器：loadYamlFile 加载 `systems.yaml`，检测 owner 为空/TBD/缺失
- boundary 验证器：加载 `agents.yaml` 角色规则，glob 匹配检查 writes 与 forbidden 重叠，验证 spec-compiler/implementer 必填 forbidden 条目
- matchPath 辅助函数支持 `*`（一个或多个路径段）和 `**`（零个或多个路径段）glob 匹配

## Task Commits

Each task was committed atomically:

1. **Task 1: public-safety validator** - `0c18814` (feat)
2. **Task 2: ownership validator** - `bb96389` (feat)
3. **Task 3: boundary validator** - `a39956e` (feat)

**Plan metadata:** pending (docs: complete plan)

## Files Created/Modified
- `tooling/spec-validator/src/validators/public-safety.ts` - Public-safety 校验器：扫描 public/ 中的 private 路径引用
- `tooling/spec-validator/src/validators/ownership.ts` - Ownership 校验器：检查 systems/modules 的 owner 非空
- `tooling/spec-validator/src/validators/boundary.ts` - Boundary 校验器：检查 agent 角色 reads/writes/forbidden 合规性
- `tooling/spec-validator/tests/public-safety.test.ts` - Public-safety 校验器测试（6 用例）
- `tooling/spec-validator/tests/ownership.test.ts` - Ownership 校验器测试（5 用例）
- `tooling/spec-validator/tests/boundary.test.ts` - Boundary 校验器测试（6 用例）

## Decisions Made
- matchPath 中 `*` 匹配一个或多个路径段（非标准 glob 的单段），确保 `/_myagents/specs/*` 可拦截嵌套写入路径
- boundary 验证器跳过结构不完整角色的后续检查，避免空指针异常
- ownership 验证器在 systems.yaml 不存在时返回空数组（容错策略与 reference/dependency 一致）

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None

## Next Phase Readiness
- 三个验证器已就绪，可集成到 `validate:all` 管线或 CLI 子命令
- Ready for 05-03（下一步计划）

---
*Phase: 05-public/private-+-boundary-hardening*
*Completed: 2026-03-20*

## Self-Check: PASSED
- All 7 key files verified on disk
- All 4 commits verified in git log (0c18814, bb96389, a39956e, 00818f6)
- Full test suite: 49/49 tests pass
