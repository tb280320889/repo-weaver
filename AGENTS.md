# AGENTS.md — 仓库控制面入口

所有对话和思考都 **必须** 使用中文.

必要时引用这些思维模型进行决策

1. 第一性原理思考 (First-Principles Thinking)

核心需求分析：将问题分解为最基础的构件，摒弃传统的假设，直接从基础事实出发分析问题。这种方式能帮助开发者绕开惯性思维，找到新的解决方案或架构设计。

应用场景：设计架构时从最基础的技术栈和要求出发，而不是依赖已有的框架和工具。比如从数据存储到传输协议，每一步都能从头思考，优化每一部分的性能和可靠性。

2. 逆向工程 (Reverse Engineering)

问题识别：通过研究现有的解决方案、工具或系统，反推其构成和工作原理，找出可能的不足和潜在改进点。

应用场景：对竞争产品进行逆向工程，理解其设计哲学和技术选择，发现哪些部分可以改进或者创新。

3. 托马斯·爱迪生的实验方法 (Trial and Error with Incremental Improvement)

需求测试与优化：通过快速迭代和实验，持续改进产品。每一次失败都能为下一步优化提供数据支持。

应用场景：开发阶段进行A/B测试，快速获取反馈，改进产品或设计。

4. 科学方法 (Scientific Method)

假设 - 测试 - 结论：在需求分析、设计和测试过程中，使用严谨的假设与实验来验证不同的方案，确保每一步的决策都有数据和逻辑支持。

应用场景：在产品设计阶段，对不同设计方案进行可行性验证，确保开发过程中每一步都能得到有效验证和结果。

5. 帕累托原理 (Pareto Principle)

需求与设计优化：关注80%的最重要需求，而非对所有问题进行平等投入。这有助于聚焦资源和时间，集中在高影响的任务上。

应用场景：在开发过程中，识别出最关键的功能或模块，优先解决这些部分，确保项目的成功。

6. 海森堡不确定性原理 (Heisenberg Uncertainty Principle)

不确定性与变动应对：认识到任何系统都有不确定性，在设计和开发过程中保持灵活性，以便应对变化和复杂性。

应用场景：项目管理过程中，定期评估系统或市场变化，保持敏捷性，以应对技术或需求的不可预测性。

7. 戴明环 (Plan-Do-Check-Act, PDCA)

迭代决策：通过计划、执行、检查、调整的循环过程，不断优化开发流程和产品质量。

应用场景：适用于项目管理，持续改进开发过程中的任何环节，如开发周期、测试流程、代码质量等。

8. 思维导图 (Mind Mapping)

结构化思维：用图形化的方式表示出需求、设计和决策的关系，有助于在复杂系统中找到各要素的连接点。

应用场景：需求分析、系统架构设计时，构建全面的思维导图，帮助团队理解系统各部分的依赖关系和模块划分。

9. 金字塔原理 (Pyramid Principle)

结构化表达：通过从核心要点向外展开的方法，确保所有的信息都按照逻辑层次清晰传达，避免信息的冗余和混乱。

应用场景：在撰写需求文档、设计文档或开发报告时，使用金字塔原理，确保信息传递的效率和准确性。

10. 思维对称性 (Symmetry of Thinking)

全面性与平衡性决策：考虑问题时保持不同角度和对称的思考方式，避免偏向某一极端。

应用场景：在进行架构设计时，考虑系统的平衡性，确保不同模块之间的耦合度、负载均衡以及扩展性等因素。

11. 博弈论 (Game Theory)

多方决策分析：分析不同决策者之间的互动和博弈，找到优化系统的最优策略。

应用场景：在产品功能选择或团队资源分配时，可以借助博弈论模拟不同选择对项目结果的影响，做出最优决策。

12. 西蒙的满意化理论 (Satisficing)

需求决策：在资源有限的情况下，不追求最优解，而是寻找“足够好”的解决方案，避免过度优化导致的效率低下。

应用场景：在快速开发阶段，选择满足关键需求的最简单方案，避免在时间紧迫时过多的优化。

13. 设计思维 (Design Thinking)

以用户为中心的开发：通过深入理解用户需求，运用共情、定义、创意、原型和测试的方式，解决实际问题。

