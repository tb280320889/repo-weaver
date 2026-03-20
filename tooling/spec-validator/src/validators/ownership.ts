import type { ValidationContext } from "../validate-all.js";
import type { ValidationError } from "../errors/format.js";
import { createValidationError } from "../errors/format.js";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { loadYamlFile } from "../io/load.js";

interface SystemsYaml {
  systems: Record<string, { path?: string; owner?: string }>;
}

export async function validateOwnership(context: ValidationContext): Promise<ValidationError[]> {
  const systemsPath = join(context.rootDir, "systems.yaml");

  if (!existsSync(systemsPath)) {
    return [];
  }

  const result = await loadYamlFile<SystemsYaml>(
    systemsPath,
    "ERR-SYSTEMS-PARSE",
    "修复 systems.yaml YAML 语法",
    ["VAL-05"],
  );

  if (!result.ok) {
    return [result.error];
  }

  const errors: ValidationError[] = [];
  const systems = result.data.systems ?? {};

  for (const [name, config] of Object.entries(systems)) {
    const owner = config?.owner;

    if (!owner || owner.trim() === "" || owner === "TBD") {
      errors.push(
        createValidationError({
          code: "ERR-OWNERSHIP-MISSING",
          severity: "error",
          message: `系统 ${name} 的 owner 为 "${owner ?? "(缺失)"}"，需设置实际维护者`,
          file: systemsPath,
          hint: "设置 owner 为实际维护者",
          requirement_ids: ["VAL-05"],
        }),
      );
    }
  }

  return errors;
}
