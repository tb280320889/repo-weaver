# repo-weaver

## What This Is

repo-weaver 是一个**框架无关的 AI-First Monorepo Blueprint 标准**——不是又一个模板，而是一个仓库操作系统（Repo Operating Model）。它定义了一套可持续演进的、可被 AI agent 稳定消费的、语言/框架/文档引擎可替换的 monorepo blueprint 标准。

核心创新是 **Spec Compilation Model + Progressive Disclosure**：
1. **规格编译**：从模板级通用规格 + 用户业务输入 → 编译成项目专属规格（有 traceability 和 execution_ready 约束）
2. **分层加载（L0-L4）**：解决 agent token 消耗爆炸问题，按需逐层加载
3. **渐进式披露 + frontmatter**：文档不只是给人看，还要给 agent 当 contract 读

## Core Value

**让 agent 以零歧义方式理解、编译和实现仓库结构。** 在 AI 主开发时代，真正稀缺的不是代码生成器，而是让 agent 读取顺序固定、文档真相源固定、治理等级显式可切换的控制面标准。

## Requirements

### Validated

- [x] L0-L4 分层规范定义完成（frontmatter + layer-map.yaml 混合方案） — Validated in Phase 02
- [x] `AGENTS.md` 规范落地（分层读取顺序 + 修改规则） — Validated in Phase 02
- [x] INDEX.yaml → PRD/UX/STATES/ACCEPTANCE/TASKGRAPH 规范落地 — Validated in Phase 02
- [x] Rust API + TS Web 最小原型实现 — Validated in Phase 03
- [x] 基础 validators 实现（schema、reference、traceability、dependency） — Validated in Phase 04
- [x] Public/Private split 完整实现 — Validated in Phase 05
- [x] 运行时读写边界校验（agents.yaml 规则 + 校验脚本） — Validated in Phase 05
- [x] `_myagents/` 控制面全目录设计落地 — Validated in Phase 01-02
- [x] `bootstrap` profile 落地 — Validated in Phase 01
- [x] Spec Compilation 流程实现（检测 → 人类确认 → 编译） — Validated in Phase 04
- [x] 增量更新规则 + human-modified 保护 — Validated in Phase 06

### Active

(None — v1 milestone complete)

### Out of Scope

- oss-ship profile 实现 — bootstrap 阶段足够，开源时再做
- Prompt 版本管理 — 总是用最新，不追踪版本
- 完整 CI 集成 — MVP 只需生成后验证
- 多语言适配器完整实现 — 先做 Rust + TS，其他后续

## Context

- 来源文档：`docs/开发文档集.md`（1852 行设计母稿）
- 前期产出：
  - Office-hours design doc（已批准）
  - Plan-eng-review test plan（已通过）
  - TODOS.md（3 项待办）
- 核心设计决策：
  - 分层表达方式：frontmatter + layer-map.yaml 混合
  - Spec 编译触发：agent 检测 → 人类确认 → 编译
  - INDEX.yaml 是单一真相源（status/owners 不重复定义）
  - URI 解析规则完整定义（prompt:// scheme）
  - Spec 依赖图验证（TASKGRAPH 定义，validator 检查无环）
  - 文档回写分级（状态自动，内容变更需确认）

## Constraints

- **框架无关**：不把任何语言/框架当作默认中心
- **Agent-first**：所有关键文档都能被 agent 低歧义消费
- **最小化灰区**：在 agent 开发时代，复杂度的边际成本趋近于零，歧义的成本趋近于无穷大
- **Native toolchain first**：各语言保留原生 build system 作为真相源
- **Public-safe by design**：从一开始就区分可公开内容与内部内容

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| 混合 B+C 实现路径 | 用原型验证分层机制，边做边固化 spec | ✓ Phase 01-06 |
| frontmatter + layer-map 混合分层 | 解决 token 消耗 + 维护负担双重问题 | ✓ Phase 02 |
| INDEX.yaml 单一真相源 | 符合 canonical first 设计原则 | ✓ Phase 02 |
| 完整 public/private split | 在 agent 时代不存在过度设计，只有灰区 | ✓ Phase 05 |
| Rust + TS Web 原型 | 从一开始验证跨语言适配 | ✓ Phase 03 |

---
*Last updated: 2026-03-20 — v1 milestone complete (Phase 01-06)*
