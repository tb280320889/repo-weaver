# AGENTS.md — 仓库控制面入口

所有对话和思考都 **必须** 使用中文.

## 仓库定位

本仓库由 `_myagents/` 作为 canonical control plane 管理。所有仓库级控制面真相源（角色定义、读取顺序、profile、原则）均在 `_myagents/` 内维护。

详细设计母稿：[docs/开发文档集.md](docs/开发文档集.md)

## 固定读取顺序

agent 进入仓库后，**必须按以下顺序读取**，不得跳过：

```
L0→L1→L2→L3→L4
```

| 层级 | 文件 | 说明 |
|------|------|------|
| L0 | `_myagents/registry/repo-index.yaml` | 仓库全局索引：canonical roots、read order、default profile |
| L1 | `_myagents/registry/agents.yaml` | 角色边界定义：reads / writes / forbidden |
| L2 | `_myagents/profiles/bootstrap.yaml` | 当前活跃 profile 的必需要求清单 |
| L3 | `_myagents/product/principles.md` | 裁决原则：6 条核心原则与优先级 |
| L4 | `_myagents/specs/<id>/INDEX.yaml` | 特定 feature 规格入口（如有） |

## 分层读取契约

agent 按 L0→L4 分层消费信息，**不得跳层扫描**。

| 层级 | 文件 | 说明 | 何时读取 |
|------|------|------|----------|
| L0 | `_myagents/registry/repo-index.yaml` | 仓库全局索引 | 进入仓库即读 |
| L0 | `_myagents/registry/agents.yaml` | 角色边界定义 | 进入仓库即读 |
| L1 | `_myagents/profiles/*.yaml` | 当前活跃 profile | 确定 profile 后读 |
| L1 | `_myagents/product/principles.md` | 裁决原则 | 确定 profile 后读 |
| L2 | `_myagents/specs/<id>/INDEX.yaml` | Feature 规格入口 | 有 feature 任务时读 |
| L3 | INDEX.yaml 指示的子文档 | PRD/UX/STATES/... | INDEX.yaml 指示后读 |
| L4 | `systems/` `modules/` | 执行面代码 | 进入实现阶段时读 |

详细层级定义：`_myagents/layer-map.yaml`

### 一致性校验

frontmatter `layer` 字段必须与 `layer-map.yaml` 定义一致。校验命令：

```bash
# 检查所有文档都有 layer 字段
rg "^layer: L[0-4]" _myagents/ --count
```

## 修改规则

- **先规格后实现**：未满足 spec gate 时，不得进入实现阶段。
- **执行前置条件**：修改任何实现文件前，必须确认对应 feature 的 `execution_ready: true`。
- **文档回写**：实现完成后，按顺序更新 TASKGRAPH → TESTPLAN → TRACE → PRD/UX/API → 投影文档。
- **角色边界**：每次修改必须符合 `_myagents/registry/agents.yaml` 中当前角色的 reads/writes/forbidden 声明。

## 禁止项

1. **不得跳过 L0**：必须先读 `repo-index.yaml`，不得自行扫描仓库推断结构。
2. **不得在 `execution_ready=false` 时修改实现代码**。
3. **不得把 README 误当 canonical spec**：README 是投影，不是真相源。
4. **不得新增 system/module 而不更新 registry**。
5. **不得在没有 spec 入口的情况下大规模改代码**。
6. **不得在 profile=bootstrap 时暴露 internal-only prompt 到 public 面**。

## 控制面入口

| 路径 | 用途 |
|------|------|
| `_myagents/registry/repo-index.yaml` | 仓库全局控制索引 |
| `_myagents/registry/agents.yaml` | 角色边界真相源 |
| `_myagents/product/principles.md` | 裁决原则文档 |
