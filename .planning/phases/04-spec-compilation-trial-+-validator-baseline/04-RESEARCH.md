# Phase 4: Spec Compilation Trial + Validator Baseline - Research

**Researched:** 2026-03-20  
**Domain:** 规格编译触发、门控与基础校验器（schema/reference/traceability/dependency）  
**Confidence:** MEDIUM

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| SPEC-08 | INDEX 存在但 PRD 缺失时，先人类确认再编译 | 采用“Preflight Completeness Check + Human Confirm”两阶段触发流程；统一报错码与交互提示 |
| SPEC-09 | execution_ready 控制实现入口 | 在 `validate:gate` 中强制读取 INDEX.execution_ready，false 直接 fail（本地与 CI 同规则） |
| SPEC-10 | Spec 依赖图无环 | 使用 `@dagrejs/graphlib` 的 `alg.findCycles` / `isAcyclic` 校验 |
| VAL-01 | Schema validator | 使用 `ajv`（JSON Schema Draft 2020-12）+ 严格模式 |
| VAL-02 | Reference validator | 基于 `yaml` + `fast-glob` 做路径存在性/引用可解析校验 |
| VAL-03 | Traceability validator | 定义 PRD→UX→STATES→API→ACCEPTANCE→TESTPLAN→TASKGRAPH 的最小可验证链路规则 |
| VAL-06 | Dependency validator | 构图后检测环并输出环路径 |
| VAL-07 | 生成后与 CI 运行 | 本地 `npm --prefix tooling/spec-validator run validate:all`，CI job 执行同命令 |
| ERR-01 | layer-map 格式错误处理 | 统一错误格式（code/severity/file/path/hint），并定义 fail-fast/降级策略 |
| ERR-02 | spec 缺字段错误处理 | 缺失关键文档或字段时输出结构化错误，并在编译前请求人类确认 |
| ERR-03 | 跳过 L0 读取拦截 | preflight 记录并检查 read_order 证据（缺失即阻断） |
| UPD-01 | 变更触发再生成规则 | 定义文件级触发表与 deterministic 影响范围 |
| UPD-02 | PRD 变更触发 ACCEPTANCE | 在增量规则中固化 `PRD.md -> ACCEPTANCE.md` |
| UPD-03 | STATES 变更触发 TASKGRAPH | 在增量规则中固化 `STATES.yaml -> TASKGRAPH.yaml` |
</phase_requirements>

## Summary

Phase 4 的关键不是“写多少脚本”，而是建立一条可验证、可拦截、可预测的规格编译与校验闭环：**先 preflight（完整性+读取顺序+门控）→ 再编译（需人类确认）→ 再 validate（schema/reference/traceability/dependency）→ 最后 gate 到实现阶段**。这与当前仓库的 canonical-first、schema-before-prose、control/execution separation 完全一致。

基于现有仓库事实（TS 侧已用 npm + vitest，Rust 侧独立 cargo，`tooling/` 为执行面 canonical root），Phase 4 最稳妥的实现是：在 `tooling/spec-validator/` 建立一个独立 Node CLI 工具链，用 `ajv + yaml + fast-glob + @dagrejs/graphlib` 完成核心校验。这样可以快速迭代且便于 CI 统一运行，不会污染 Rust/TS 业务系统边界。

增量更新规则建议采用**显式依赖映射表**（而非启发式猜测），保证 PRD/STATES 修改后的再生成范围可预测、可审计、可测试。异常处理统一采用结构化错误对象，并在 CI 同步输出 GitHub Actions annotation，确保本地与 CI 观感一致。

