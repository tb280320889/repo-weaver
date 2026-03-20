# Roadmap: repo-weaver

**Created:** 2026-03-20  
**Granularity:** standard  
**Mode:** yolo (parallelization=true)

## Phases

- [x] **Phase 1: Control Plane + Skeleton Init** - 建立 agent 入口、控制面真相源与仓库初始化骨架。
- [ ] **Phase 2: L0-L4 + Spec Contract** - 固化分层读取契约与 INDEX→规范文档模板链路。
- [x] **Phase 3: Adapter + Execution Prototype** - 打通 Rust API 与 TS Web 最小执行原型并注册到系统清单。 (completed 2026-03-20)
- [x] **Phase 4: Spec Compilation Trial + Validator Baseline** - 完成 spec 编译试跑、execution_ready gate 与基础校验闭环。（进行中） (completed 2026-03-20)
- [ ] **Phase 5: Public/Private + Boundary Hardening** - 落地公私分层、边界约束与安全校验强化。
- [ ] **Phase 6: Upgrade/Incremental Policy** - 固化人工变更保留与可持续升级策略收口。

## Phase Details

### Phase 1: Control Plane + Skeleton Init
**Goal**: 用户与 agent 进入仓库后，可以按单一入口和明确规则理解并初始化蓝图骨架。  
**Depends on**: Nothing (first phase)  
**Requirements**: CTRL-01, CTRL-02, CTRL-03, CTRL-04, CTRL-05  
**Success Criteria** (what must be TRUE):
1. 新进入仓库的 agent 能从 `AGENTS.md` 一次性拿到读取顺序、修改规则与禁止项。
2. 人类维护者能在 `repo-index.yaml` 看到 canonical roots、默认 profile、public surface 与 read order。
3. 维护者能在 `agents.yaml` 直接判定每个 agent 的 reads/writes/forbidden 边界。
4. 仓库在 bootstrap 场景下可直接使用基础文件清单启动，不需额外补齐关键治理文件。
5. 团队（人+agent）在 `principles.md` 有统一决策基准，遇到冲突时可据此裁决。
**Plans**: 3 plans

Plans:
- [x] 01-01-PLAN.md — 入口与索引：重写 AGENTS.md + 建立 repo-index 控制面索引
- [x] 01-02-PLAN.md — 角色边界与原则：定义 agents.yaml 五角色矩阵 + principles 六原则
- [x] 01-03-PLAN.md — bootstrap 收口：定义最小清单并更新阶段计划元信息

### Phase 2: L0-L4 + Spec Contract
**Goal**: 规格被结构化表达并可按分层方式被稳定消费，避免全仓扫描与语义漂移。  
**Depends on**: Phase 1  
**Requirements**: LAYER-01, LAYER-02, LAYER-03, LAYER-04, LAYER-05, SPEC-01, SPEC-02, SPEC-03, SPEC-04, SPEC-05, SPEC-06, SPEC-07  
**Success Criteria** (what must be TRUE):
1. agent 能按 L0→L4 顺序加载信息，并在低 token 成本下拿到做决策所需上下文。
2. 任一 feature 都可从 `INDEX.yaml` 单点进入并定位 PRD/UX/STATES/TASKGRAPH/ACCEPTANCE 等 canonical 文档。
3. 人类审阅者可直接从模板文档结构判断规格完整性（背景、用户目标、状态机、任务图、验收口径）。
4. layer-map 与文档 frontmatter 的层级关系一致且可被自动校验，不再依赖人工记忆。
**Plans**: 4 plans

Plans:
- [x] 02-01-PLAN.md — layer-map.yaml 创建 + 现有文档 frontmatter layer 字段注入（LAYER-01, 02, 05）
- [x] 02-02-PLAN.md — INDEX.yaml 模板：feature 规格单点入口完整字段定义（SPEC-01, 02）
- [x] 02-03-PLAN.md — Spec 子文档模板：PRD/UX/STATES/TASKGRAPH/ACCEPTANCE 五件套（SPEC-03~07）
- [x] 02-04-PLAN.md — 分层读取集成：AGENTS.md + repo-index.yaml 更新，一致性校验基础（LAYER-03, 04）

### Phase 3: Adapter + Execution Prototype
**Goal**: 在统一控制面之下，Rust 与 TS 两条执行路径都能最小可运行，验证跨栈可行性。  
**Depends on**: Phase 2  
**Requirements**: RUST-01, RUST-02, RUST-03, RUST-04, TS-01, TS-02, TS-03, TS-04  
**Success Criteria** (what must be TRUE):
1. 用户可以在同一仓库中分别运行 Rust API 与 TS Web 的 build/test，不互相阻塞。
2. 两个系统都具备最小结构（src/tests/README/OWNERS/INTERFACE），新贡献者可直接上手。
3. `systems.yaml` 中能看到 Rust/TS 系统注册信息并与实际目录对应。
4. 维护者可验证“native toolchain first”在原型阶段已落地（非单工具强统）。
**Plans**: 3 plans

