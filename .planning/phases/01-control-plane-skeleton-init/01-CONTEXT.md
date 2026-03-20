# Phase 1: Control Plane + Skeleton Init - Context

**Gathered:** 2026-03-20
**Status:** Ready for planning

<domain>
## Phase Boundary

建立 agent 入口（AGENTS.md）、控制面真相源（repo-index.yaml, agents.yaml）与仓库初始化骨架（bootstrap.yaml, principles.md）。让新进入仓库的 agent 能按单一入口和明确规则理解并初始化蓝图骨架。

</domain>

<decisions>
## Implementation Decisions

### AGENTS.md 规则密度
- **轻量入口** — 只包含读取顺序指针、修改规则摘要、禁止项清单。详细内容在 _myagents/ 中
- **固定顺序列表** — 明确列出 L0→L4 的读取顺序，agent 不得跳过
- **显式禁止清单** — 列出明确禁止的行为：如"不得跳过 L0"、"不得在 execution_ready=false 时修改代码"
- **分层修改权限** — 按文件/目录定义可修改区域：_myagents/specs/* 可改，_myagents/registry/* 只读，systems/* 按角色

### 角色权限模型
- **5 个核心角色** — spec-compiler, planner, implementer, qa-planner, doc-writer，覆盖完整生命周期
- **显式三列表** — 每个角色明确定义 reads/writes/forbidden 三个列表
- **目录级粒度** — 权限控制到目录级别（如 _myagents/specs/*, systems/*, modules/*）
- **强制执行** — 运行时校验脚本检查，违规时阻止操作并报错

### bootstrap 清单完整性
- **最小集合** — AGENTS.md, repo-index.yaml, agents.yaml, principles.md, bootstrap.yaml — 只有控制面核心文件
- **存在性检查** — 启动时检查清单文件是否存在，缺失则报错并提示
- **自动创建** — 引导 agent 自动创建缺失文件，使用模板填充
- **最小可用模板** — 每个清单文件包含最小可用内容，可直接使用

### 原则文档结构
- **详细独立原则** — 每个原则独立段落，包含名称、描述、示例、反模式
- **结构化模板** — 每个原则包含：名称、Why（为什么重要）、What（具体规则）、Anti-pattern（反模式）
- **优先级排序** — 显式定义优先级顺序，冲突时按优先级裁决
- **6 个核心原则** — canonical first, control/execution 分离, native toolchain first, public-safe by design, schema before prose, prompt/document 分离

### Claude's Discretion
- 具体的 YAML schema 细节
- 文件模板的具体格式
- 错误消息的具体文案

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 设计母稿
- `docs/开发文档集.md` — 完整的设计规范，包含四平面架构、目录模型、_myagents/ 完整设计、spec compilation 流程

### 项目上下文
- `.planning/PROJECT.md` — 项目愿景、核心价值、约束条件、关键决策
- `.planning/REQUIREMENTS.md` — CTRL-01 到 CTRL-05 的具体需求定义

### 架构研究
- `.planning/research/ARCHITECTURE.md` — 四平面架构、组件边界、数据流、agent consumption algorithm
- `.planning/research/STACK.md` — 技术栈建议（YAML 验证、模板生成等）

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `AGENTS.md` — 已存在但仅 3 行，需要扩展为完整入口
- `.planning/` 目录结构 — 可参考其组织方式设计 _myagents/ 结构

### Established Patterns
- 设计母稿中定义的 _myagents/ 目录结构 — Phase 1 应遵循此结构
- 四平面架构 — 控制面优先，执行面解耦

### Integration Points
- `AGENTS.md` → `_myagents/registry/repo-index.yaml` — 读取顺序指针
- `_myagents/registry/agents.yaml` → `_myagents/specs/*`, `systems/*` — 权限边界
- `_myagents/profiles/bootstrap.yaml` — 清单验证入口

</code_context>

<specifics>
## Specific Ideas

- "agent 从 AGENTS.md 一次性拿到读取顺序、修改规则与禁止项"
- "人类维护者能在 repo-index.yaml 看到 canonical roots、默认 profile、public surface 与 read order"
- "维护者能在 agents.yaml 直接判定每个 agent 的 reads/writes/forbidden 边界"
- "仓库在 bootstrap 场景下可直接使用基础文件清单启动"
- "团队（人+agent）在 principles.md 有统一决策基准，遇到冲突时可据此裁决"

</specifics>

<deferred>
## Deferred Ideas

- agent 错误处理行为定义 — Phase 4（TODOS.md TODO #1）
- 运行时读写边界校验实现 — Phase 5（TODOS.md TODO #2）
- Spec 增量更新规则 — Phase 4/6（TODOS.md TODO #3）

</deferred>

---

*Phase: 01-control-plane-skeleton-init*
*Context gathered: 2026-03-20*
