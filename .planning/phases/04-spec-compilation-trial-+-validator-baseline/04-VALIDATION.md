# Phase 04: Validation Strategy

**Created:** 2026-03-20
**Phase:** 04-spec-compilation-trial-+-validator-baseline

## Test Suites

### Dimension 1: Schema
- [ ] Validator 可检测 INDEX.yaml frontmatter 缺字段
- [ ] Validator 可检测 PRD.md frontmatter 缺字段
- [ ] Validator 输出结构化错误（code/file/line/hint）

### Dimension 2: Reference
- [ ] Validator 可检测 canonical_docs 路径不存在
- [ ] Validator 可检测 instruction_refs 不可解析
- [ ] Validator 可检测 key_links 目标文件不存在

### Dimension 3: Traceability
- [ ] PRD.md → ACCEPTANCE.md 链路可验证
- [ ] STATES.yaml → TASKGRAPH.yaml 链路可验证
- [ ] 需求 ID 在 trace 中完整映射

### Dimension 4: Regression
- [ ] Phase 1-3 工件未被破坏
- [ ] 现有 systems.yaml 仍然有效

### Dimension 5: Performance
- [ ] 全量 validator 执行 < 10s

### Dimension 6: Security
- [ ] 无硬编码路径泄露

### Dimension 7: UX (N/A — CLI tooling)

### Dimension 8: Nyquist
- [ ] `node tooling/spec-validator/index.js schema _myagents/spec-templates/` exit 0
- [ ] `node tooling/spec-validator/index.js reference _myagents/spec-templates/` exit 0
- [ ] `node tooling/spec-validator/index.js trace .planning/phases/04-*/` exit 0
- [ ] execution_ready=false 时 validator 报错并 exit 1
- [ ] 错误输出包含 code/file/line/hint 结构

## Automated Checks

```bash
# Schema validation
node tooling/spec-validator/index.js schema _myagents/spec-templates/

# Reference validation
node tooling/spec-validator/index.js reference _myagents/spec-templates/

# Execution ready gate
node tooling/spec-validator/index.js gate .planning/phases/04-*/
```
