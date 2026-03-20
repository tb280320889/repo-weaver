import type { ValidationContext } from "../validate-all.js";
import type { ValidationError } from "../errors/format.js";
import { createValidationError } from "../errors/format.js";
import { existsSync } from "node:fs";
import { join } from "node:path";
import fg from "fast-glob";
import { loadYamlFile } from "../io/load.js";

/** L0 files that must exist for read-order compliance. */
const L0_REGISTRY_FILES = [
  "_myagents/registry/repo-index.yaml",
  "_myagents/registry/agents.yaml",
];

/**
 * Assert execution_ready gate and L0 read-order compliance.
 *
 * 1. For each INDEX.yaml: if execution_ready=false → SPEC-EXECUTION-NOT-READY
 * 2. L0 registry files must exist → ERR-READ-ORDER-L0
 */
export async function assertExecutionReady(context: ValidationContext): Promise<ValidationError[]> {
  const errors: ValidationError[] = [];

  // --- execution_ready gate ---
  const indexPaths = await fg("_myagents/specs/*/INDEX.yaml", {
    cwd: context.rootDir,
    absolute: true,
  });

  for (const indexPath of indexPaths) {
    const loaded = await loadYamlFile<Record<string, unknown>>(
      indexPath,
      "ERR-SPEC-PARSE",
      "修复 INDEX.yaml 语法错误",
      ["SPEC-09"],
    );

    if (!loaded.ok) {
      errors.push(loaded.error);
      continue;
    }

    if (loaded.data.execution_ready === false) {
      errors.push(
        createValidationError({
          code: "SPEC-EXECUTION-NOT-READY",
          severity: "error",
          message: `execution_ready=false — 实现入口被阻断`,
          file: indexPath,
          hint: "确认规格完整后将 execution_ready 设为 true",
          requirement_ids: ["SPEC-09"],
        }),
      );
    }
  }

  // --- L0 read-order compliance ---
  for (const relPath of L0_REGISTRY_FILES) {
    const absPath = join(context.rootDir, relPath);
    if (!existsSync(absPath)) {
      errors.push(
        createValidationError({
          code: "ERR-READ-ORDER-L0",
          severity: "error",
          message: `L0 读取证据缺失: ${relPath}`,
          hint: `请确保 ${relPath} 存在（repo-index.yaml / agents.yaml）`,
          requirement_ids: ["ERR-03"],
        }),
      );
    }
  }

  return errors;
}
