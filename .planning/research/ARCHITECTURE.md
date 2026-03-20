# Architecture Patterns

**Domain:** AI-First Monorepo Blueprint（仓库操作系统）  
**Researched:** 2026-03-20  
**Research mode:** Ecosystem（Architecture dimension）  
**Confidence:** HIGH（针对本项目蓝图定义）/ MEDIUM（“行业通常做法”外推）

## Recommended Architecture

推荐采用**控制面优先、执行面解耦**的四平面架构：

```text
Human Input / Business Intent
        ↓
[Repo Control Plane]  (_myagents/registry + AGENTS.md + canonical rules)
        ↓ policy + read/write boundaries
[Agent Compilation Plane] (spec compilation + planning + task graph generation)
        ↓ emits execution-ready specs + tasks
[Stack Adapter Plane] (Rust/Go/Python/TS/Polyglot + Docs adapters)
        ↓ materializes
[Execution Plane] (systems/, modules/, native toolchains, CI/CD)

Cross-cutting:
- OSS Profile Plane (_myagents/profiles): bootstrap ↔ oss-ship gate
- Validator Subsystem: schema/reference/traceability/profile/public-safety checks
- Public/Private Overlay: _myagents/public (public-safe) + optional private overlay
```

这套结构的核心不是“多工具堆叠”，而是把**仓库级语义与实现级语义分层**，使 agent 在读写、规划、实现、回写时都有固定路径和可验证边界。

---

## 1) Control Plane vs Execution Plane Separation

### 边界定义

| Plane | 责任 | 禁止事项 | 典型位置 |
|---|---|---|---|
| Control Plane | 定义 canonical source、读取顺序、角色权限、规格入口、治理规则 | 直接承担业务代码执行语义 | `AGENTS.md`, `_myagents/registry/*`, `_myagents/quality/*` |
| Execution Plane | 承载真实运行系统与共享模块，按语言原生工具链构建测试部署 | 反向定义 canonical 规则、绕过规格直接改大块实现 | `systems/*`, `modules/*`, `tooling/*`, `.github/*` |

### 通信原则

- **Control → Execution**：通过 `specs/*/TASKGRAPH.yaml`、adapter 选择、质量规则下发约束。  
- **Execution → Control**：通过测试结果、TRACE 回写、文档投影回写反馈状态。  
- **不允许 Execution 反向重写 Control 契约**（除非经 spec/ADR 流程）。

---

## 2) Four-Plane Architecture（四平面）

### 2.1 Repo Control Plane（仓库控制面）

**主要组件：**
- `AGENTS.md`（agent 首入口）
- `_myagents/registry/repo-index.yaml`（全局读取索引与默认顺序）
- `_myagents/registry/agents.yaml`（角色读写边界）
- `_myagents/architecture/*`、`_myagents/quality/*`（架构与质量契约）

**作用：**
- 固定读取顺序
- 固定 canonical source
- 固定“先规格后实现”的执行纪律

### 2.2 Stack Adapter Plane（栈适配平面）

**主要组件：**
- 语言/运行时 adapter（Rust/Go/Python/TS/Polyglot）
- docs adapter（VitePress/Docusaurus/MkDocs/mdBook/Zola 等）
- orchestrator adapter（moon/turbo/等）

**作用：**
- 把统一控制语义映射到异构执行生态
- 保留 native toolchain truth（Cargo/go.work/pyproject/pnpm workspace）

### 2.3 OSS Profile Plane（治理平面）

**主要组件：**
- `_myagents/profiles/bootstrap.yaml`
- `_myagents/profiles/oss-ship.yaml`
- `_myagents/quality/OSS_READINESS.md`

**作用：**
- 以 profile 切换治理强度
- 定义从内部验证到对外开源的门槛与检查项

### 2.4 Agent Compilation Plane（Agent 编译平面）

**主要组件：**
- `_myagents/specs/*`（INDEX→PRD/UX/STATES/API/ACCEPTANCE/TESTPLAN/TASKGRAPH/TRACE）
- `_myagents/prompts/*`（通过 `instruction_refs` 引用）
- 角色链：`spec-compiler`、`planner`、`implementer`、`qa-planner`、`doc-writer`

**作用：**
- 把模板级通用规格编译成项目级可执行规格
- 生成任务图并约束实现路径

---

## 3) Component Boundaries

