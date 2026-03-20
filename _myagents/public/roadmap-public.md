---
visibility: public
layer: L1
doc_type: public-roadmap
schema_version: 1
status: approved
canonical: false
source: .planning/ROADMAP.md (public projection)
---

# Roadmap: repo-weaver

repo-weaver 让 agent 以零歧义方式理解、编译和实现仓库结构。

## Phases

| Phase | Goal | Status |
|-------|------|--------|
| 1. Control Plane + Skeleton Init | 建立 agent 入口、控制面真相源与仓库初始化骨架 | Complete |
| 2. L0-L4 + Spec Contract | 固化分层读取契约与 INDEX 规范文档模板链路 | In Progress |
| 3. Adapter + Execution Prototype | 打通 Rust API 与 TS Web 最小执行原型并注册到系统清单 | Complete |
| 4. Spec Compilation Trial + Validator Baseline | 完成 spec 编译试跑、execution_ready gate 与基础校验闭环 | Complete |
| 5. Public/Private + Boundary Hardening | 落地公私分层、边界约束与安全校验强化 | In Progress |
| 6. Upgrade/Incremental Policy | 固化人工变更保留与可持续升级策略收口 | Not Started |

## Key Milestones

- **Control plane** — Agent 角色边界、读取顺序与裁决原则已定义
- **Spec system** — INDEX.yaml 单点入口 + PRD/UX/STATES/TASKGRAPH/ACCEPTANCE 模板链路
- **Execution prototype** — Rust API 与 TS Web 均可独立 build/test
- **Validation** — Schema/reference/dependency/traceability 校验器 + CI 集成
