import type { ValidationContext } from "../validate-all.js";
import type { ValidationError } from "../errors/format.js";
import { createValidationError } from "../errors/format.js";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import fg from "fast-glob";
import { loadYamlFile } from "../io/load.js";

/** Required canonical doc keys for compilation to proceed. */
const REQUIRED_CANONICAL_DOCS = ["prd", "ux", "states", "acceptance"];

export interface PreflightResult {
  errors: ValidationError[];
  /** When true, compile must receive explicit --confirm=true to continue. */
  requires_human_confirm: boolean;
}

/**
 * Scan INDEX.yaml canonical_docs for missing required documents.
 * Missing docs → SPEC-COMPILE-MISSING-DOCS error + requires_human_confirm=true.
 */
export async function runPreflight(context: ValidationContext): Promise<PreflightResult> {
  const errors: ValidationError[] = [];
  let requires_human_confirm = false;

  const indexPaths = await fg("_myagents/specs/*/INDEX.yaml", {
    cwd: context.rootDir,
    absolute: true,
  });

  for (const indexPath of indexPaths) {
    const loaded = await loadYamlFile<Record<string, unknown>>(
      indexPath,
      "ERR-SPEC-PARSE",
      "修复 INDEX.yaml 语法错误",
      ["SPEC-08"],
    );

    if (!loaded.ok) {
      errors.push(loaded.error);
      continue;
    }

    const canonicalDocs = (loaded.data.canonical_docs ?? {}) as Record<string, unknown>;
    const specDir = dirname(indexPath);
    const missingKeys: string[] = [];

    for (const key of REQUIRED_CANONICAL_DOCS) {
      const value = canonicalDocs[key];
      if (typeof value !== "string") {
        missingKeys.push(key);
        continue;
      }
      const absPath = join(specDir, value);
      if (!existsSync(absPath)) {
        missingKeys.push(key);
      }
    }

    if (missingKeys.length > 0) {
      requires_human_confirm = true;
      errors.push(
        createValidationError({
          code: "SPEC-COMPILE-MISSING-DOCS",
          severity: "error",
          message: `关键规范文档缺失: ${missingKeys.join(", ")}`,
          file: indexPath,
          hint: "使用 --confirm=true 重试以跳过人类确认",
          requirement_ids: ["SPEC-08", "SPEC-09"],
        }),
      );
    }
  }

  return { errors, requires_human_confirm };
}
