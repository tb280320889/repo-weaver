# rust-api

最小 Rust API 原型，遵循 native toolchain first。

## Build

- `cargo build`
- `cargo build --manifest-path systems/rust-api/Cargo.toml`

从仓库根目录执行时，使用 `--manifest-path` 指向本子系统。

## Test

- `cargo test`
- `cargo test --manifest-path systems/rust-api/Cargo.toml`

## Toolchain Boundary

仅使用 Cargo。无需 npm/pnpm/yarn。