**Primary recommendation:** 使用 Node CLI（`tooling/spec-validator`）实现 preflight+compile-gate+validators 一体化入口，先落地统一错误格式与 deterministic 增量规则，再接入 CI。

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| ajv | 8.18.0 (npm, modified: 2026-02-20) | JSON Schema 校验（INDEX/frontmatter/spec docs） | 生态事实标准，支持严格模式与 schema 自校验 |
| yaml (eemeli) | 2.8.2 (npm, modified: 2026-02-13) | YAML 解析、错误与位置信息处理 | 可读 `errors/warnings`，适合结构化报错 |
| @dagrejs/graphlib | 4.0.1 (npm, modified: 2026-03-08) | Spec 依赖图建模与无环校验 | 内建 `findCycles/isAcyclic`，避免手写图算法 |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| fast-glob | 3.3.3 (npm, modified: 2025-01-05) | 扫描 specs/ 与控制面文档 | 批量发现 INDEX/子文档、支持 ignore 与绝对路径 |
| Node.js fs/path (built-in) | Node 20.x（建议） | 文件 IO、路径规范化 | 控制依赖规模，配合 CI 默认环境 |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| ajv | zod/custom validator | zod 更偏 TS runtime schema；对 JSON Schema 互操作与标准化输出不如 ajv 直接 |
| graphlib | 手写 DFS 环检测 | 手写容易遗漏多环与可读性差；维护成本高 |
| yaml(eemeli) | js-yaml | js-yaml 常用但错误定位与文档模型能力相对弱 |

**Installation:**
```bash
npm --prefix tooling/spec-validator install ajv@8.18.0 yaml@2.8.2 @dagrejs/graphlib@4.0.1 fast-glob@3.3.3
```

**Version verification:**
- `npm view ajv version time.modified` → 8.18.0 / 2026-02-20
- `npm view yaml version time.modified` → 2.8.2 / 2026-02-13
- `npm view @dagrejs/graphlib version time.modified` → 4.0.1 / 2026-03-08
- `npm view fast-glob version time.modified` → 3.3.3 / 2025-01-05

## Architecture Patterns

### Recommended Project Structure
```
tooling/
└── spec-validator/
    ├── package.json            # validate scripts + bin
    ├── src/
    │   ├── cli.ts              # 单入口：preflight/compile/validate
    │   ├── validators/
    │   │   ├── schema.ts
    │   │   ├── reference.ts
    │   │   ├── traceability.ts
    │   │   └── dependency.ts
    │   ├── rules/
    │   │   └── incremental.ts  # PRD->ACCEPTANCE, STATES->TASKGRAPH
    │   ├── errors/
    │   │   └── format.ts       # 统一错误模型
    │   └── io/
    │       └── load.ts         # 文件发现/解析/缓存
    └── tests/
        ├── fixtures/
        ├── validators.test.ts
        └── incremental.test.ts
```

### Pattern 1: Preflight Gate Before Compilation
**What:** 编译前先验证“入口完整性 + L0读取证据 + execution_ready + 缺失文档确认”。  
**When to use:** 任何 `INDEX.yaml` 被检测到且准备进入 spec 编译/实现流时。  
**Example:**
```typescript
// Source: repo requirement + phase goal (SPEC-08, SPEC-09, ERR-03)
if (!hasReadL0Evidence()) {
  fail("ERR-READ-ORDER-L0", "L0 未读取，禁止继续");
}

if (index.execution_ready !== true) {
  fail("SPEC-EXECUTION-NOT-READY", "execution_ready=false，禁止进入实现阶段");
}

const missing = requiredDocs.filter((p) => !exists(p));
if (missing.length > 0) {
  requestHumanConfirm({ code: "SPEC-COMPILE-MISSING-DOCS", missing });
}
```

### Pattern 2: Structured Error Envelope (Local + CI Unified)
**What:** 所有错误输出统一 JSON 结构；CI 同时输出 annotation。  
**When to use:** layer-map、schema、reference、traceability、dependency 任一失败。  
**Example:**
```typescript
// Source: GitHub Actions workflow command docs (::error)
type ValidationError = {
  code: string;              // e.g. ERR-LAYERMAP-SCHEMA
  severity: "error" | "warn";
  message: string;
  file?: string;
  line?: number;
  column?: number;
  hint?: string;
  requirement_ids?: string[];
};
```

