# Domain Pitfalls

**Domain:** AI-First Monorepo Blueprint（框架无关、Agent 主执行）  
**Researched:** 2026-03-20  
**Overall confidence:** MEDIUM-HIGH（核心结论主要来自设计母稿 + 官方文档；少量生态经验为 MEDIUM）

---

## Critical Pitfalls

### Pitfall 1: README 变相成为真相源（README-as-truth 回潮）
**What goes wrong:**
- 团队口头上说 canonical 在 `_myagents`，但评审和实现实际按 README / docs site 走。
- 结果是实现和规格分叉，agent 在不同入口读到冲突信息。

**Why it happens:**
- README 可读性高、进入成本低；`INDEX.yaml`、`TRACE.yaml` 被当“文档负担”。
- CI 没有“canonical 一致性”闸门。

**Consequences:**
- 规格编译与实现输出不一致。
- roadmap 失真：阶段依赖按 README 排，而不是按 spec 依赖排。

**Warning signs (early detection):**
- PR 里修改了 `systems/*/README.md`，但没改对应 `specs/*/INDEX.yaml` 或 `TRACE.yaml`。
- Issue/PR 讨论频繁引用 README 段落作为“最终要求”。
- Agent 运行日志出现“根据 README 推断需求”。

**Prevention (actionable):**
1. 设 CI 规则：README 改动若涉及行为变更，必须联动 canonical docs（`INDEX/ACCEPTANCE/TRACE`）才允许合并。
2. 在 README 头部强制插入 `Non-canonical` 声明和 canonical 链接。
3. PR 模板加入复选：`[ ] 本次需求真相源位于 _myagents/...`。

**Phase to address:**
- **Phase 1（Control Plane 基建）**：建立 canonical 规则与 PR gate。
- **Phase 3（文档投影自动化）**：README/docs 改为投影产物，减少手写漂移。

---

### Pitfall 2: Prompt 内嵌文档正文（prompt-in-doc）导致治理失控
**What goes wrong:**
- 每个 PRD/UX 文档都塞大段 prompt，形成“文档即策略”。
- prompt 更新需要全仓批量改文档，diff 噪声巨大，审计不可控。

**Why it happens:**
- 想“就地可用”，忽略 prompt 生命周期和可审计性。

**Consequences:**
- prompt 版本漂移、重复冲突。
- public/private 边界更容易泄露（敏感策略混入公开文档）。

**Warning signs (early detection):**
- 文档中出现大量 `你必须...`、`按以下步骤执行...` 的长策略段。
- 相同 agent 规则在多个文档有不同表述。
- `instruction_refs` 字段缺失或空置。

**Prevention (actionable):**
1. 强制文档只保留 `instruction_refs`，禁止嵌入长 prompt 正文（可设 lint 规则：超过 N 行策略文本即失败）。
2. prompt 统一放 `_myagents/prompts/`，并要求 `prompt_id`、`allowed_inputs`、`forbidden_actions`。
3. 增加 prompt 引用解析校验（Reference Validator）。

**Phase to address:**
- **Phase 1**：定义文档 contract + frontmatter。
- **Phase 2（Validators）**：上线 prompt 引用完整性检查。

---

### Pitfall 3: 单一工具统治（single-tool-domination）破坏 native truth
**What goes wrong:**
- 为了“统一”，用一个 orchestrator/脚本系统覆盖所有语言语义。
- Rust/Go/Python/TS 的原生依赖图与构建语义被稀释或绕过。

**Why it happens:**
- 追求短期一致性，低估多语言语义差异。

**Consequences:**
- 调试链路复杂化，跨语言故障定位困难。
- 工具升级时出现系统性回归（一个中心配置影响全部语言）。

**Warning signs (early detection):**
- 出现“只认 orchestrator 配置，不认 Cargo/go.work/pyproject/workspace”倾向。
- 语言团队开始维护“绕过脚本”才能正常开发。

**Prevention (actionable):**
1. 明确原则：orchestrator 只编排，不夺取 native truth。
2. 每个 adapter 必须声明 `native_truth` 和 `forbidden_defaults`。
3. 回归测试按语言原生命令执行（而非只跑统一入口）。

**Phase to address:**
- **Phase 2（Adapter 规格）**：先定义适配契约再接入编排器。
- **Phase 4（多语言扩展）**：新增语言前先通过 native parity 检查。

---

### Pitfall 4: Agent Token 消耗爆炸（全仓扫描 + 重复上下文）
**What goes wrong:**
- Agent 每次任务都重复读取大体量文档、历史消息、冗余说明。
- 上下文窗口被“背景信息”占满，关键任务信息被挤出。

**Why it happens:**
- 没有分层读取策略（L0-L4）和缓存策略。
- 把“信息完整”误解为“每次全量加载”。

**Consequences:**
- 成本和延迟快速上升。
- 任务质量下降（模型在噪声中丢失约束）。

**Warning signs (early detection):**
- 单任务 token 使用持续上升，且与任务复杂度不成比例。
- 同类任务反复传输相同前缀上下文。
- Agent 经常出现“忘记执行条件/边界”。

