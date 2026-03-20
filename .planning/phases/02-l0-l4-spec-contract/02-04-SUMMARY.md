---
phase: 02-l0-l4-spec-contract
plan: 04
subsystem: infra
tags: [layering, control-plane, agents, contract]
requires:
  - phase: 02-l0-l4-spec-contract
    provides: layer-map.yaml 与 spec 模板基础
provides:
  - AGENTS.md 分层读取契约章节（L0-L4）
  - repo-index.yaml layering 元信息与 read_order 声明
affects: [agent-loading, control-plane-governance, validation-baseline]
tech-stack:
  added: []
  patterns: [L0-L4 分层消费, layer-map 引用式读取]
key-files:
  created: []
  modified:
    - AGENTS.md
    - _myagents/registry/repo-index.yaml
key-decisions:
  - "在 repo-index.yaml 新增 layering 顶层块，明确 map/read_order/token_optimization 三元信息。"
  - "在 AGENTS.md 固化‘固定读取顺序 + 分层读取契约’双视图，避免语义冲突并保留互补关系。"
patterns-established:
  - "Pattern 1: L0 仅给出摘要入口，具体文档通过 layer-map 与 INDEX 按需展开"
  - "Pattern 2: 分层契约配套一致性命令（layer frontmatter 扫描）"
requirements-completed: [LAYER-03, LAYER-04]
duration: 9 min
completed: 2026-03-20
---

# Phase 2 Plan 04: 分层读取集成 Summary

**在控制面入口与索引中统一落地 L0→L4 分层读取契约，使 agent 可按 layer-map 低成本消费上下文并具备一致性校验基线。**

## Performance

- **Duration:** 9 min
- **Started:** 2026-03-20T07:16:48Z
- **Completed:** 2026-03-20T07:26:35Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- 在 `_myagents/registry/repo-index.yaml` 增加 `layering` 顶层配置，显式绑定 `/_myagents/layer-map.yaml`。
- 在 `AGENTS.md` 增加“分层读取契约”章节，定义 L0-L4 分层消费表与读取时机。
- 固化 `frontmatter layer` 一致性校验命令，为后续 validator baseline 提供可执行检查入口。

## Task Commits

Each task was committed atomically:

1. **Task 1: 更新 repo-index layering 配置** - `b33fd42` (docs)
2. **Task 2: 更新 AGENTS 分层读取契约** - `decc482` (docs)

## Files Created/Modified
- `_myagents/registry/repo-index.yaml` - 增加 `layering.map/read_order/token_optimization` 三项配置
- `AGENTS.md` - 新增分层读取契约章节、L0-L4 契约表与一致性校验命令

## Decisions Made
- 维持“固定读取顺序”原表不变，并新增“分层读取契约”作为补充视图，确保兼容已有入口语义。
- 将 `layer-map` 引用同时放入 repo-index 与 AGENTS，形成入口与规则文档的双向对齐。

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Phase 2 的分层契约与模板链路已闭环，后续可进入 Phase 3 执行面原型与 adapter 落地。
- 无阻塞项。

---
*Phase: 02-l0-l4-spec-contract*
*Completed: 2026-03-20*
