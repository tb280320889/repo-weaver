# Project Research Summary

**Project:** repo-weaver  
**Domain:** AI-First Monorepo Blueprint（仓库操作系统）  
**Researched:** 2026-03-20  
**Confidence:** MEDIUM-HIGH

## Executive Summary

repo-weaver 本质上不是“又一个脚手架模板”，而是一个面向 Agent 的仓库控制系统：它通过 Control Plane（AGENTS.md + registry + profile + validators）把“如何读仓、如何规划、何时可实现、如何回写”变成可执行契约。行业上类似问题常见失败点是规则散落在 README、实现先于规格、以及多语言被单一工具强行统一；本项目的研究结论明确建议采用 **canonical-first + spec-gated** 路线来避免这些结构性问题。

推荐路径是“先控制面、后执行面”：先落地 AGENTS.md / repo-index / agents 权限边界、spec 编译链（INDEX → canonical_docs → TASKGRAPH）、再接 validators 和适配层，最后扩展到 public/private overlay 与 oss-ship 治理升级。技术栈上，模板生成用 Copier（支持 update 和 answers 追踪），校验以 JSON Schema 为统一格式（各语言用原生验证库实现），编排器优先 moon（保留 Rust/Go/Python/TS 的 native truth），文档采用 adapter 抽象而非绑定单一引擎。

主要风险集中在治理失真而非编码能力：README 回潮为真相源、prompt 内嵌导致策略漂移、token 全量扫描导致成本爆炸、以及 schema drift 让规格与实现脱节。缓解手段已相对清晰：把 schema/reference/traceability/public-safety/profile 校验设为 CI 强闸门，强制 execution_ready gate，固定回写顺序（TASKGRAPH→TESTPLAN→TRACE→canonical→投影文档），并在 Phase 2 建立 token 预算与缓存观测基线。

## Key Findings

### Recommended Stack

研究共识是“统一契约，分语言落地”：控制层统一用 JSON Schema 和规范化 frontmatter，执行层保留各语言原生语义。

**Core technologies:**
- **Copier 9.x**：模板生成与升级主力 — 支持 `copier update` 与 answers 追踪，适合长期演进模板产品。
- **JSON Schema（canonical）+ Ajv / Pydantic / jsonschema(各语言)**：统一校验语义 — 可覆盖 schema/reference/traceability 系列验证器。
- **moon（可选主编排）**：多语言任务编排与缓存 — 比 turbo/nx 更符合 polyglot 目标。
- **Docs Adapter（默认 VitePress）**：文档引擎解耦 — 避免绑定单一 docs engine。
- **GitHub Actions**：CI/CD 默认执行面 — 承载 commit/PR/release 各类 gate。

**Critical version requirements:**
- Copier: **9.x**
- Ajv: **8.18+**
- Pydantic: **2.12+**
- Python jsonschema: **4.26+**
- Rust jsonschema: **0.33+（需二次确认）**
- Go jsonschema (santhosh-tekuri): **v6.0+（YAML 兼容需验证）**

### Expected Features

**Must have (table stakes):**
- AGENTS.md 入口 + 明确读取顺序 + frontmatter 基础 schema
- INDEX.yaml + PRD/UX/STATES/TASKGRAPH 最小规格链
- bootstrap profile 基础治理清单
- schema/reference 基础 validators
- public 目录与 visibility 基础机制
- 模板骨架与基础配置生成

**Should have (competitive differentiators):**
- **L0-L4 分层加载**（token 成本可控）
- **Spec Compilation Model + execution_ready gate**（先规格后实现）
- **instruction_refs + prompt://**（prompt-by-reference）
- **7 类 validators 全覆盖 + 多时机触发**
- **Day-1 public/private split + public-safety scan**
- **Copier 增量升级 + human-modified 保留策略**

