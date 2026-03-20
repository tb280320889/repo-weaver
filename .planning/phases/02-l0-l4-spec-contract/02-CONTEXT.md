# Phase 2: L0-L4 + Spec Contract - Context

**Gathered:** 2026-03-20
**Status:** Ready for planning

<domain>
## Phase Boundary

本阶段固化分层读取契约与 INDEX→规范文档模板链路。核心交付：

1. **L0-L4 分层机制**：layer-map.yaml 定义各层文档类型，frontmatter layer 字段标识文档层级，validator 校验一致性，agent 读取顺序可按层消费
2. **Spec Contract 模板链**：INDEX.yaml 作为 feature 规格唯一入口，链接 PRD/UX/STATES/TASKGRAPH/ACCEPTANCE 等 canonical 文档，模板完整可用

Phase 1 已完成控制面骨架（AGENTS.md、repo-index.yaml、agents.yaml、principles.md、bootstrap.yaml）。Phase 2 在此基础上扩展规格层结构。
</domain>

<decisions>
## Implementation Decisions

### L0-L4 Layering Architecture
- **layer-map.yaml** 存在于 `_myagents/layer-map.yaml`，定义 L0-L4 各层包含的文档类型摘要（不含每个文件的完整路径）
- **frontmatter layer 字段**：所有 `_myagents/` 下的文档必须在 frontmatter 中声明 `layer: L0|L1|L2|L3|L4`
- **L0** = registry（repo-index.yaml, agents.yaml）
- **L1** = profile + product（bootstrap.yaml, principles.md）
- **L2** = specs/feature/INDEX.yaml（单点入口）
- **L3** = specs/feature 子文档（PRD, UX, STATES, API, ACCEPTANCE, TESTPLAN, TASKGRAPH, TRACE）
- **L4** = systems + modules（执行面，Phase 3+ 才会实际创建）
- layer-map.yaml 只含层级摘要与文档类型，不列具体文件路径（减少 token 消耗）

### Spec Contract Templates
- INDEX.yaml 字段：`feature_id`, `title`, `status`, `owners`, `summary`, `canonical_docs`, `consumer_agents`, `constraints`, `non_goals`, `execution_ready`, `depends_on`, `produces`
- PRD.md 模板：背景、问题定义、用户目标、范围、非目标、约束、核心用户故事、验收摘要
- UX.md 模板：用户流程、屏幕边界、交互状态、空态/错误态
- STATES.yaml 模板：machine-readable state model
- TASKGRAPH.yaml 模板：tasks, depends_on, affects, done_when
- ACCEPTANCE.md 模板：可验证语言定义验收标准

### Claude's Discretion
- layer-map.yaml 的具体层级映射细节
- 各模板的具体字段枚举值
- frontmatter schema 的具体定义方式
- 文件命名与目录组织方式
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Control Plane (已完成)
- `_myagents/registry/repo-index.yaml` — 仓库全局控制索引
- `_myagents/registry/agents.yaml` — 角色边界定义
- `_myagents/product/principles.md` — 裁决原则
- `_myagents/profiles/bootstrap.yaml` — bootstrap profile

### Design Mother Doc
- `docs/开发文档集.md` — 1852 行设计母稿，包含 L0-L4 分层设计、spec compilation model、INDEX.yaml 字段定义

### Planning State
- `.planning/ROADMAP.md` — Phase 2 目标与成功标准
- `.planning/REQUIREMENTS.md` — LAYER-01~05, SPEC-01~07 需求定义
- `.planning/PROJECT.md` — 核心价值与约束

</canonical_refs>

<specifics>
## Specific Ideas

### Phase 2 需求（12 条）

**L0-L4 Layering:**
- LAYER-01: layer-map.yaml 存在并定义 L0-L4 各层包含的文档类型
- LAYER-02: 每个文档的 frontmatter 包含 layer 字段
- LAYER-03: layer-map.yaml 与 frontmatter layer 字段一致性可通过 validator 验证
- LAYER-04: Agent 读取顺序符合 L0→L1→L2→L3→L4 的分层规则
- LAYER-05: layer-map 只含层级摘要（不含每个文件的完整路径），减少 token 消耗

**Spec Contract:**
- SPEC-01: INDEX.yaml 作为 feature 规格的唯一入口
- SPEC-02: INDEX.yaml 包含完整字段（feature_id, title, status, owners, summary, canonical_docs, consumer_agents, constraints, non_goals, execution_ready, depends_on, produces）
- SPEC-03: PRD.md 模板存在并包含所需章节
- SPEC-04: UX.md 模板存在并包含所需章节
- SPEC-05: STATES.yaml 模板存在并定义 machine-readable state model
- SPEC-06: TASKGRAPH.yaml 模板存在并定义 tasks/depends_on/affects/done_when
- SPEC-07: ACCEPTANCE.md 模板存在并用可验证语言定义验收标准
</specifics>

<deferred>
## Deferred Ideas

- SPEC-08/09/10: Spec 编译触发机制与 execution_ready gate（Phase 4）
- VAL-01~07: Validator 实现（Phase 4）
- ERR-01~03: 错误处理机制（Phase 4）
- 实际 spec 编译试跑（Phase 4）
</deferred>

---

*Phase: 02-l0-l4-spec-contract*
*Context gathered: 2026-03-20*
