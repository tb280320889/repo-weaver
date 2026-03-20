/**
 * 增量再生成规则引擎
 *
 * 确定性规则表：输入变更文件列表，输出需要重新生成的文件及其原因。
 * 禁止启发式猜测 —— 所有映射必须显式编码。
 *
 * Requirements: UPD-01, UPD-02, UPD-03
 */

export interface RegenReason {
  source: string;
  target: string;
}

export interface RegenResult {
  changed: string[];
  regenerate: string[];
  reasons: RegenReason[];
  require_confirm: RegenReason[];
}

/**
 * 硬编码规则表：变更文件 → 需要再生成的文件
 * 键必须为字典序稳定的文件名。
 */
export const REGEN_RULES: Record<string, string[]> = {
  "PRD.md": ["ACCEPTANCE.md"],
  "STATES.yaml": ["TASKGRAPH.yaml"],
};

/**
 * 根据变更文件列表计算再生成目标。
 *
 * 规则：
 * - changed 去重 + 字典序
 * - regenerate 去重 + 字典序
 * - reasons 记录每条 source→target 映射
 * - 未知文件不产生映射
 * - humanModified 中的 target 移入 require_confirm（不被自动覆盖）
 */
export function computeRegenerationTargets(
  changedFiles: string[],
  humanModified?: string[],
): RegenResult {
  const uniqueChanged = [...new Set(changedFiles)].sort();
  const humanSet = humanModified ? new Set(humanModified) : undefined;

  const reasons: RegenReason[] = [];
  const regenerateSet = new Set<string>();
  const requireConfirm: RegenReason[] = [];

  for (const file of uniqueChanged) {
    const targets = REGEN_RULES[file];
    if (targets) {
      for (const target of targets) {
        const reason: RegenReason = { source: file, target };
        if (humanSet?.has(target)) {
          requireConfirm.push(reason);
        } else {
          reasons.push(reason);
          regenerateSet.add(target);
        }
      }
    }
  }

  return {
    changed: uniqueChanged,
    regenerate: [...regenerateSet].sort(),
    reasons,
    require_confirm: requireConfirm,
  };
}