**Prevention (actionable):**
1. 实施强制读取算法：先 `AGENTS.md` → `repo-index` → `agents/profile` → 目标 `INDEX.yaml`，禁止自由全仓扫描。
2. 落地 L0-L4 分层文档：默认只读 L0/L1，按需升级到更深层。
3. API 层启用 prompt caching（对稳定前缀/系统指令缓存），并监控 cache hit/read 指标。
4. 限制运行产物入上下文：`runs/` 仅摘要可读。

**Phase to address:**
- **Phase 1**：定义读取顺序与分层。
- **Phase 2**：实现 token/缓存观测与阈值告警。

---

### Pitfall 5: Schema Drift（规格层 ↔ 代码层 ↔ 文档层）
**What goes wrong:**
- `STATES/API/ACCEPTANCE/TASKGRAPH` 与实际实现、SDK、对外文档逐步脱节。
- 改了接口但没同步测试计划/验收标准/追踪关系。

**Why it happens:**
- 缺乏“变更即验证”的自动机制（breaking check / contract test / traceability）。

**Consequences:**
- 发布时才暴露不兼容变更。
- 多语言 SDK/adapter 出现行为不一致。

**Warning signs (early detection):**
- API 相关 PR 没有对应 `ACCEPTANCE`/`TESTPLAN`/`TRACE` 更新。
- 同一 feature 在不同层状态不一致（如 TASK 完成但验收仍 draft）。
- 兼容性问题靠人工口头确认。

**Prevention (actionable):**
1. 引入 schema/reference/traceability validator 作为必过门槛。
2. 对接口契约使用自动 breaking checks（例如 Protobuf 可用 Buf breaking；HTTP 可用契约测试）。
3. 定义“文档回写顺序”为强约束：TASKGRAPH → TESTPLAN → TRACE → PRD/UX/API → README 投影。

**Phase to address:**
- **Phase 2**：先上线 validators 与 breaking checks。
- **Phase 3**：把回写顺序纳入 agent 执行契约。

---

### Pitfall 6: Public/Private 泄露（公开面与内部控制面串线）
**What goes wrong:**
- `_myagents/public` 引用了 internal-only 文件，或 docs map 暴露内部 prompt/路线。
- 公开仓库仍依赖私有 overlay 才能跑通 agent 流程。

**Why it happens:**
- 初期把“以后再分离”当默认策略。
- 缺少 public-safety validator 与发布前检查。

**Consequences:**
- 安全/合规风险。
- 外部贡献者无法复现流程，OSS 生态不可用。

**Warning signs (early detection):**
- public 文档出现内部链接、内部术语、内部流程引用。
- 公开 PR 讨论出现“这个信息在私有文档里”。

**Prevention (actionable):**
1. 从 bootstrap 就建立 public/private 目录边界，不等 oss 阶段。
2. CI 增加 public-safety 检查：public 不得引用 private 路径。
3. 发布前执行 OSS readiness checklist（含 docs completeness + public split）。

**Phase to address:**
- **Phase 1**：目录和映射规则定型。
- **Phase 4（OSS 准备）**：执行完整外放前审计。

---

### Pitfall 7: Profile 切换复杂度被低估（bootstrap → oss-ship）
**What goes wrong:**
- 把 profile 当“配置开关”，实际上它是治理等级跃迁。
- 切换时缺失 SECURITY/CONTRIBUTING/CODEOWNERS/release policy，导致流程断裂。

**Why it happens:**
- 早期缺少 profile 差异矩阵和迁移演练。

**Consequences:**
- 开源发布前临时补文档、补流程，质量失控。
- 外部协作入口混乱，贡献体验差。

**Warning signs (early detection):**
- `profiles.yaml` 有定义但没有可执行的检查清单。
- 团队无法回答“进入 oss-ship 的准入条件是什么”。

**Prevention (actionable):**
1. 维护 profile capability matrix（bootstrap 必需项 / oss-ship 必需项）。
2. 每次里程碑进行一次“假切换演练”（dry-run）。
3. 把 profile completeness validator 纳入 CI。

**Phase to address:**
- **Phase 2**：建立 profile 规则矩阵和 validator。
- **Phase 4**：执行正式切换与发布治理。

---

### Pitfall 8: 多语言 Adapter 维护负担失控（矩阵爆炸）
**What goes wrong:**
- 同时追求多语言 + 多 docs engine + 多 orchestrator，组合数爆炸。
- 每加一个 adapter，验证、示例、迁移成本成倍增加。

**Why it happens:**
- 过早追求“大而全”，没有明确优先级和分层支持等级。

**Consequences:**
- 核心能力未稳定前，维护带宽被适配层耗尽。
- roadmap 被兼容性修补占满。

**Warning signs (early detection):**
- adapter 数增长快于 fixture/validator 增长。
- 新增 adapter 没有 golden fixture 与升级用例。