Plans:
- [x] 03-01-PLAN.md — Rust API 原型：创建 rust-api 最小结构并验证 Cargo build/test 独立运行
- [x] 03-02-PLAN.md — TS Web 原型：创建 ts-web 最小结构并验证 npm build/test 独立运行
- [x] 03-03-PLAN.md — 系统注册：在 systems.yaml 注册 rust-api 与 ts-web 并校验路径/命令一致性

### Phase 4: Spec Compilation Trial + Validator Baseline
**Goal**: 规格编译流程可被触发并受 gate 约束，基础 validator 能在生成后和 CI 拦截结构性错误。  
**Depends on**: Phase 2, Phase 3  
**Requirements**: SPEC-08, SPEC-09, SPEC-10, VAL-01, VAL-02, VAL-03, VAL-06, VAL-07, ERR-01, ERR-02, ERR-03, UPD-01, UPD-02, UPD-03  
**Success Criteria** (what must be TRUE):
1. 当 `INDEX.yaml` 存在但关键规范缺失时，agent 会先请求人类确认再触发编译，而非静默继续实现。
2. `execution_ready=false` 的规格不会进入实现阶段；置为 true 后才能继续执行任务图。
3. 人类可在本地与 CI 中看到 schema/reference/traceability/依赖无环等校验结果并据此拦截错误变更。
4. layer-map 错误、spec 缺字段、跳过 L0 读取等异常都有统一报错格式与降级/拦截行为。
5. PRD/STATES 变更后触发的增量再生成范围可被明确预测（ACCEPTANCE/TASKGRAPH）。
**Plans**: 3 plans

Plans:
- [x] 04-01-PLAN.md — validator 核心基线：统一错误格式 + schema/reference/dependency 校验器
- [ ] 04-02-PLAN.md — gate 流程：preflight 人类确认 + execution_ready + L0 拦截 + traceability
- [ ] 04-03-PLAN.md — 增量规则与 CI：PRD/STATES 再生成映射 + 本地/CI 统一校验入口

### Phase 5: Public/Private + Boundary Hardening
**Goal**: 仓库在公开协作场景下默认安全，agent 读写边界可执行且可审计。  
**Depends on**: Phase 4  
**Requirements**: SPLIT-01, SPLIT-02, SPLIT-03, VAL-04, VAL-05, BOUND-01, BOUND-02, BOUND-03  
**Success Criteria** (what must be TRUE):
1. 公开目录与私有内容边界清晰，`public/` 不会引用 private 文件。
2. 每个文档都带 `visibility`，维护者可直接判断可公开性与投影边界。
3. 每个 system/module 都有 owner，责任归属可追踪。
4. agent 在运行时若越过 reads/writes/forbidden 规则会被校验脚本拦截。
5. spec-compiler 与 implementer 的互斥写入区域生效，避免角色越权写错层。
**Plans**: 3 plans

Plans:
- [x] 05-01-PLAN.md — public/ 目录创建 + visibility 注入 + agents.yaml 边界审计（SPLIT-01, SPLIT-02, BOUND-01）
- [ ] 05-02-PLAN.md — TDD 实现 public-safety/ownership/boundary 三个验证器（SPLIT-03, VAL-04, VAL-05, BOUND-02, BOUND-03）
- [ ] 05-03-PLAN.md — CLI 集成 + validate-all 7 步管道 + CI 更新（SPLIT-03, VAL-04, VAL-05, BOUND-02, BOUND-03）

### Phase 6: Upgrade/Incremental Policy
**Goal**: 模板升级和人工定制可以共存，避免后续升级覆盖人工决策。  
**Depends on**: Phase 4, Phase 5  
**Requirements**: UPD-04  
**Success Criteria** (what must be TRUE):
1. 人工修改文件被标记为 `human-modified` 后，不会在自动再生成中被静默覆盖。
2. 维护者能在升级/重编译时清楚区分"可自动覆盖"与"必须人工确认"的文件。
**Plans**: 1 plan

Plans:
- [ ] 06-01-PLAN.md — 扩展增量引擎 + CLI 支持 human-modified 过滤（UPD-04）

## Progress Table

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Control Plane + Skeleton Init | 3/3 | Complete | 2026-03-20 |
| 2. L0-L4 + Spec Contract | 4/4 | Complete   | 2026-03-20 |
| 3. Adapter + Execution Prototype | 3/3 | Complete   | 2026-03-20 |
| 4. Spec Compilation Trial + Validator Baseline | 3/3 | Complete   | 2026-03-20 |
| 5. Public/Private + Boundary Hardening | 1/3 | In Progress | - |
| 6. Upgrade/Incremental Policy | 0/1 | Not started | - |

## Requirement Coverage

- v1 requirements mapped: **48/48**
- Orphaned requirements: **0**
- Duplicate mappings: **0**

> Note: `REQUIREMENTS.md` 里原有 “36 total” 与当前逐条 v1 列表不一致；本路线图按显式 REQ-ID 全量映射（48 条）执行，确保无遗漏。
