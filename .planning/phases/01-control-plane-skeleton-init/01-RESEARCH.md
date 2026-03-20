# Phase 1 Research — Control Plane + Skeleton Init

**Phase:** 01  
**Date:** 2026-03-20  
**Status:** RESEARCH COMPLETE  
**Scope:** 仅覆盖 Phase 1（CTRL-01..CTRL-05），不提前实现 Phase 4/5/6 的运行时校验与增量规则。

## 1) 目标澄清（用于规划）

Phase 1 的本质是先把“仓库控制面”立住，让新进入仓库的人/agent 有单入口、固定读序、明确边界、最小启动清单、统一裁决原则。

必须达成的结果：
- `AGENTS.md` 成为轻量入口（不是长文档仓库）
- `_myagents/registry/repo-index.yaml` 成为控制面索引真相源
- `_myagents/registry/agents.yaml` 成为角色边界真相源（5 角色 + reads/writes/forbidden）
- `_myagents/profiles/bootstrap.yaml` 定义 bootstrap 必需文件清单
- `_myagents/product/principles.md` 定义 6 条原则及冲突裁决顺序

## 2) 关键约束（来自用户决策，必须遵守）

1. AGENTS.md 必须“轻量入口”，只放：读取顺序指针、修改规则摘要、禁止项清单。
2. 读取顺序必须显式给出 L0→L4，不能跳过。
3. 角色模型固定为 5 个核心角色：`spec-compiler`、`planner`、`implementer`、`qa-planner`、`doc-writer`。
4. 每个角色必须有三列表：`reads` / `writes` / `forbidden`。
5. bootstrap 只覆盖最小集合：`AGENTS.md`、`repo-index.yaml`、`agents.yaml`、`principles.md`、`bootstrap.yaml`。
6. 原则文档必须结构化：Name / Why / What / Anti-pattern，且明确优先级。

## 3) 推荐文件结构（Phase 1 最小闭环）

```text
AGENTS.md
_myagents/
  registry/
    repo-index.yaml
    agents.yaml
  profiles/
    bootstrap.yaml
  product/
    principles.md
```

> 说明：本阶段不强制引入 `systems.yaml/modules.yaml/docs-map.yaml` 的完整注册体系，避免超范围。

## 4) 字段级建议（供 planner 落任务时直接使用）

### 4.1 `AGENTS.md`（根入口）

至少应包含：
- 仓库定位（control plane canonical 在 `_myagents/`）
- 固定读取顺序（L0→L4）
- 修改规则摘要（先规格后实现、执行前置条件）
- 禁止项（不得跳过 L0、不得在 `execution_ready=false` 时改实现）
- 指向 registry 的路径（`repo-index.yaml`、`agents.yaml`）

### 4.2 `_myagents/registry/repo-index.yaml`

至少应包含：
- `version`
- `canonical_roots`（control/specs/systems/modules）
- `read_order`（L0..L4）
- `default_profile`（bootstrap）
- `public_surface`（公开可见根）
- `entrypoints`（agents / principles / bootstrap 路径）

### 4.3 `_myagents/registry/agents.yaml`

至少应包含：
- `version`
- `agents` 列表
- 每个 agent 的 `id`、`purpose`
- 每个 agent 的 `reads` / `writes` / `forbidden`（目录级路径）

### 4.4 `_myagents/profiles/bootstrap.yaml`

至少应包含：
- `profile_id: bootstrap`
- `required_files`（最小集合 5 项）
- `missing_file_policy`（报错 + 提示）
- `auto_create_missing: true`

### 4.5 `_myagents/product/principles.md`

至少应包含 6 条原则：
1. canonical first
2. control/execution 分离
3. native toolchain first
4. public-safe by design
5. schema before prose
6. prompt/document 分离

每条原则固定模板：
- Name
- Why
- What
- Anti-pattern

## 5) 风险与避坑

1. **AGENTS.md 过载**：把全量细节塞进入口文档会导致维护成本和歧义上升。应保持“薄入口 + 强指针”。
2. **角色边界过粗**：若只写“可读/可写”而无目录粒度，会在后续边界校验阶段（Phase 5）不可执行。
3. **bootstrap 清单漂移**：required_files 不写绝对仓库相对路径，后续 validator 很难做存在性检查。
4. **原则文档口号化**：没有 anti-pattern，执行时难以判定冲突。

## 6) 与后续阶段的接口（只定义接口，不提前实现）

- 为 Phase 2 提供：
  - `read_order`（L0-L4）
  - canonical roots
  - agent 边界基线
- 为 Phase 5 提供：
  - `reads/writes/forbidden` 目录级声明（供运行时校验脚本消费）

> 注意：不在本阶段实现运行时边界校验脚本（这是已延期项）。

## Validation Architecture

### 验证目标

Phase 1 以“控制面文档工件正确性”为主，验证策略采用**静态可机检**：
- 文件存在性
- 必要字段存在
- 固定枚举值存在（如五角色、六原则标题、L0-L4）
- 路径引用可解析

### 建议验证分层

1. **Artifact Gate（文件门）**：5 个核心文件必须存在。
2. **Schema-lite Gate（结构门）**：YAML 顶层字段与关键键存在。
3. **Policy Gate（策略门）**：AGENTS.md 禁止项、读序、规则摘要存在。
4. **Contract Gate（契约门）**：agents.yaml 内五角色+三列表齐全。

### 推荐自动化命令风格

- 使用 `node -e` 对文件内容进行正则断言，确保在 1 分钟内完成。
- 禁止 watch 模式。

### Nyquist 采样建议

- 每个任务提交后执行该任务对应的单条断言命令。
- 每个 plan 完成后执行“全量 Phase 1 控制面断言”。

## 结论（供 planner 直接使用）

可按 3 个 plan 拆分：
1. 入口与索引（`AGENTS.md` + `repo-index.yaml`）
2. 角色边界与原则（`agents.yaml` + `principles.md`）
3. bootstrap profile 与收口校验（`bootstrap.yaml` + 全量验证）

这样能在依赖可控前提下，保持每个 plan 2 个任务左右，符合上下文预算。

---

*Output: .planning/phases/01-control-plane-skeleton-init/01-RESEARCH.md*