**Defer (v2+):**
- 多级 profile 扩展（MVP 保持 bootstrap/oss-ship 两级）
- 运行时动态验证（先静态分析）
- 复杂 overlay 机制
- 大量业务 demo 代码

### Architecture Approach

建议采用四平面架构：**Repo Control Plane → Agent Compilation Plane → Stack Adapter Plane → Execution Plane**，并以 OSS Profile Plane、Validator Subsystem、Public/Private Overlay 作为横切能力。该设计的关键不是“工具统一”，而是“控制语义统一 + 执行语义解耦”：任何实现都必须经过 canonical 路由与 spec gate。

**Major components:**
1. **Control Plane（AGENTS.md / registry / profiles / quality）** — 定义仓库真相源、读取算法、角色权限与治理规则。
2. **Spec Compilation Plane（specs + prompts + planner）** — 将模板规格编译为项目可执行规格并输出 TASKGRAPH。
3. **Validator Subsystem** — 提供 schema/reference/traceability/profile/public-safety/ownership 等强约束。
4. **Stack Adapter + Execution Plane（systems/modules/CI）** — 在保留 native toolchain 前提下落地实现。
5. **Writeback + Public Projection** — 回写 TASKGRAPH/TESTPLAN/TRACE，并对外投影 public-safe 文档。

### Critical Pitfalls

1. **README-as-truth 回潮** — 用 CI 强制 canonical 联动更新；README 标记 non-canonical 并仅做投影入口。
2. **Prompt-in-doc 治理失控** — 强制 `instruction_refs`，prompt 集中在 `_myagents/prompts`，加引用解析校验。
3. **Single-tool domination 破坏 native truth** — orchestrator 仅编排不替代 Cargo/go.work/pyproject/pnpm 语义。
4. **Token 消耗爆炸（全仓扫描）** — 执行 L0-L4 分层读取、prompt caching、token SLO 与阈值告警。
5. **Schema drift（规格/代码/文档脱节）** — 上线 traceability + breaking checks + 固定回写顺序。

## Implications for Roadmap

Based on combined research，建议采用 6 阶段结构：

### Phase 1: Control Plane Foundation
**Rationale:** 所有后续能力都依赖统一入口与边界；不先建控制面，spec/validator 都会漂移。  
**Delivers:** AGENTS.md、repo-index、agents 权限矩阵、bootstrap profile、基础 frontmatter contract。  
**Addresses:** Agent Consumption table stakes、Profile table stakes。  
**Avoids:** README-as-truth、prompt-in-doc、frontmatter 不统一。

### Phase 2: Spec Compilation Core + Validator Baseline
**Rationale:** 先打通“需求→可执行任务”并立即上 gate，防止后续实现期漂移。  
**Delivers:** INDEX + canonical_docs 链、TASKGRAPH、execution_ready gate、schema/reference/traceability/profile/public-safety/ownership 基础验证。  
**Uses:** JSON Schema + 多语言 validator 栈。  
**Implements:** Agent Compilation Plane + Validator Subsystem。  
**Avoids:** spec 未 ready 就实现、schema drift、profile 切换失控。

### Phase 3: Adapter Bootstrap + Execution Skeleton
**Rationale:** 在有规格与 gate 后再接执行面，减少返工。  
**Delivers:** Rust+TS 优先适配、systems/modules 骨架、native truth 声明、orchestrator（moon）最小接入。  
**Addresses:** 多语言落地能力与首批可执行路径。  
**Avoids:** single-tool domination、adapter 矩阵爆炸（先少数强适配）。

### Phase 4: Writeback Discipline + Docs Projection
**Rationale:** 没有回写和投影，治理闭环不成立。  
**Delivers:** TASKGRAPH→TESTPLAN→TRACE 回写流程、docs-map、README/docs 投影自动化。  
**Addresses:** traceability 完整闭环。  
**Avoids:** runs/log 被当 canonical、README 继续手写漂移。

