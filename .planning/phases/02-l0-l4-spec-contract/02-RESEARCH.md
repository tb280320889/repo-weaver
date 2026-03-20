# RESEARCH: Phase 2 — L0-L4 + Spec Contract

**Generated:** 2026-03-20
**Phase:** 02-l0-l4-spec-contract
**Status:** ## RESEARCH COMPLETE

## Research Scope

How to implement L0-L4 分层读取机制与 INDEX→规范文档模板链路。

## Key Findings

### 1. L0-L4 Layer Map Design

**Finding:** 分层采用混合机制：`layer-map.yaml` 提供层级摘要 + 每个文档 frontmatter 的 `layer` 字段提供具体归属。

**Rationale:**
- layer-map.yaml 只含层级摘要（不含每个文件路径），减少 agent token 消耗
- frontmatter `layer` 字段使每个文档自描述其层级归属
- 两者必须一致，可通过 validator 校验

**Layer definitions:**
| Layer | 含义 | 包含文档类型 |
|-------|------|-------------|
| L0 | Registry | repo-index.yaml, agents.yaml |
| L1 | Profile + Product | bootstrap.yaml, principles.md, profiles/*, product/* |
| L2 | Spec Entry | specs/*/INDEX.yaml |
| L3 | Spec Documents | specs/*/PRD.md, UX.md, STATES.yaml, API.yaml, ACCEPTANCE.md, TESTPLAN.md, TASKGRAPH.yaml, TRACE.yaml |
| L4 | Execution | systems/*, modules/* |

### 2. Frontmatter Schema

**Finding:** 所有 `_myagents/` 下的文档 frontmatter 必须包含 `layer` 字段。推荐必备字段：`doc_type`, `doc_id`, `schema_version`, `status`, `canonical`, `consumer_agents`, `layer`。

**YAML 文档 frontmatter:** `schema_version`, `kind`, `id`, `status`, `owners`, `layer`。

**Rationale:** 符合 principle 5 (schema before prose) 和 principle 6 (prompt/document 分离)。

### 3. INDEX.yaml as Single Entry Point

**Finding:** INDEX.yaml 是 feature 规格唯一入口（SPEC-01）。字段定义参考设计母稿 §4.7。

**Required fields:** `schema_version`, `feature_id`, `title`, `status`, `owners`, `summary`, `canonical_docs`, `consumer_agents`, `constraints`, `non_goals`, `execution_ready`, `depends_on`, `produces`。

### 4. Spec Document Templates

**Finding:** 需要创建以下模板文档（在 `_myagents/spec-templates/` 下）：
- PRD.md — 背景、问题定义、用户目标、范围、非目标、约束、核心用户故事、验收摘要
- UX.md — 用户流程、屏幕边界、交互状态、空态/错误态
- STATES.yaml — machine-readable state model
- TASKGRAPH.yaml — tasks, depends_on, affects, done_when
- ACCEPTANCE.md — 可验证语言验收标准

### 5. Agent Read Order Alignment

**Finding:** 当前 AGENTS.md 已定义 L0→L4 读取顺序（repo-index → agents → profile → principles）。需要扩展以支持 INDEX.yaml 按需读取 spec 子文档。

**Rationale:** 符合 principle 1 (canonical first) — INDEX.yaml 控制读取路径，避免全仓扫描。

## Dependencies

- Phase 1 artifacts must exist: AGENTS.md, repo-index.yaml, agents.yaml, principles.md, bootstrap.yaml ✓
- Design mother doc (`docs/开发文档集.md`) provides field definitions ✓

## Risks

| Risk | Mitigation |
|------|-----------|
| layer-map.yaml 字段定义与 frontmatter 不一致 | 创建后立即跑一致性检查 |
| 模板过于复杂导致 agent 消费成本高 | 保持模板精简，用 instruction_refs 引用 prompt |
| INDEX.yaml 字段太多 | 分为 required 和 optional |

---

*Research completed: 2026-03-20*
*Researcher: orchestrator (manual)*
