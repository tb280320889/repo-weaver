import type { ValidationContext } from "../validate-all.js";
import type { ValidationError } from "../errors/format.js";
import { createValidationError } from "../errors/format.js";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import fg from "fast-glob";

const PRIVATE_PATH_PATTERNS = [
  /_myagents\/registry\//,
  /_myagents\/prompts\//,
  /_myagents\/specs\//,
];

function detectPrivateRefs(content: string, filePath: string): string[] {
  const detected: string[] = [];
  for (const pattern of PRIVATE_PATH_PATTERNS) {
    const match = content.match(pattern);
    if (match) {
      detected.push(match[0]);
    }
  }
  return detected;
}

export async function validatePublicSafety(context: ValidationContext): Promise<ValidationError[]> {
  const publicDir = join(context.rootDir, "_myagents", "public");

  if (!existsSync(publicDir)) {
    return [];
  }

  const errors: ValidationError[] = [];

  const filePaths = await fg("**/*.{md,yaml,yml}", {
    cwd: publicDir,
    absolute: true,
  });

  for (const filePath of filePaths) {
    const content = await readFile(filePath, "utf8");
    const privateRefs = detectPrivateRefs(content, filePath);

    for (const ref of privateRefs) {
      errors.push(
        createValidationError({
          code: "ERR-PUBLIC-PRIVATE-REF",
          severity: "error",
          message: `Public 文件引用了私有路径: ${ref.trimEnd()}`,
          file: filePath,
          hint: "移除对 registry/prompts/specs 的引用，或将内容迁移到 private 文档",
          requirement_ids: ["SPLIT-03", "VAL-04"],
        }),
      );
    }
  }

  return errors;
}