### Phase 5: Public/Private Hardening + OSS Readiness
**Rationale:** public/private 需要从机制走向审计，才能可持续开源协作。  
**Delivers:** public-safe 映射加固、overlay 规则、OSS_READINESS checklist、bootstrap→oss-ship dry-run。  
**Addresses:** Public/Private Split differentiators、Profile 升级能力。  
**Avoids:** 公私泄露、oss-ship 治理断裂。

### Phase 6: Upgrade & Scale Policy
**Rationale:** MVP 稳定后再扩大适配矩阵，避免维护带宽被兼容性吞噬。  
**Delivers:** Copier update 策略、adapter 准入门槛（fixture/validator/migration note）、版本迁移策略。  
**Addresses:** 模板长期演进与多语言扩展。  
**Avoids:** 过度工程/欠工程失衡、升级不可控。

### Phase Ordering Rationale

- 顺序遵循强依赖：**Control → Spec → Validators → Adapter/Execution → Writeback → OSS Governance**。
- 按架构边界分组：先固定 control semantics，再扩展 execution semantics。
- 通过“先 gate 后扩展”降低关键风险，把高代价返工前置为低成本校验。

### Research Flags

Phases likely needing `/gsd-research-phase` during planning:
- **Phase 2:** 多语言 validator 组合与 breaking checks（HTTP 契约工具链）选型仍需试点。
- **Phase 3:** moon 与多语言 native parity 的实际工程边界需验证。
- **Phase 5:** profile 切换 dry-run 脚本与 OSS 审计流程细节尚未固化。
- **Phase 6:** adapter 扩展优先级与迁移策略需基于业务价值再研究。

Phases with standard patterns (可跳过深度 research-phase):
- **Phase 1:** 控制面骨架、frontmatter contract、README non-canonical 标注属于成熟治理模式。
- **Phase 4:** 回写顺序与 docs projection 属于已明确架构内实践，可直接规划实施。

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | MEDIUM-HIGH | 核心选型清晰；少量库版本和跨语言 YAML/Schema 兼容仍需实测。 |
| Features | HIGH | 直接来自设计母稿，表格化定义完整且依赖关系清楚。 |
| Architecture | HIGH | 四平面与边界/流向/构建顺序定义充分。 |
| Pitfalls | MEDIUM-HIGH | 关键反模式明确；部分缓解手段依赖实现期数据验证。 |

**Overall confidence:** MEDIUM-HIGH

### Gaps to Address

- **Token 预算基线缺失**：Phase 2 建立任务类型级 token SLO 与 cache hit 监控。
- **Rust/Go JSON Schema 细节待验证**：在 Phase 2 做最小 fixture 回归验证。
- **HTTP 契约漂移工具链未收敛**：Phase 2-3 进行 Pact/OpenAPI diff/自研 validator 对比试点。
- **Profile dry-run 脚本未定义**：Phase 5 前必须完成一次 bootstrap→oss-ship 演练。
- **moon 作为主编排的组织适配度**：Phase 3 做小规模真实项目试运行再定案。

## Sources

### Primary (HIGH confidence)
- `docs/开发文档集.md` — 设计母稿（控制面、规格链路、validators、profile、公私分离、反模式）
- `.planning/PROJECT.md` — 项目范围与阶段背景
- `.planning/research/STACK.md`
- `.planning/research/FEATURES.md`
- `.planning/research/ARCHITECTURE.md`
- `.planning/research/PITFALLS.md`

### Secondary (MEDIUM confidence)
- Anthropic Prompt Caching: https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching
- moonrepo docs: https://moonrepo.dev/docs
- Nx docs: https://nx.dev/docs/getting-started/intro
- Turborepo docs: https://turborepo.com/docs
- Buf breaking checks: https://buf.build/docs/breaking/
- Pact docs: https://docs.pact.io/
- GitHub Secret Scanning: https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning

---
*Research completed: 2026-03-20*  
*Ready for roadmap: yes*
