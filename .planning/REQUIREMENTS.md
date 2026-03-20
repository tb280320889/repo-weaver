# Requirements: repo-weaver

**Defined:** 2026-03-20
**Core Value:** 让 agent 以零歧义方式理解、编译和实现仓库结构

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Control Plane Foundation

- [ ] **CTRL-01**: AGENTS.md 存在并定义仓库定位、读取顺序、修改规则、禁止项
- [ ] **CTRL-02**: repo-index.yaml 存在并定义 canonical roots、read order、public surface、profile 默认值
- [ ] **CTRL-03**: agents.yaml 存在并定义 agent 角色、读写边界、forbidden 区域
- [ ] **CTRL-04**: bootstrap.yaml profile 存在并满足基础文件清单
- [ ] **CTRL-05**: principles.md 存在并定义设计原则（canonical first、control/execution 分离、native toolchain first、public-safe by design）

### L0-L4 Layering

- [x] **LAYER-01**: layer-map.yaml 存在并定义 L0-L4 各层包含的文档类型
- [x] **LAYER-02**: 每个文档的 frontmatter 包含 layer 字段（L0/L1/L2/L3/L4）
- [ ] **LAYER-03**: layer-map.yaml 与 frontmatter layer 字段一致性可通过 validator 验证
- [ ] **LAYER-04**: Agent 读取顺序符合 L0 → L1 → L2 → L3 → L4 的分层规则
- [x] **LAYER-05**: layer-map 只含层级摘要（不含每个文件的完整路径），减少 token 消耗

### Spec Compilation

- [x] **SPEC-01**: INDEX.yaml 作为 feature 规格的唯一入口（单一真相源）
- [x] **SPEC-02**: INDEX.yaml 包含 feature_id、title、status、owners、summary、canonical_docs、consumer_agents、constraints、non_goals、execution_ready、depends_on、produces
- [x] **SPEC-03**: PRD.md 模板存在并包含背景、问题定义、用户目标、范围、非目标、约束、核心用户故事、验收摘要
- [x] **SPEC-04**: UX.md 模板存在并包含用户流程、屏幕边界、交互状态、空态/错误态
- [x] **SPEC-05**: STATES.yaml 模板存在并定义 machine-readable state model
- [x] **SPEC-06**: TASKGRAPH.yaml 模板存在并定义 tasks、depends_on、affects、done_when
- [x] **SPEC-07**: ACCEPTANCE.md 模板存在并用可验证语言定义验收标准
- [x] **SPEC-08**: Spec 编译触发机制：agent 检测到 INDEX.yaml 存在但 PRD.md 缺失 → 提示人类确认 → 进入编译
- [x] **SPEC-09**: execution_ready 字段控制是否允许进入实现（false = 禁止）
- [x] **SPEC-10**: Spec 依赖图可通过 validator 验证无环

### Validators

- [x] **VAL-01**: Schema validator — 所有 INDEX.yaml/frontmatter 符合 schema
- [x] **VAL-02**: Reference validator — 所有 instruction_refs 可解析，canonical_docs 路径存在
- [x] **VAL-03**: Traceability validator — PRD→UX→STATES→API→ACCEPTANCE→TESTPLAN→TASKGRAPH 链路完整
- [x] **VAL-04**: Public-safety validator — public/ 中不得引用 private 文件
- [x] **VAL-05**: Ownership validator — 每个 system/module 必须有 owner
- [x] **VAL-06**: Dependency validator — Spec 依赖图无环
- [x] **VAL-07**: Validators 在生成后和 CI 中运行

### Rust API Prototype

- [x] **RUST-01**: Cargo workspace 存在并配置正确
- [x] **RUST-02**: 基础 API 结构（src/、tests/、README.md、OWNERS.yaml、INTERFACE.md）
- [x] **RUST-03**: 系统注册到 systems.yaml
- [x] **RUST-04**: build + test 可运行

### TS Web Prototype

- [x] **TS-01**: package.json 存在并配置正确
- [x] **TS-02**: 基础 Web 结构（src/、tests/、README.md、OWNERS.yaml、INTERFACE.md）
- [x] **TS-03**: 系统注册到 systems.yaml
- [x] **TS-04**: build + test 可运行

### Public/Private Split

- [x] **SPLIT-01**: _myagents/public/ 目录存在
- [x] **SPLIT-02**: 每个文档 frontmatter 包含 visibility 字段（public/private）
- [x] **SPLIT-03**: Public-safety validator 可扫描 public/ 中的引用关系

### Agent Error Handling (from TODOS)

- [x] **ERR-01**: 定义 layer-map 格式错误时的 agent 处理行为（报错格式、人类提示方式、降级策略）
- [x] **ERR-02**: 定义 spec 编译缺字段时的 agent 处理行为
- [x] **ERR-03**: 定义读取顺序跳过 L0 时的拦截机制

