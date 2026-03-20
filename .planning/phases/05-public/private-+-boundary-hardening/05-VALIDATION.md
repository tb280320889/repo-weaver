# Phase 05: Validation Strategy

**Created:** 2026-03-20
**Phase:** 05-public/private-+-boundary-hardening

## Test Suites

### Dimension 1: Schema
- [ ] 所有 frontmatter 包含 visibility 字段 (public/private)

### Dimension 2: Reference
- [ ] _myagents/public/ 中无 private 文件路径引用

### Dimension 3: Traceability
- [ ] SPLIT-01 → _myagents/public/ 存在
- [ ] SPLIT-02 → 所有文档有 visibility 字段
- [ ] SPLIT-03 → public-safety validator 可运行
- [ ] BOUND-01 → agents.yaml reads/writes/forbidden 完整
- [ ] BOUND-02 → boundary checker 可运行
- [ ] BOUND-03 → spec-compiler/implementer 互斥规则可验证
- [ ] VAL-04 → public-safety validator 输出结构化错误
- [ ] VAL-05 → ownership validator 输出结构化错误

### Dimension 8: Nyquist
- [ ] `node tooling/spec-validator/index.js validate:public-safety` exit 0
- [ ] `node tooling/spec-validator/index.js validate:ownership` exit 0
- [ ] `node tooling/spec-validator/index.js validate:boundary` exit 0
- [ ] 所有 _myagents/ 文档 grep visibility 有输出