### Pattern 3: Deterministic Incremental Regeneration Matrix
**What:** 使用显式规则表决定再生成范围，不做“智能猜测”。  
**When to use:** spec 文档变更后触发再编译。  
**Example:**
```typescript
// Source: REQUIREMENTS.md (UPD-01/02/03)
const REGEN_RULES = {
  "PRD.md": ["ACCEPTANCE.md"],
  "STATES.yaml": ["TASKGRAPH.yaml"],
};
```

### Anti-Patterns to Avoid
- **把 README 当 canonical 规格源:** 违反 Canonical First，导致 traceability 漂移。  
- **validator 与编译逻辑混成一坨脚本:** 难测、难定位错误、难做增量策略。  
- **仅在 CI 才校验:** 本地反馈慢，PR 才发现错误，修复成本高。

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Schema 校验 | 手写 if/else 字段检查器 | ajv | draft/required/additionalProperties/strict 行为复杂，手写易漏 |
| YAML 解析与错误定位 | 正则拆行解析 YAML | yaml(eemeli) | YAML 边界情况多；库内置 errors/warnings/line 支持 |
| 依赖环检测 | 手写 DFS/Tarjan | graphlib.findCycles | 成熟算法实现可直接给出环节点集合 |
| 文件扫描 | 手写递归遍历 + ignore | fast-glob | 跨平台路径/忽略规则/性能更稳 |

**Key insight:** 这个 phase 的价值在“规范化治理闭环”，不是在基础算法/解析器上重新造轮子。

## Common Pitfalls

### Pitfall 1: 配置作用域混淆（相对路径基准错）
**What goes wrong:** `canonical_docs` 相对路径按错误 cwd 解析，误报“文件不存在”。  
**Why it happens:** 以进程 cwd 而不是 `INDEX.yaml` 所在目录做解析基准。  
**How to avoid:** 统一 `resolve(indexDir, relativePath)`；输出 resolved path。  
**Warning signs:** 本地通过、CI 失败或反之；同一 spec 在不同目录运行结果不一致。

### Pitfall 2: YAML 解析告警被忽略
**What goes wrong:** parse 有 warnings/errors 但流程继续，后续 validator 结果失真。  
**Why it happens:** 未显式检查 `Document.errors/warnings`。  
**How to avoid:** parse 后强制检查 errors；warnings 默认记录并在 strict 模式升级为 error。  
**Warning signs:** 字段“存在但读不到”、类型异常却未早期失败。

### Pitfall 3: 依赖图只做“是否有边”不做“是否成环”
**What goes wrong:** `depends_on` 合法但形成环，执行顺序不可解。  
**Why it happens:** 只校验引用存在，未跑环检测。  
**How to avoid:** 始终运行 `isAcyclic` + `findCycles` 并打印环路径。  
**Warning signs:** 任务执行卡住、拓扑排序异常。

### Pitfall 4: 错误输出不统一
**What goes wrong:** 本地日志、人类提示、CI 注解格式不一致，排错成本高。  
**Why it happens:** 每个 validator 自定义输出。  
**How to avoid:** 统一错误 envelope + formatter，CI 只做渲染适配。  
**Warning signs:** 同一错误在不同环境描述不一致。

## Code Examples

Verified patterns from official sources:

### Ajv strict schema validation
```typescript
// Source: https://github.com/ajv-validator/ajv/blob/master/docs/options.md
import Ajv from "ajv";

const ajv = new Ajv({
  strict: true,
  allErrors: true,
  validateSchema: true,
});

const valid = ajv.validate(schema, data);
if (!valid) console.error(ajv.errors);
```

### YAML parse with error collection
```typescript
// Source: https://github.com/eemeli/yaml/blob/main/docs/04_documents.md
import { parseDocument, LineCounter } from "yaml";

const lc = new LineCounter();
const doc = parseDocument(text, { lineCounter: lc, prettyErrors: true });
if (doc.errors.length) {
  // map to unified ValidationError
}
```

