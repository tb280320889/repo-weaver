# Phase 03: Validation Strategy

**Created:** 2026-03-20
**Phase:** 03-adapter-+-execution-prototype

## Test Suites

### Dimension 1: Schema
- [ ] Cargo.toml 包含必需字段: `[package]`, `name`, `version`, `edition`
- [ ] package.json 包含必需字段: `name`, `version`, `scripts`
- [ ] systems.yaml 包含 `rust-api` 和 `ts-web` 条目

### Dimension 2: Reference
- [ ] systems.yaml 中 `path` 字段指向实际存在的目录
- [ ] README.md 中的命令与实际可执行命令一致
- [ ] INTERFACE.md 中的 entry point 路径存在

### Dimension 3: Traceability
- [ ] RUST-01 → 03-01 Cargo.toml
- [ ] RUST-02 → 03-01 src/lib.rs + tests/ + README + OWNERS + INTERFACE
- [ ] RUST-03 → 03-03 systems.yaml
- [ ] RUST-04 → 03-01 cargo build + cargo test
- [ ] TS-01 → 03-02 package.json
- [ ] TS-02 → 03-02 src/ + tests/ + README + OWNERS + INTERFACE
- [ ] TS-03 → 03-03 systems.yaml
- [ ] TS-04 → 03-02 npm run build + npm test

### Dimension 4: Regression
- [ ] Phase 1 控制面文件未被修改
- [ ] Phase 2 spec-templates 未被修改
- [ ] AGENTS.md 中的 agent 角色定义未被破坏

### Dimension 5: Performance
- [ ] cargo build 完成时间 < 60s（最小依赖）
- [ ] npm run build 完成时间 < 30s（最小依赖）

### Dimension 6: Security
- [ ] 无硬编码密钥或 token
- [ ] OWNERS.yaml 不包含真实个人信息

### Dimension 7: UX (N/A — no UI)

### Dimension 8: Nyquist
- [ ] `cargo build --manifest-path systems/rust-api/Cargo.toml` exit 0
- [ ] `cargo test --manifest-path systems/rust-api/Cargo.toml` exit 0
- [ ] `npm run build` in systems/ts-web exit 0
- [ ] `npm test` in systems/ts-web exit 0
- [ ] systems.yaml 文件存在且语法有效
- [ ] OWNERS.yaml 存在于每个系统目录
- [ ] INTERFACE.md 存在于每个系统目录

## Automated Checks

```bash
# Rust
cargo build --manifest-path systems/rust-api/Cargo.toml
cargo test --manifest-path systems/rust-api/Cargo.toml

# TS
cd systems/ts-web && npm run build && npm test

# Structure
test -f systems.yaml && echo "OK"
test -f systems/rust-api/OWNERS.yaml && echo "OK"
test -f systems/ts-web/OWNERS.yaml && echo "OK"
```
