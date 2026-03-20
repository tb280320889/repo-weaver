# Spec Validator Error Model

统一错误对象用于 schema/reference/dependency 三类校验输出。

## 结构

```ts
type ValidationError = {
  code: string;
  severity: "error" | "warn";
  message: string;
  file?: string;
  line?: number;
  column?: number;
  hint?: string;
  requirement_ids?: string[];
};
```

## 错误分类（Wave 1）

- `ERR-LAYERMAP-SCHEMA`：`_myagents/layer-map.yaml` 不满足 schema
- `ERR-SPEC-SCHEMA`：`_myagents/specs/*/INDEX.yaml` 缺失必填字段
- `ERR-REFERENCE-NOT-FOUND`：`canonical_docs` 路径不存在
- `ERR-REFERENCE-UNRESOLVED`：`instruction_refs` 无法解析
- `ERR-SPEC-DEPENDENCY-CYCLE`：`depends_on` 构成环依赖

## 渲染要求

- CLI 必须保持结构化对象为真相源。
- 文本输出仅作为人类可读投影，不得替代结构化字段。
