import type { ValidationContext } from "../validate-all.js";
import type { ValidationError } from "../errors/format.js";
import { createValidationError } from "../errors/format.js";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import fg from "fast-glob";
import { loadYamlFile } from "../io/load.js";

/**
 * Traceability chain nodes — order matters.
 * PRD → UX → STATES → API → ACCEPTANCE → TESTPLAN → TASKGRAPH
 */
const TRACE_CHAIN = ["prd", "ux", "states", "acceptance", "testplan", "taskgraph"];

/**
 * Validate traceability chain for each feature spec.
 *
 * For each INDEX.yaml:
 *   1. Verify all TRACE_CHAIN canonical_docs exist on disk
 *   2. Check minimum cross-reference: PRD references ACCEPTANCE, TASKGRAPH references ACCEPTANCE
 *
 * Returns ERR-TRACEABILITY-BROKEN on any break.
 */
export async function validateTraceability(context: ValidationContext): Promise<ValidationError[]> {
  const errors: ValidationError[] = [];

  const indexPaths = await fg("_myagents/specs/*/INDEX.yaml", {
    cwd: context.rootDir,
    absolute: true,
  });

  for (const indexPath of indexPaths) {
    const loaded = await loadYamlFile<Record<string, unknown>>(
      indexPath,
      "ERR-SPEC-PARSE",
      "修复 INDEX.yaml 语法错误",
      ["VAL-03"],
    );

    if (!loaded.ok) {
      errors.push(loaded.error);
      continue;
    }

    const canonicalDocs = (loaded.data.canonical_docs ?? {}) as Record<string, unknown>;
    const specDir = dirname(indexPath);
    const brokenLinks: string[] = [];

    // Step 1: file-level existence check for all chain nodes
    for (const key of TRACE_CHAIN) {
      const value = canonicalDocs[key];
      if (typeof value !== "string") {
        brokenLinks.push(`${key} (未在 canonical_docs 中声明)`);
        continue;
      }
      const absPath = join(specDir, value);
      if (!existsSync(absPath)) {
        brokenLinks.push(`${key} → ${value} (文件不存在)`);
      }
    }

    // Step 2: anchor-level cross-reference checks (file-level)
    // PRD must reference ACCEPTANCE (by @ref or direct mention)
    const prdValue = canonicalDocs.prd;
    const acceptanceValue = canonicalDocs.acceptance;
    if (typeof prdValue === "string" && typeof acceptanceValue === "string") {
      const prdAbs = join(specDir, prdValue);
      if (existsSync(prdAbs)) {
        const { readFile } = await import("node:fs/promises");
        const prdContent = await readFile(prdAbs, "utf8");
        if (!prdContent.includes(acceptanceValue) && !prdContent.includes("ACCEPTANCE")) {
          brokenLinks.push("prd → acceptance (PRD 未引用 ACCEPTANCE)");
        }
      }
    }

    // TASKGRAPH must reference ACCEPTANCE
    const taskgraphValue = canonicalDocs.taskgraph;
    if (typeof taskgraphValue === "string" && typeof acceptanceValue === "string") {
      const tgAbs = join(specDir, taskgraphValue);
      if (existsSync(tgAbs)) {
        const { readFile } = await import("node:fs/promises");
        const tgContent = await readFile(tgAbs, "utf8");
        if (!tgContent.includes(acceptanceValue) && !tgContent.includes("ACCEPTANCE") && !tgContent.includes("acceptance")) {
          brokenLinks.push("taskgraph → acceptance (TASKGRAPH 未引用 ACCEPTANCE)");
        }
      }
    }

    if (brokenLinks.length > 0) {
      errors.push(
        createValidationError({
          code: "ERR-TRACEABILITY-BROKEN",
          severity: "error",
          message: `Traceability 链路断裂: ${brokenLinks.join("; ")}`,
          file: indexPath,
          hint: "补齐缺失文档或建立跨文档引用后重试",
          requirement_ids: ["VAL-03"],
        }),
      );
    }
  }

  return errors;
}