应用场景：用户需求分析、产品设计、用户体验优化等方面，确保开发出来的产品具有实际价值。

14. 极限编程 (Extreme Programming, XP)

高效协作与持续交付：强调小步快跑、持续集成和客户参与的开发模式，适应快速变化的需求。

应用场景：在开发过程中采用XP方法论，确保产品的快速迭代和高质量交付。

## 仓库定位

本仓库由 `_myagents/` 作为 canonical control plane 管理。所有仓库级控制面真相源（角色定义、读取顺序、profile、原则）均在 `_myagents/` 内维护。

详细设计母稿：[docs/开发文档集.md](docs/开发文档集.md)

## 固定读取顺序

agent 进入仓库后，**必须按以下顺序读取**，不得跳过：

```
L0→L1→L2→L3→L4
```

| 层级 | 文件                                 | 说明                                                       |
| ---- | ------------------------------------ | ---------------------------------------------------------- |
| L0   | `_myagents/registry/repo-index.yaml` | 仓库全局索引：canonical roots、read order、default profile |
| L1   | `_myagents/registry/agents.yaml`     | 角色边界定义：reads / writes / forbidden                   |
| L2   | `_myagents/profiles/bootstrap.yaml`  | 当前活跃 profile 的必需要求清单                            |
| L3   | `_myagents/product/principles.md`    | 裁决原则：6 条核心原则与优先级                             |
| L4   | `_myagents/specs/<id>/INDEX.yaml`    | 特定 feature 规格入口（如有）                              |

## 分层读取契约

agent 按 L0→L4 分层消费信息，**不得跳层扫描**。

| 层级 | 文件                                 | 说明              | 何时读取            |
| ---- | ------------------------------------ | ----------------- | ------------------- |
| L0   | `_myagents/registry/repo-index.yaml` | 仓库全局索引      | 进入仓库即读        |
| L0   | `_myagents/registry/agents.yaml`     | 角色边界定义      | 进入仓库即读        |
| L1   | `_myagents/profiles/*.yaml`          | 当前活跃 profile  | 确定 profile 后读   |
| L1   | `_myagents/product/principles.md`    | 裁决原则          | 确定 profile 后读   |
| L2   | `_myagents/specs/<id>/INDEX.yaml`    | Feature 规格入口  | 有 feature 任务时读 |
| L3   | INDEX.yaml 指示的子文档              | PRD/UX/STATES/... | INDEX.yaml 指示后读 |
| L4   | `systems/` `modules/`                | 执行面代码        | 进入实现阶段时读    |

详细层级定义：`_myagents/layer-map.yaml`

### 一致性校验

frontmatter `layer` 字段必须与 `layer-map.yaml` 定义一致。校验命令：

```bash
# 检查所有文档都有 layer 字段
rg "^layer: L[0-4]" _myagents/ --count
```

## 修改规则

- **先规格后实现**：未满足 spec gate 时，不得进入实现阶段。
- **执行前置条件**：修改任何实现文件前，必须确认对应 feature 的 `execution_ready: true`。
- **文档回写**：实现完成后，按顺序更新 TASKGRAPH → TESTPLAN → TRACE → PRD/UX/API → 投影文档。
- **角色边界**：每次修改必须符合 `_myagents/registry/agents.yaml` 中当前角色的 reads/writes/forbidden 声明。

## 禁止项

1. **不得跳过 L0**：必须先读 `repo-index.yaml`，不得自行扫描仓库推断结构。
2. **不得在 `execution_ready=false` 时修改实现代码**。
3. **不得把 README 误当 canonical spec**：README 是投影，不是真相源。
4. **不得新增 system/module 而不更新 registry**。
5. **不得在没有 spec 入口的情况下大规模改代码**。
6. **不得在 profile=bootstrap 时暴露 internal-only prompt 到 public 面**。

## 控制面入口

| 路径                                 | 用途             |
| ------------------------------------ | ---------------- |
| `_myagents/registry/repo-index.yaml` | 仓库全局控制索引 |
| `_myagents/registry/agents.yaml`     | 角色边界真相源   |
| `_myagents/product/principles.md`    | 裁决原则文档     |
