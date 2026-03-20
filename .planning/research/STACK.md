# Stack Research: repo-weaver

**Researched:** 2026-03-20
**Confidence:** MEDIUM-HIGH

## Executive Summary

repo-weaver 是一个框架无关的 AI-First Monorepo Blueprint 系统，核心需求是：
1. 模板生成与升级（跨语言支持）
2. YAML/Schema 验证（JSON Schema 作为 canonical）
3. Monorepo 编排（多语言原生工具链保留）
4. 文档引擎抽象（可替换渲染层）
5. CI/CD 集成（验证、发布、升级）

## Recommended Stack

### Template Generation

| Tool | Version | Use Case | Confidence |
|------|---------|----------|------------|
| **Copier** | 9.x | 主力模板生成器，支持 update 命令和 answers 文件 | HIGH |
| Cookiecutter | 2.x | 备选，无 update 路径 | MEDIUM |

**Why Copier:**
- 支持 `copier update` — 项目可以从模板升级
- answers 文件记录用户选择，支持增量更新
- YAML 配置，易于 AI 消费
- Python 生态，与现有工具链兼容

**What NOT to use:**
- Bazel — 过度复杂，MVP 不需要
- Cookiecutter — 无 update 路径，不适合模板产品

### YAML/Schema Validation

| Language | Library | Version | Purpose |
|----------|---------|---------|---------|
| TS/JS | **Ajv** | 8.18+ | JSON Schema 验证 |
| Python | **Pydantic** | 2.12+ | 数据验证 + JSON Schema |
| Python | **jsonschema** | 4.26+ | 纯 JSON Schema 验证 |
| Rust | **jsonschema** | 0.33+ | JSON Schema 验证 |
| Rust | **serde_yaml** | 0.9+ | YAML 解析 |
| Go | **go-yaml** | v3 | YAML 解析 |
| Go | **santhosh-tekuri/jsonschema** | v6.0+ | JSON Schema 验证 |

**Canonical format:** JSON Schema（所有语言的 validator 都支持）
**YAML 解析:** 各语言原生库（serde_yaml, go-yaml, PyYAML/ruamel.yaml, js-yaml）

### Monorepo Orchestrator

| Tool | Support | Use Case |
|------|---------|----------|
| **moon** | 推荐 | 多语言任务编排、缓存、项目图 |
| nx | 备选 | JS/TS 为主，多语言支持有限 |
| turbo | 不推荐 | JS/TS 专注，不适合多语言 |

**Why moon:**
- 语言无关的任务编排
- 内置缓存
- 项目图和任务图
- 适合 polyglot monorepo

**What NOT to use:**
- turbo — JS/TS 专注，不适合 Rust + TS 组合
- Bazel — 过度复杂

### Docs Engines

| Engine | Versioning | Search | i18n | Use Case |
|--------|------------|--------|------|----------|
| **VitePress** | partial | yes | yes | 推荐，Vue 生态 |
| Docusaurus | full | yes | yes | React 生态，重 |
| MkDocs | plugin | yes | plugin | Python 项目 |
| mdBook | no | yes | plugin | Rust 项目 |
| Zola | no | yes | yes | 静态站点，轻量 |

**Strategy:** 抽象 docs adapter，不绑定单一引擎

### CI/CD

| Platform | Use Case |
|----------|----------|
| **GitHub Actions** | 默认 CI/CD |
| GitLab CI | 备选 |

**Patterns:**
- Schema validation on commit
- Traceability check on PR
- Profile completeness on release
- Template diff on upgrade

## Gaps & Assumptions

- **Gap:** Rust jsonschema crate 版本需验证（可能不是最新）
- **Gap:** Go jsonschema 库的 YAML 支持需要验证
- **Assumption:** JSON Schema 作为 canonical 验证格式
- **Assumption:** Copier 作为主力模板生成器

## Confidence

| Area | Level | Reason |
|------|-------|--------|
| Template generation | HIGH | Copier 是 Python 生态标准，有成熟文档 |
| Schema validation | MEDIUM-HIGH | JSON Schema 是标准，各语言实现成熟 |
| Monorepo orchestrator | MEDIUM | moon 相对新，但设计优秀 |
| Docs engines | HIGH | 各引擎有成熟文档 |
| CI/CD | HIGH | GitHub Actions 是标准 |

## Recommended Primary Stack

- **Template:** Copier (Python)
- **Validation:** JSON Schema + language-specific validators
- **Orchestrator:** moon (optional)
- **Docs:** VitePress (default), abstract adapter
- **CI:** GitHub Actions
- **Languages:** Rust + TS (MVP prototype)
