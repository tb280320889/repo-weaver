# Phase 3 Research: Adapter + Execution Prototype

**Researched:** 2026-03-20

## RESEARCH COMPLETE

## Domain Analysis

Phase 3 creates the first execution-plane systems in `systems/` — proving that the control plane (Phase 1-2) can govern real code, not just documents.

### Rust API System

**Minimal Cargo workspace structure:**
```
systems/rust-api/
├── Cargo.toml          # workspace root
├── src/
│   └── lib.rs          # minimal API entry
├── tests/
│   └── integration.rs  # basic test
├── README.md
├── OWNERS.yaml         # ownership metadata
└── INTERFACE.md        # public API contract
```

**Cargo.toml requirements:**
- `[package]` with name, version, edition = "2021"
- Minimal dependencies (no frameworks needed for prototype)
- `[dev-dependencies]` for test harness

**Verification:** `cargo build && cargo test` must succeed independently.

### TS Web System

**Minimal package structure:**
```
systems/ts-web/
├── package.json        # project config
├── tsconfig.json       # TypeScript config
├── src/
│   └── index.ts        # minimal web entry
├── tests/
│   └── index.test.ts   # basic test
├── README.md
├── OWNERS.yaml
└── INTERFACE.md
```

**package.json requirements:**
- name, version, scripts (build, test)
- typescript as devDependency
- vitest or jest for testing

**Verification:** `npm run build && npm test` must succeed independently.

### systems.yaml

Register both systems at repo root:
```yaml
systems:
  rust-api:
    path: systems/rust-api
    language: rust
    build: cargo build
    test: cargo test
    owner: TBD
  ts-web:
    path: systems/ts-web
    language: typescript
    build: npm run build
    test: npm test
    owner: TBD
```

### OWNERS.yaml Format
```yaml
owners:
  - role: maintainer
    name: TBD
    contact: TBD
```

### INTERFACE.md Format
```markdown
# INTERFACE: {system-name}

## Public API
- Entry point: {path}
- Build: {command}
- Test: {command}

## Dependencies
- Internal: none
- External: {list}
```

### Native Toolchain Independence
- Rust: `cargo build` / `cargo test` — no npm involvement
- TS: `npm run build` / `npm test` — no cargo involvement
- Each system's README documents its own toolchain
- No shared build script — validates "native toolchain first" principle

## Technical Decisions

1. **No framework dependency** — prototype is structural, not functional
2. **Systems at repo root `systems/`** — matches AGENTS.md canonical_roots
3. **Each system self-contained** — no cross-system imports at prototype stage
4. **OWNERS.yaml required** — satisfies ownership validation concept

## Risks

- Rust toolchain may not be installed — need fallback instructions
- TS toolchain assumed (node/npm) — more universally available
- systems.yaml format not yet defined — may need schema in Phase 4

## Validation Architecture

Tests to verify:
- `cargo build` succeeds in systems/rust-api
- `cargo test` succeeds in systems/rust-api
- `npm run build` succeeds in systems/ts-web
- `npm test` succeeds in systems/ts-web
- systems.yaml references both systems
- OWNERS.yaml exists in each system
- INTERFACE.md exists in each system
