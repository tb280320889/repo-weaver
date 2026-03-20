---
phase: 04-spec-compilation-trial-+-validator-baseline
plan: 01
subsystem: testing
tags: [validator, ajv, yaml, graphlib, vitest, cli]

requires:
  - phase: 02-l0-l4-spec-contract
    provides: L0-L4 分层契约与 INDEX 模板字段约束
  - phase: 03-adapter-+-execution-prototype
    provides: npm --prefix 执行链路与 TS 测试模式
provides:
  - tooling/spec-validator Node CLI 基线
  - 统一 ValidationError 错误模型
  - schema/reference/dependency 三类校验与 validate:all 聚合入口
affects: [phase-04-02-gates, phase-04-03-ci-incremental, validators]

tech-stack:
  added: [ajv@8.18.0, yaml@2.8.2, @dagrejs/graphlib@4.0.1, fast-glob@3.3.3, vitest, tsx]
  patterns: [统一错误封装, 固定校验顺序, TDD red-green]

key-files:
  created:
    - tooling/spec-validator/package.json
    - tooling/spec-validator/tsconfig.json
    - tooling/spec-validator/src/validate-all.ts
    - tooling/spec-validator/src/io/load.ts
    - tooling/spec-validator/docs/ERROR-MODEL.md
    - tooling/spec-validator/docs/UPDATE-RULES.md
  modified:
    - tooling/spec-validator/src/errors/format.ts
    - tooling/spec-validator/src/validators/schema.ts
    - tooling/spec-validator/src/validators/reference.ts
    - tooling/spec-validator/src/validators/dependency.ts
    - tooling/spec-validator/tests/validators.core.test.ts
    - tooling/spec-validator/src/cli.ts
    - .gitignore

key-decisions:
  - "validate-all 固定按 schema -> reference -> dependency 顺序执行，避免前置失败导致后置静默缺失。"
  - "依赖环检测直接使用 graphlib findCycles/isAcyclic，并将 requirement_ids 显式映射到 SPEC-10/VAL-06。"

patterns-established:
  - "Pattern 1: 所有 validator 返回 ValidationError[]，CLI 统一渲染并设置退出码。"
  - "Pattern 2: YAML 读取统一经 loadYamlFile，解析/IO 错误映射为结构化错误。"

requirements-completed: [SPEC-10, VAL-01, VAL-02, VAL-06, ERR-01]

duration: 30 min
completed: 2026-03-20
---

# Phase 4 Plan 1: Validator 核心基线 Summary

**交付了可本地与 CI 复用的 spec-validator CLI，完成 schema/reference/dependency 三类校验并统一结构化错误输出。**

## Performance

- **Duration:** 30 min
- **Started:** 2026-03-20T18:07:00Z
- **Completed:** 2026-03-20T18:37:00Z
- **Tasks:** 3
- **Files modified:** 13

## Accomplishments
- 初始化 `tooling/spec-validator` 子项目，落地 `validate:schema` / `validate:reference` / `validate:dependency` / `validate:all` / `test` 脚本。
- 以 TDD 落地统一错误模型与 schema 校验器，覆盖 layer-map 与 INDEX 必填字段异常。
- 实现 reference 与 dependency 校验：支持 canonical_docs 路径校验、instruction_refs 解析、depends_on 环检测并输出 cycle path。

## Task Commits

Each task was committed atomically:

1. **Task 1: 初始化 spec-validator 工具骨架与测试入口** - `41e6185` (feat)
2. **Task 2 (RED): 落地统一错误格式与 schema 校验器失败测试** - `9df3a33` (test)
3. **Task 2 (GREEN): 实现统一错误格式与 schema 校验器** - `1b80987` (feat)
4. **Task 3 (RED): reference/dependency 失败测试** - `7409196` (test)
5. **Task 3 (GREEN): reference/dependency 校验与 validate-all 接入** - `9233a41` (feat)

## Files Created/Modified
- `tooling/spec-validator/package.json` - 新建 validator 子项目及脚本/依赖定义
- `tooling/spec-validator/src/validate-all.ts` - 三类校验聚合入口（固定顺序）
- `tooling/spec-validator/src/errors/format.ts` - ValidationError 类型与渲染
- `tooling/spec-validator/src/io/load.ts` - YAML 读取与解析错误映射
- `tooling/spec-validator/src/validators/schema.ts` - layer-map / INDEX Ajv strict 校验
- `tooling/spec-validator/src/validators/reference.ts` - canonical_docs 与 instruction_refs 校验
- `tooling/spec-validator/src/validators/dependency.ts` - depends_on 构图与环检测
- `tooling/spec-validator/tests/validators.core.test.ts` - 核心行为测试（schema/reference/dependency）
- `tooling/spec-validator/docs/ERROR-MODEL.md` - 错误模型文档
- `tooling/spec-validator/docs/UPDATE-RULES.md` - Wave 2 增量规则占位

## Decisions Made
- 采用 `ValidationError[]` 作为 validator 返回标准，保证本地与 CI 输出同源。
- `validate:all` 不做 fail-fast，而是执行全部校验后统一输出，避免漏报后续问题。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] 修复 graphlib ESM 导出兼容问题**
- **Found during:** Task 3 (GREEN)
- **Issue:** `@dagrejs/graphlib` 在当前 Node ESM 执行环境下直接命名导入报错，导致 dependency 校验不可运行。
- **Fix:** 改为 `createRequire` 方式加载 graphlib，确保 `Graph` 与 `alg` 稳定可用。
- **Files modified:** `tooling/spec-validator/src/validators/dependency.ts`
- **Verification:** `npm --prefix tooling/spec-validator run validate:all` 通过
- **Committed in:** `9233a41`

**2. [Rule 1 - Bug] 修复 CLI 根目录解析导致的路径基准错误**
- **Found during:** Task 3 (GREEN)
- **Issue:** `validate:all` 通过 `npm --prefix` 调用时 `process.cwd()` 落在子目录，导致 `_myagents` 路径解析失败。
- **Fix:** CLI 使用 `process.env.INIT_CWD ?? process.cwd()` 作为 rootDir。
- **Files modified:** `tooling/spec-validator/src/cli.ts`
- **Verification:** 在仓库根目录执行 `npm --prefix tooling/spec-validator run validate:all` 成功
- **Committed in:** `9233a41`

**3. [Rule 3 - Blocking] 清理生成物跟踪风险**
- **Found during:** Task 3 收尾
- **Issue:** 新增子项目后 `tooling/spec-validator/node_modules/` 变为未跟踪生成目录，影响工作区卫生。
- **Fix:** 更新 `.gitignore` 忽略 `tooling/spec-validator/node_modules/` 与 `dist/`。
- **Files modified:** `.gitignore`
- **Verification:** `git status --short` 不再把 node_modules 作为待提交产物
- **Committed in:** `9233a41`

---

**Total deviations:** 3 auto-fixed (2 bug, 1 blocking)
**Impact on plan:** 均为执行阻断/稳定性修复，无额外 scope 扩张。

## Issues Encountered
None

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- validator 基线已可复用，Phase 04-02 可在此基础上实现 preflight gate、execution_ready 拦截与 L0 读取约束。
- 当前未引入 traceability validator（VAL-03），按 roadmap 继续在后续计划补齐。

---
*Phase: 04-spec-compilation-trial-+-validator-baseline*
*Completed: 2026-03-20*

## Self-Check: PASSED

- FOUND: `.planning/phases/04-spec-compilation-trial-+-validator-baseline/04-01-SUMMARY.md`
- FOUND commits: `41e6185`, `9df3a33`, `1b80987`, `7409196`, `9233a41`