**Prevention (actionable):**
1. 采用“少数强适配”策略：先 Rust + TS（与项目当前目标一致），其余分期。
2. 每新增 adapter 必须同时提交：metadata + fixture + validator + migration note。
3. 设 adapter 准入门槛（无测试/无迁移说明不得合并）。

**Phase to address:**
- **Phase 2**：定义 adapter contract + 准入标准。
- **Phase 5（扩展期）**：按业务价值逐步扩展语言矩阵。

---

### Pitfall 9: 过度工程 vs 欠工程失衡（两边都危险）
**What goes wrong:**
- 过度工程：在 MVP 期一次性引入全量治理、全量适配，推进速度崩塌。
- 欠工程：只做脚手架，不做 validators/traceability，后期返工巨大。

**Why it happens:**
- 缺少“最小可治理内核”定义。

**Consequences:**
- 要么交付过慢，要么质量债滚雪球。

**Warning signs (early detection):**
- 连续多个迭代在“基础设施重构”但无可用增量。
- feature 完成率看似高，但 traceability/acceptance 覆盖率低。

**Prevention (actionable):**
1. 锁定 MVP 内核：`AGENTS.md` + `_myagents/registry` + 至少一条 spec 链路 + 基础 validators。
2. 治理采用分级启用：bootstrap 先满足“可执行、可验证、可追踪”最小集。
3. 每个里程碑同时追两条指标：功能增量 + 规范完整度（双 KPI）。

**Phase to address:**
- **Phase 0（立项）**：定义 MVP 边界。
- **Phase 1-2**：持续校验“交付速度 vs 治理完整度”平衡。

---

## Moderate Pitfalls

### Pitfall: 把 runs/日志产物当 canonical
**What goes wrong:** 运行摘要被当需求或设计真相源。  
**Prevention:** `runs/` 标记为审计层，仅保留摘要；任何设计决策必须回写 canonical docs。  
**Phase:** Phase 1。

### Pitfall: spec 未 execution_ready 就进入实现
**What goes wrong:** 先写代码后补规格，追踪链断裂。  
**Prevention:** 合并前检查 `execution_ready: true` + `TASKGRAPH` + `ACCEPTANCE` 三件套。  
**Phase:** Phase 2。

---

## Minor Pitfalls

### Pitfall: 文档 frontmatter 字段不统一
**What goes wrong:** agent 解析失败或走降级推断。  
**Prevention:** frontmatter schema lint + 模板化生成。  
**Phase:** Phase 1。

### Pitfall: ownership 缺失
**What goes wrong:** system/module 无 owner，回写和评审责任不清。  
**Prevention:** Ownership validator；无 owner 阻断合并。  
**Phase:** Phase 2。

---

## Phase-Specific Warnings (for roadmap consumer)

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| 控制面初始化（AGENTS + registry） | README-as-truth 回潮 | 先建 canonical gate，再写 README 投影 |
| 文档 contract 定义 | prompt-in-doc 蔓延 | 强制 instruction_refs + prompt registry |
| validators 上线 | schema drift 被人工兜底 | schema/reference/traceability/public-safety 全开基础规则 |
| adapter 引入 | 单工具统治/多语言矩阵爆炸 | native truth 优先 + adapter 准入门槛 |
| token 优化 | 全仓扫描导致成本失控 | L0-L4 分层读取 + prompt caching + token 监控 |
| profile 升级到 oss-ship | 治理项缺失、公共面泄露 | OSS readiness 清单 + public/private 审计 |

---

## Sources

### High confidence（本项目一手规范）
- 设计母稿（核心反模式、控制面、读取算法、public/private、profile、validators）：  
  `docs/开发文档集.md`
- 项目上下文（当前范围、MVP 边界、已确认决策）：  
  `.planning/PROJECT.md`

### Medium confidence（官方生态文档，佐证工程手段）
- Anthropic Prompt Caching（缓存策略、失效条件、观测字段）：  
  https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching
- Turborepo 文档（JS/TS 定位，支持“不要单工具统治全生态”的边界判断）：  
  https://turborepo.com/docs
- Nx 文档（任务图、边界治理、monorepo 约束）：  
  https://nx.dev/docs/getting-started/intro
- moonrepo 文档（多语言支持分层、渐进接入）：  
  https://moonrepo.dev/docs
- Buf breaking change detection（schema 兼容性自动检查）：  
  https://buf.build/docs/breaking/
- Pact 文档（契约测试思路；页面更新时间较早，作方法参考）：  
  https://docs.pact.io/
- GitHub Secret Scanning（公开仓库凭据泄露检测）：  
  https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning

---

## Gaps / Follow-up Research Flags

1. **Token 预算基线缺失**：后续需在真实 agent 运行中建立“每类任务 token SLO”。
2. **HTTP 契约漂移工具链选型未收敛**：Pact / OpenAPI diff / 自定义 validator 的组合需在实现期做对比试点。
3. **profile 切换演练脚本尚未定义**：建议在进入 Phase 4 前先做一次 bootstrap→oss-ship dry-run。
