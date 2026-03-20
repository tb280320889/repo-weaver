import type { ValidationContext } from "../validate-all.js";
import type { ValidationError } from "../errors/format.js";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import fg from "fast-glob";
import { loadYamlFile } from "../io/load.js";

function resolveMaybeRelative(baseDir: string, ref: string): string {
  if (isAbsolute(ref)) {
    return ref;
  }
  if (ref.startsWith("@")) {
    return resolve(baseDir, ref.slice(1));
  }
  return resolve(baseDir, ref);
}

function findInstructionRefs(text: string): string[] {
  const refs: string[] = [];
  const matches = text.matchAll(/@([^\s)\]]+)/g);
  for (const match of matches) {
    if (match[1]) {
      refs.push(match[1]);
    }
  }
  return refs;
}

export async function validateReference(context: ValidationContext): Promise<ValidationError[]> {
  const errors: ValidationError[] = [];

  const indexPaths = await fg("_myagents/specs/*/INDEX.yaml", {
    cwd: context.rootDir,
    absolute: true,
  });

  for (const indexPath of indexPaths) {
    const load = await loadYamlFile<Record<string, unknown>>(
      indexPath,
      "ERR-SPEC-PARSE",
      "修复 INDEX.yaml 语法错误",
      ["VAL-02"],
    );

    if (!load.ok) {
      errors.push(load.error);
      continue;
    }

    const specDir = dirname(indexPath);
    const canonicalDocs = (load.data.canonical_docs ?? {}) as Record<string, unknown>;
    for (const [key, value] of Object.entries(canonicalDocs)) {
      if (typeof value !== "string") {
        continue;
      }
      const target = resolve(specDir, value);
      if (!existsSync(target)) {
        errors.push({
          code: "ERR-REFERENCE-NOT-FOUND",
          severity: "error",
          message: `canonical_docs.${key} 指向不存在文件: ${value}`,
          file: indexPath,
          hint: `补齐文件或修正 canonical_docs.${key} 路径`,
          requirement_ids: ["VAL-02"],
        });
      }
    }

    const prdPath = canonicalDocs.prd;
    if (typeof prdPath === "string") {
      const absolutePrdPath = resolve(specDir, prdPath);
      if (existsSync(absolutePrdPath)) {
        const content = await readFile(absolutePrdPath, "utf8");
        const refs = findInstructionRefs(content);
        for (const ref of refs) {
          const target = resolveMaybeRelative(specDir, ref);
          if (!existsSync(target)) {
            errors.push({
              code: "ERR-REFERENCE-UNRESOLVED",
              severity: "error",
              message: `instruction_ref 无法解析: @${ref}`,
              file: absolutePrdPath,
              hint: "修正 instruction_refs 路径或创建对应文件",
              requirement_ids: ["VAL-02"],
            });
          }
        }
      }
    }
  }

  return errors;
}