| Component | Responsibility | Communicates With |
|---|---|---|
| `AGENTS.md` | agent 入口、全局规则、禁止项 | `repo-index.yaml`, `agents.yaml` |
| `registry/repo-index.yaml` | canonical roots、read_order、public surface 定义 | `agents.yaml`, `profiles/*`, `docs-map.yaml` |
| `registry/agents.yaml` | 角色读写权限矩阵 | `specs/*`, `prompts/*`, `systems/*`, `modules/*` |
| `profiles/*` | 治理等级、必选检查项 | `quality/*`, validators |
| `specs/<id>/INDEX.yaml` | feature 唯一入口、依赖/产出、execution_ready | PRD/UX/STATES/API/ACCEPTANCE/TESTPLAN/TASKGRAPH/TRACE |
| `prompts/*` + `prompts-map.yaml` | agent 消费与输出契约（非文档正文） | 所有带 `instruction_refs` 的文档 |
| `systems/*` | 可部署单元实现 | `modules/*`, adapter, CI |
| `modules/*` | 可复用能力单元 | `systems/*`, other modules（受依赖策略限制） |
| `validators/*` | schema/reference/traceability/public-safety 验证 | specs、registry、profiles、public |
| `_myagents/public/*` | 对外可见文档源（public-safe） | docs adapter/site build |

---

## 4) Data Flow（信息流向）

## 4.1 仓库级冷启动流

```text
Agent enter repo
  → AGENTS.md
  → repo-index.yaml
  → agents.yaml
  → active profile
  → product principles
  → SYSTEM architecture
  → (if feature task) feature INDEX.yaml
  → canonical_docs chain (PRD/UX/STATES/API/ACCEPTANCE/TESTPLAN/TASKGRAPH)
```

## 4.2 Spec 编译流

```text
Blueprint generic spec + project inputs + profile + adapters
  → spec-compiler
  → project-specific _myagents/specs/*
  → planner generates TASKGRAPH
  → execution_ready gate check
  → implementer updates systems/modules
  → qa-planner/doc-writer回写TESTPLAN/TRACE/docs projection
```

## 4.3 回写流（完成后）

```text
Implementation results
  → TASKGRAPH status update
  → TESTPLAN execution summary
  → TRACE link update
  → (if needed) PRD/UX/API canonical update
  → README/docs site projection update
```

---

## 5) Agent Consumption Algorithm（强约束版本）

### 算法步骤（建议固化为 validator 可检查规则）

1. 先读 `AGENTS.md` 与 `repo-index.yaml`，不得跳过。  
2. 按 `agents.yaml` 识别当前 agent 的读写边界。  
3. 解析 active profile，加载对应治理约束。  
4. 若处理 feature：**必须先读 `INDEX.yaml`**，再按 `canonical_docs` 读取。  
5. 若文档存在 `instruction_refs`，加载 `prompt://` 引用，不允许文档内自由 prompt 发明。  
6. 修改实现前必须满足：`execution_ready=true`、`TASKGRAPH` 存在、`ACCEPTANCE` 定义完成。  
7. 完成后按规定顺序回写 TASKGRAPH/TESTPLAN/TRACE，再更新投影文档。

### 关键价值

- 防止 agent 随机扫描导致 token/语义漂移
- 防止“无 spec 入口直接改代码”
- 保证变更可追踪、可审计、可回放

---

## 6) Spec Compilation Pipeline

### Pipeline 分层

| Stage | Input | Output | Gate |
|---|---|---|---|
| S0: Preconditions | 业务目标、场景、平台、profile、stack/docs adapter | 编译上下文 | 缺任一关键输入则阻断 |
| S1: Blueprint Resolve | 模板级通用规格 + profile 规则 | 编译计划 | profile 合法性 |
| S2: Project Spec Compile | 用户业务输入 + constraints | `_myagents/specs/<id>/*` | schema/reference 校验 |
| S3: Plan Emission | compiled spec | `TASKGRAPH.yaml` | traceability 完整性 |
| S4: Execution Enablement | acceptance + taskgraph + profile allow | `execution_ready=true` | gate 全通过 |
| S5: Implementation + Writeback | 实现结果 + 测试结果 | TRACE/TESTPLAN/投影文档更新 | docs completeness + public-safety |

### 编译器角色建议

- `spec-compiler`：规格归一化与结构生成
- `profile-resolver`：治理约束求值
- `stack-adapter-resolver`：执行生态映射
- `planner`：任务图生成与依赖校验

---

## 7) Validator Architecture

## 推荐分层

1. **Schema Validators**：校验 `INDEX.yaml` 与 frontmatter 结构。  
2. **Reference Validators**：`instruction_refs`、`canonical_docs` 路径可解析。  
3. **Traceability Validators**：PRD→UX→STATES→API→ACCEPTANCE→TESTPLAN→TASKGRAPH→TRACE 链完整。  
4. **Profile Validators**：bootstrap/oss-ship 必要文件和策略完整。  
5. **Public-Safety Validators**：`public/*` 不得引用私有内容、docs map 不泄露 internal-only。  
6. **Ownership Validators**：system/module owner 完整。

## 触发时机

- 生成后立即验证（scaffold gate）
- CI 验证（持续 gate）
- profile 升级前验证（bootstrap → oss-ship）
- release 前验证（发布 gate）

---

## 8) Public/Private Overlay Mechanism