### Dependency cycle detection
```typescript
// Source: https://github.com/dagrejs/graphlib/wiki/API-Reference
import { Graph, alg } from "@dagrejs/graphlib";

const g = new Graph({ directed: true });
edges.forEach(([from, to]) => g.setEdge(from, to));

if (!alg.isAcyclic(g)) {
  const cycles = alg.findCycles(g);
  throw new Error(`Dependency cycles: ${JSON.stringify(cycles)}`);
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| 手写字段判断 + 文本日志 | JSON Schema + 结构化错误 | 近年 CI/平台化治理常态化 | 规则可复用，可 machine-readable |
| 仅发布后发现结构错误 | 本地 + CI 双通道校验 | DevEx/Shift-left 普及后 | 错误前移，返工降低 |
| 全量重编译 | 增量规则驱动再生成 | 大型规格库实践沉淀 | 可预测、可审计、减少覆盖风险 |

**Deprecated/outdated:**
- “静默补全缺失 spec 并继续实现”：与本仓库“人类必须参与关键判断”冲突，应废弃。

## Open Questions

1. **编译触发的人类确认交互渠道是什么？（CLI prompt / PR comment / issue check）**
   - What we know: 必须“先人类确认再编译”（SPEC-08）。
   - What's unclear: 具体交互载体尚未在仓库内标准化。
   - Recommendation: Phase 4 先落地 CLI `--require-confirm` + 非交互 CI `--confirm=false` fail；后续再扩展 PR bot。

2. **L0 已读取证据如何记录最稳？**
   - What we know: 跳过 L0 必须可拦截（ERR-03）。
   - What's unclear: 由 agent runtime 注入证据，还是由 validator 自检读取链路。
   - Recommendation: 先采用“validator 启动时强制读取并记录 L0 文件哈希”，作为可审计最小实现。

3. **Traceability 链的最小硬约束粒度**
   - What we know: 需要链路完整性（VAL-03）。
   - What's unclear: 是文件存在级、章节锚点级，还是 requirement-id 级。
   - Recommendation: Phase 4 先做文件级 + 锚点级；REQ-ID 级在后续 phase 增强。

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 3.2.4（已有于 `systems/ts-web`）；Rust test harness（已有于 `systems/rust-api`） |
| Config file | none — see Wave 0 |
| Quick run command | `npm --prefix tooling/spec-validator test -- --run` |
| Full suite command | `npm --prefix tooling/spec-validator run validate:all && npm --prefix systems/ts-web test && cargo test --manifest-path systems/rust-api/Cargo.toml` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| SPEC-08 | INDEX 存在且关键文档缺失时触发 human confirm | integration | `npm --prefix tooling/spec-validator test -- spec-08` | ❌ Wave 0 |
| SPEC-09 | execution_ready=false 阻断实现 | unit | `npm --prefix tooling/spec-validator test -- spec-09` | ❌ Wave 0 |
| SPEC-10 | spec 依赖图无环 | unit | `npm --prefix tooling/spec-validator test -- spec-10` | ❌ Wave 0 |
| VAL-01 | schema 校验 INDEX/frontmatter | unit | `npm --prefix tooling/spec-validator test -- val-01` | ❌ Wave 0 |
| VAL-02 | 引用可解析且 canonical_docs 路径存在 | unit | `npm --prefix tooling/spec-validator test -- val-02` | ❌ Wave 0 |
| VAL-03 | traceability 链路完整 | integration | `npm --prefix tooling/spec-validator test -- val-03` | ❌ Wave 0 |
| VAL-06 | dependency validator 环检测 | unit | `npm --prefix tooling/spec-validator test -- val-06` | ❌ Wave 0 |
| VAL-07 | 本地/CI 同步运行 validators | smoke | `npm --prefix tooling/spec-validator run validate:all` | ❌ Wave 0 |
| ERR-01 | layer-map 错误统一报错格式 | unit | `npm --prefix tooling/spec-validator test -- err-01` | ❌ Wave 0 |
| ERR-02 | spec 缺字段统一报错格式 | unit | `npm --prefix tooling/spec-validator test -- err-02` | ❌ Wave 0 |
| ERR-03 | 跳过 L0 读取被拦截 | integration | `npm --prefix tooling/spec-validator test -- err-03` | ❌ Wave 0 |
| UPD-01 | 变更→再生成规则可预测 | unit | `npm --prefix tooling/spec-validator test -- upd-01` | ❌ Wave 0 |
| UPD-02 | PRD 变更触发 ACCEPTANCE | unit | `npm --prefix tooling/spec-validator test -- upd-02` | ❌ Wave 0 |
| UPD-03 | STATES 变更触发 TASKGRAPH | unit | `npm --prefix tooling/spec-validator test -- upd-03` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `npm --prefix tooling/spec-validator test -- --run`
- **Per wave merge:** `npm --prefix tooling/spec-validator run validate:all`
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `tooling/spec-validator/package.json` — scripts: `validate:all`, `test`, `build`
- [ ] `tooling/spec-validator/tests/validators.test.ts` — covers VAL-01/02/03/06
- [ ] `tooling/spec-validator/tests/gates.test.ts` — covers SPEC-08/09 + ERR-03
- [ ] `tooling/spec-validator/tests/incremental.test.ts` — covers UPD-01/02/03
- [ ] `tooling/spec-validator/src/errors/format.ts` — unified error envelope
- [ ] Framework install: `npm --prefix tooling/spec-validator install -D typescript vitest @types/node`

## Sources

### Primary (HIGH confidence)
- /ajv-validator/ajv - strict mode, allErrors, validateSchema options (docs/options.md, api.md)
  - https://github.com/ajv-validator/ajv/blob/master/docs/options.md
  - https://github.com/ajv-validator/ajv/blob/master/docs/api.md
- /eemeli/yaml - parseDocument errors/warnings, lineCounter, parse options
  - https://github.com/eemeli/yaml/blob/main/docs/04_documents.md
  - https://github.com/eemeli/yaml/blob/main/docs/03_options.md
- /dagrejs/graphlib - cycle detection (`findCycles`, `isAcyclic`)
  - https://github.com/dagrejs/graphlib/wiki/API-Reference
- /json-schema-org/json-schema-spec - required/additionalProperties object validation semantics
  - https://github.com/json-schema-org/json-schema-spec/blob/main/specs/jsonschema-validation.md
  - https://github.com/json-schema-org/json-schema-spec/blob/main/specs/jsonschema-core.md
- /websites/github_en_actions - workflow syntax + `::error` annotation
  - https://docs.github.com/en/actions/automating-builds-and-tests/building-and-testing-nodejs
  - https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/workflow-commands-for-github-actions
- npm registry version checks (command evidence)
  - `npm view ajv version time.modified`
  - `npm view yaml version time.modified`
  - `npm view @dagrejs/graphlib version time.modified`
  - `npm view fast-glob version time.modified`

### Secondary (MEDIUM confidence)
- 仓库现状文档：`STATE.md`, `ROADMAP.md`, `REQUIREMENTS.md`, `AGENTS.md`, `_myagents/*`（用于约束与落地路径）

### Tertiary (LOW confidence)
- None

## Metadata

**Confidence breakdown:**
- Standard stack: **HIGH** - 关键能力均有官方文档 + npm registry 版本验证
- Architecture: **MEDIUM** - 流程设计与错误模型为工程决策，需在 Phase 4 首次实现中验证
- Pitfalls: **MEDIUM** - 一部分来自仓库约束与工程经验，虽合理但需通过测试固化

**Research date:** 2026-03-20  
**Valid until:** 2026-04-19
