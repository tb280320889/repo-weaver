---
visibility: public
layer: L1
doc_type: public-index
schema_version: 1
status: approved
canonical: true
---

# Public Surface

本目录是仓库唯一可安全对外暴露的面（public surface）。

## 用途

- **公开路线图**：对外展示项目阶段、目标与完成状态，不含内部策略细节。
- **系统 README 投影**：各子系统的公开说明文档。
- **贡献者指南**（未来）：面向外部贡献者的协作指引。

## 安全约束

- 本目录下的文档**不得引用** `_myagents/registry/`、`_myagents/prompts/`、`_myagents/specs/` 等内部路径。
- 所有内容必须可安全公开，不含内部裁决逻辑、未发布策略或敏感配置。
- 维护者可从本目录内容判断哪些信息已对外暴露。