### 结构建议

| Layer | Purpose | 可见性 |
|---|---|---|
| `/_myagents/public/*` | 可公开 canonical 投影源 | Public |
| Private overlay（外部或受限存储） | 内部路线、内部 prompt 调优、未公开判断依据 | Private |

### 运行规则

- `private_overlay_supported: true` 时，agent 在公共仓库上下文中**不得假设 private overlay 可用**。  
- 所有对外行为（文档、贡献指南、公开路线）必须仅依赖 public-safe 资料。  
- docs adapter 只消费允许公开的映射源。

### 设计收益

- 避免开源后“上下文断层”
- 避免 private prompt/策略误暴露
- 保持 internal 与 external 协作模型一致

---

## 9) Patterns to Follow

### Pattern 1: Canonical-First Registry Routing
**What:** 任何 agent 行为先走 `AGENTS.md` + `repo-index.yaml` + `agents.yaml`。  
**When:** 所有任务入口，尤其是多 agent 协作场景。  
**Instead of:** 从 README 或代码结构反推语义。

### Pattern 2: Spec-Gated Implementation
**What:** `execution_ready=true` 前禁止实现改动。  
**When:** feature 实现、跨模块改造、重构。  
**Instead of:** 先写代码后补文档。

### Pattern 3: Prompt-by-Reference
**What:** 文档只放 `instruction_refs`，prompt 内容在独立库。  
**When:** 需要统一升级 agent 行为时。  
**Instead of:** 每份文档内嵌大段 prompt。

---

## 10) Anti-Patterns to Avoid

### Anti-Pattern 1: README 即真相源
**Why bad:** 易漂移、易误导 agent。  
**Instead:** README 只做投影入口，canonical 在 `_myagents`。

### Anti-Pattern 2: 单工具统一所有生态
**Why bad:** 打碎各语言 native semantics，控制面与执行面耦合。  
**Instead:** adapter 层统一抽象，执行层保留原生真相源。

### Anti-Pattern 3: 无规格入口直接大规模改代码
**Why bad:** 不可追踪、不可审计、不可回放。  
**Instead:** 必经 INDEX/TASKGRAPH/ACCEPTANCE gate。

---

## 11) Suggested Build Order（含依赖关系）

这是 roadmap 最关键的架构依赖顺序：

1. **Control Plane Skeleton（先控制面）**  
   交付：`AGENTS.md`、`registry/*`、`profiles/*`、`quality/TRACEABILITY_RULES.md`  
   依赖：无  
   原因：没有控制面，后续所有行为都无统一入口。

2. **Spec Contract + Compilation Core**  
   交付：`specs/<id>/INDEX + canonical_docs`、spec-compiler/planner 最小链路  
   依赖：1  
   原因：先把“需求→任务”的可编译路径打通。

3. **Validator Foundation**  
   交付：schema/reference/traceability/profile/public-safety 基础校验  
   依赖：1,2  
   原因：没有校验，控制面会快速漂移。

4. **Stack Adapter & Execution Bootstrap**  
   交付：首批 adapter（如 Rust API + TS Web）+ `systems/`/`modules/` 骨架  
   依赖：2,3  
   原因：先有规格和 gate，再落地执行面，避免返工。

5. **Agent Writeback + Docs Projection**  
   交付：TASKGRAPH/TESTPLAN/TRACE 回写流程，docs-map 与 public 输出  
   依赖：2,3,4  
   原因：保证“实现完成可回写、可外显”。

6. **Public/Private Overlay + OSS Upgrade Path**  
   交付：`_myagents/public` 完整化、overlay 规则、oss-ship readiness gates  
   依赖：1-5  
   原因：这是治理增强层，不应前置阻塞 MVP。

### 依赖图（简化）

```text
Control Plane
  → Spec Compilation
    → Validators
      → Stack Adapter + Execution
        → Writeback + Public Projection
          → Overlay + OSS Governance
```

---

## Scalability Considerations

| Concern | At 100 users | At 10K users | At 1M users |
|---|---|---|---|
| Spec 数量增长 | 手工 review + 基础 validator | 强制 schema/traceability gate | 分层 spec 归档 + 自动化依赖分析 |
| 多语言复杂度 | 单 adapter 足够 | 多 adapter 并存 + 统一 contract | adapter versioning + migration policy |
| Agent 协作冲突 | 单角色串行 | 角色分工 + write boundary | 多 agent 并行编译 + 冲突自动检测 |
| 公私分离风险 | 人工约束 | public-safety CI gate | 强制 overlay policy + 审计日志 |

---

## Sources

- `D:\dev\projects\repo-weaver\.planning\PROJECT.md`（项目上下文，2026-03-20）【HIGH】
- `D:\dev\projects\repo-weaver\docs\开发文档集.md`（设计母稿 v0.1，核心架构规范）【HIGH】
