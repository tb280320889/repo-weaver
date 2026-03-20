# Features Research: repo-weaver

**Researched:** 2026-03-20
**Confidence:** HIGH

## Executive Summary

repo-weaver 的功能分为三类：Table Stakes（必须有）、Differentiators（竞争优势）、Anti-features（故意不做）。

## Feature Categories

### 1. Agent Consumption（核心差异化）

**Table Stakes:**
- AGENTS.md 作为 agent 入口文件
- 明确的读取顺序定义
- 基础 frontmatter schema

**Differentiators:**
- **L0-L4 分层加载** — 解决 token 消耗爆炸问题
- **layer-map.yaml + frontmatter 混合方案** — 兼顾入口清晰和自声明
- **instruction_refs URI scheme** — prompt:// 协议解析
- **渐进式披露** — agent 按需加载，不一次性读全仓

**Anti-features:**
- 不做全仓扫描 — 违背分层设计初衷
- 不做 prompt 内嵌文档 — 无法统一升级

### 2. Spec Compilation（核心创新）

**Table Stakes:**
- INDEX.yaml 作为 spec 入口
- 基础 PRD/UX/STATES/TASKGRAPH 结构

**Differentiators:**
- **Spec Compilation Model** — 从模板编译成项目专属规格
- **execution_ready 约束** — 禁止未准备好的 spec 进入实现
- **编译触发检测** — agent 检测缺失 → 人类确认 → 编译
- **INDEX.yaml 单一真相源** — status/owners 不重复定义
- **依赖图验证** — TASKGRAPH 定义依赖，validator 检查无环

**Anti-features:**
- 不做静态模板生成 — 缺少 agent 约束和 traceability
- 不做自动编译无人确认 — 人类必须参与关键判断

### 3. Profile System

**Table Stakes:**
- bootstrap profile 基础文件清单
- 基础治理规则

**Differentiators:**
- **两级 profile（bootstrap/oss-ship）** — 治理等级显式切换
- **OSS_READINESS 检查** — 切换前验证完整
- **profile 不是模板版本** — 而是治理等级

**Anti-features:**
- 不做多级 profile（MVP）— 后续在正确框架内自然演进
- 不做 profile 自动升级 — 需要人类确认

### 4. Validators（质量保障）

**Table Stakes:**
- Schema validation（INDEX.yaml/frontmatter）
- Reference validation（instruction_refs/canonical_docs）

**Differentiators:**
- **7 类 validator 全覆盖** — schema/reference/traceability/profile/public-safety/docs-completeness/ownership
- **生成后 + CI + 升级前 + 发布前** — 全时机验证
- **Public-safety validator** — 防止 public/ 引用 private 文件
- **Traceability validator** — PRD→UX→STATES→API→ACCEPTANCE→TESTPLAN→TASKGRAPH 链路完整

**Anti-features:**
- 不做运行时动态验证（MVP）— 先做静态分析
- 不做模糊验证 — 必须精确匹配 schema

### 5. Public/Private Split

**Table Stakes:**
- public/ 目录存在
- visibility 字段定义

**Differentiators:**
- **Day-1 完整实现** — 不是开源前再做
- **静态引用扫描** — 自动检测 public/ 中的 private 引用
- **docs-map 不暴露 internal-only** — 完整的可见性控制

**Anti-features:**
- 不做复杂 overlay 机制（MVP）— 先用最小版本

### 6. Template Generation & Upgrade

**Table Stakes:**
- 基础骨架生成
- 基础配置文件生成

**Differentiators:**
- **Copier update 支持** — 项目可以从模板升级
- **answers 文件记录** — 用户选择可追踪
- **增量更新规则** — 哪些变更触发哪些重新生成
- **human-modified 标记** — 保留人工修改

**Anti-features:**
- 不做自动升级无人确认 — 需要人类审阅差异
- 不做大量业务代码 demo — 模板产品不替代业务实现

## Feature Dependencies

```
AGENTS.md (入口)
    ├─ L0-L4 分层加载
    │   ├─ layer-map.yaml
    │   └─ frontmatter layer 字段
    ├─ Spec Compilation
    │   ├─ INDEX.yaml
    │   ├─ PRD/UX/STATES/TASKGRAPH
    │   └─ execution_ready 约束
    ├─ Profile System
    │   ├─ bootstrap
    │   └─ oss-ship (future)
    ├─ Validators
    │   ├─ schema
    │   ├─ reference
    │   ├─ traceability
    │   └─ public-safety
    └─ Public/Private Split
        ├─ visibility 字段
        └─ 静态引用扫描
```

## Gaps & Assumptions

- **Gap:** Agent token 基线未建立（需 Phase 实测）
- **Gap:** Prompt 版本管理暂不做（总是用最新）
- **Assumption:** JSON Schema 作为 canonical 验证格式
- **Assumption:** Copier 作为模板生成器

## Confidence

| Area | Level | Reason |
|------|-------|--------|
| Agent consumption | HIGH | 直接基于设计母稿 |
| Spec compilation | HIGH | 设计母稿有完整定义 |
| Profile system | HIGH | 两级设计明确 |
| Validators | MEDIUM-HIGH | 设计母稿有定义，需验证实现细节 |
| Public/private | MEDIUM-HIGH | 设计母稿有明确机制 |
| Template generation | MEDIUM | Copier 能力需验证 |
