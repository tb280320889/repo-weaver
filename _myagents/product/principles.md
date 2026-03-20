---
doc_type: principles
doc_id: core-principles
schema_version: 1
layer: L1
visibility: private
status: approved
canonical: true
consumer_agents:
  - spec-compiler
  - planner
  - implementer
  - qa-planner
  - doc-writer
---

# 核心原则（Core Principles）

## 优先级顺序

当原则之间出现冲突时，**按以下顺序裁决**（编号越小优先级越高）：

1. canonical first
2. control/execution 分离
3. native toolchain first
4. public-safe by design
5. schema before prose
6. prompt/document 分离

---

## 原则 1: Canonical First

**Name:** Canonical First

**Why:** 任意业务事实、规格事实、发布事实都必须有唯一 canonical source。没有 canonical，agent 和人会各自发明"真相"，导致漂移和歧义。

**What:** 每个关键事实必须映射到一个明确的文件路径。渲染站点、README、说明页都不是第一真相源，最多是投影。当 README 与 `_myagents/` 冲突时，以 `_myagents/` 为准。

**Anti-pattern:** 把 README 当作规格真相源；在 README 中维护本应在 specs/ 中定义的业务规则。

---

## 原则 2: Control/Execution 分离

**Name:** Control/Execution Plane Separation

**Why:** 控制面（agent 角色、读取顺序、profile、原则）和执行面（代码实现、构建、部署）职责不同，混合会导致边界模糊和职责错位。

**What:** `_myagents/` 负责仓库级控制面。`systems/`、`modules/`、`tooling/` 属于执行面。agent 在执行面操作前必须先消费控制面规则。控制面文件不得被 implementer 直接修改。

**Anti-pattern:** implementer 角色直接修改 `_myagents/registry/agents.yaml`；在 `systems/` 中定义 agent 角色边界。

---

## 原则 3: Native Toolchain First

**Name:** Native Toolchain First

**Why:** 不同语言/运行时有各自的原生最佳实践，强行统一到单一工具会破坏生态语义。

**What:** Rust 用 Cargo workspace 作为包图真相源。Go 用 go.work / go modules。Python 用 pyproject/uv。TS 用 pnpm/npm/yarn/bun workspace。仓库 orchestrator 只能编排，不应篡夺语言原生语义。

**Anti-pattern:** 强制所有语言统一用 pnpm workspace 管理；用仓库级脚本替代 cargo test / go test / pytest。

---

## 原则 4: Public-Safe by Design

**Name:** Public-Safe by Design

**Why:** 从一开始区分可公开内容与内部内容，否则开源阶段会导致 agent 工作流失真或断层。

**What:** 控制面中涉及 prompt 库、内部路由、未发布策略的内容必须标记为 private。`_myagents/public/` 是唯一可安全暴露的面。agent 在公开仓库中不可假设 private overlay 存在。

**Anti-pattern:** 将内部 prompt 调优策略直接放在公开可读文件中；在 public surface 引用 private 文件路径。

---

## 原则 5: Schema Before Prose

**Name:** Schema Before Prose

**Why:** 先定义字段、状态、依赖与入口，再写自然语言解释，确保机器可消费和一致性校验。

**What:** 所有 YAML 文件必须先定义 schema（字段、类型、枚举值），再补充注释和文档。INDEX.yaml、agents.yaml、repo-index.yaml 等控制面文件必须遵循已定义的 schema。

**Anti-pattern:** 先写大量自然语言描述再补充结构；用自由文本替代枚举值。

---

## 原则 6: Prompt/Document 分离

**Name:** Prompt/Document Separation

**Why:** 文档语义应稳定，agent 执行策略可演进。混杂会导致文档 diff 污染和 prompt 升级困难。

**What:** 文档中不嵌入大段 prompt。通过 `instruction_refs` 引用 `_myagents/prompts/` 中的 prompt 文件。prompt ID 必须可索引、可审计、可升级。

**Anti-pattern:** 在每个文档中粘贴 300 行 prompt 正文；让同类文档各自发明不同的消费规则。