### Read/Write Boundary (from TODOS)

- [x] **BOUND-01**: agents.yaml 定义每个 agent 角色的 reads/writes/forbidden 区域
- [x] **BOUND-02**: 运行时校验脚本可检查 agent 操作是否符合边界定义
- [x] **BOUND-03**: spec-compiler 不得修改 systems/*，implementer 不得修改 _myagents/specs/*

### Incremental Update (from TODOS)

- [x] **UPD-01**: 定义哪些 spec 变更触发哪些重新生成的规则
- [x] **UPD-02**: PRD 变更 → 重新生成 ACCEPTANCE
- [x] **UPD-03**: STATES 变更 → 重新生成 TASKGRAPH
- [x] **UPD-04**: 人工修改的文件标记为 human-modified，不自动覆盖

## v2 Requirements

Deferred to future release.

### oss-ship Profile

- **OSS-01**: oss-ship profile 存在并满足治理清单
- **OSS-02**: OSS_READINESS.md 检查清单存在
- **OSS-03**: Profile 切换验证（docs completeness、security model、public/private split）
- **OSS-04**: CONTRIBUTING.md、SECURITY.md、CODEOWNERS 存在

### Prompt Version Management

- **PROMPT-01**: Spec 中记录使用的 prompt 版本
- **PROMPT-02**: Validator 检查 prompt 版本一致性

### Multi-language Adapters

- **ADAPT-01**: Go adapter 实现
- **ADAPT-02**: Python adapter 实现
- **ADAPT-03**: Polyglot adapter 实现

### Template Product

- **TMPL-01**: Copier 模板配置（copier.yml）
- **TMPL-02**: Template 升级流程（copier update）
- **TMPL-03**: Golden diff 测试
- **TMPL-04**: Template 版本策略（semver）

## Out of Scope

| Feature | Reason |
|---------|--------|
| Bazel 集成 | 过度复杂，MVP 不需要 |
| 多级 profile | 两级足够，后续自然演进 |
| 运行时动态验证 | 先做静态分析 |
| 自动编译无人确认 | 人类必须参与关键判断 |
| 大量业务代码 demo | 模板产品不替代业务实现 |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| CTRL-01 | Phase 1 | Complete |
| CTRL-02 | Phase 1 | Complete |
| CTRL-03 | Phase 1 | Complete |
| CTRL-04 | Phase 1 | Complete |
| CTRL-05 | Phase 1 | Complete |
| LAYER-01 | Phase 2 | Planned |
| LAYER-02 | Phase 2 | Planned |
| LAYER-03 | Phase 2 | Planned |
| LAYER-04 | Phase 2 | Planned |
| LAYER-05 | Phase 2 | Planned |
| SPEC-01 | Phase 2 | Planned |
| SPEC-02 | Phase 2 | Planned |
| SPEC-03 | Phase 2 | Planned |
| SPEC-04 | Phase 2 | Planned |
| SPEC-05 | Phase 2 | Planned |
| SPEC-06 | Phase 2 | Planned |
| SPEC-07 | Phase 2 | Planned |
| SPEC-08 | Phase 4 | Complete |
| SPEC-09 | Phase 4 | Complete |
| SPEC-10 | Phase 4 | Complete |
| VAL-01 | Phase 4 | Complete |
| VAL-02 | Phase 4 | Complete |
| VAL-03 | Phase 4 | Complete |
| VAL-04 | Phase 5 | Complete |
| VAL-05 | Phase 5 | Complete |
| VAL-06 | Phase 4 | Complete |
| VAL-07 | Phase 4 | Complete |
| RUST-01 | Phase 3 | Complete |
| RUST-02 | Phase 3 | Complete |
| RUST-03 | Phase 3 | Complete |
| RUST-04 | Phase 3 | Complete |
| TS-01 | Phase 3 | Complete |
| TS-02 | Phase 3 | Complete |
| TS-03 | Phase 3 | Complete |
| TS-04 | Phase 3 | Complete |
| SPLIT-01 | Phase 5 | Complete |
| SPLIT-02 | Phase 5 | Complete |
| SPLIT-03 | Phase 5 | Complete |
| ERR-01 | Phase 4 | Complete |
| ERR-02 | Phase 4 | Complete |
| ERR-03 | Phase 4 | Complete |
| BOUND-01 | Phase 5 | Complete |
| BOUND-02 | Phase 5 | Complete |
| BOUND-03 | Phase 5 | Complete |
| UPD-01 | Phase 4 | Complete |
| UPD-02 | Phase 4 | Complete |
| UPD-03 | Phase 4 | Complete |
| UPD-04 | Phase 6 | Complete |

**Coverage:**
- v1 requirements: 36 total
- v1 requirements: 48 total
- Mapped to phases: 48
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-20*
*Last updated: 2026-03-20 after roadmap mapping*
