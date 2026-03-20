# TODOS.md

## 待办事项

### TODO #1: 定义 agent 错误处理行为
- **What:** 定义错误处理规则——当 layer-map 格式错误、spec 编译缺字段、读取顺序跳过 L0 时，agent 应该如何处理
- **Why:** 防止 agent 在异常情况下静默失败，减少灰区
- **Pros:** 明确边界，减少歧义
- **Cons:** 增加前期工作量
- **Context:** L0-L4 分层机制正确工作的基础。目前有测试但没有错误处理定义。需要定义：报错格式、人类提示方式、降级策略。
- **Depends on:** Issue 1 (分层表达方式) 已解决
- **Status:** 待处理

### TODO #2: 实现运行时读写边界校验
- **What:** 实现校验脚本，检查 agent 操作是否符合 agents.yaml 定义的读写边界
- **Why:** 防止 agent 跨越 control/execution plane 边界，防止意外修改
- **Pros:** 防呆机制，防止 spec-compiler 修改 systems/*，防止 implementer 修改 specs/*
- **Cons:** 增加实现负担，需要 hook 到 agent 操作流程
- **Context:** Issue 3 确认需要 agents.yaml 定义规则 + 运行时校验脚本。需要定义：校验时机、校验粒度（文件级/目录级）、错误处理方式。
- **Depends on:** agents.yaml schema 定义
- **Status:** 待处理

### TODO #3: Spec 增量更新规则实现
- **What:** 实现增量更新检测和触发逻辑，定义哪些变更触发哪些重新生成
- **Why:** 避免完全重新生成丢失人工调整，平衡自动化和人工控制
- **Pros:** 保留人工修改，只重新生成必要的部分
- **Cons:** 需要定义复杂的依赖关系
- **Context:** PRD 变更 → 重新生成 ACCEPTANCE，STATES 变更 → 重新生成 TASKGRAPH，人工修改标记 human-modified。需要定义：变更检测规则、触发规则、冲突解决策略。
- **Depends on:** spec schema 定义
- **Status:** 待处理
