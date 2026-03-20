import type { ValidationContext } from "../validate-all.js";
import type { ValidationError } from "../errors/format.js";
import { createValidationError } from "../errors/format.js";
import { join } from "node:path";
import { loadYamlFile } from "../io/load.js";

interface AgentRole {
  id: string;
  reads?: string[];
  writes?: string[];
  forbidden?: string[];
}

interface AgentsYaml {
  agents: AgentRole[];
}

const REQ_IDS = ["BOUND-02", "BOUND-03"];

/**
 * Match a path against a glob pattern.
 * - `*` matches one or more path segments
 * - `**` matches zero or more path segments (including `/`)
 */
function matchPath(pattern: string, path: string): boolean {
  const pSegs = pattern.split("/").filter(Boolean);
  const aSegs = path.split("/").filter(Boolean);

  let pi = 0;
  let ai = 0;

  while (pi < pSegs.length) {
    const p = pSegs[pi];

    if (p === "**") {
      pi++;
      if (pi >= pSegs.length) return true;

      const nextP = pSegs[pi];
      while (ai < aSegs.length && aSegs[ai] !== nextP) {
        ai++;
      }

      if (ai >= aSegs.length) return false;
      pi++;
      ai++;
    } else if (p === "*") {
      if (ai >= aSegs.length) return false;
      ai++;
      pi++;
    } else {
      if (ai >= aSegs.length) return false;
      if (aSegs[ai] !== p) return false;
      ai++;
      pi++;
    }
  }

  return ai >= aSegs.length;
}

function findWriteForbiddenOverlap(role: AgentRole): Array<{ write: string; forbidden: string }> {
  const overlaps: Array<{ write: string; forbidden: string }> = [];
  const writes = role.writes ?? [];
  const forbidden = role.forbidden ?? [];

  for (const w of writes) {
    for (const f of forbidden) {
      if (matchPath(f, w) || matchPath(w, f)) {
        overlaps.push({ write: w, forbidden: f });
      }
    }
  }

  return overlaps;
}

const REQUIRED_FORBIDDEN: Record<string, string[]> = {
  "spec-compiler": ["/systems/**", "/modules/**"],
  implementer: ["/_myagents/specs/*"],
};

function checkRequiredForbidden(
  role: AgentRole,
): Array<{ missing: string; role: string }> {
  const required = REQUIRED_FORBIDDEN[role.id];
  if (!required) return [];

  const forbidden = role.forbidden ?? [];
  const missing: Array<{ missing: string; role: string }> = [];

  for (const req of required) {
    const found = forbidden.some((f) => f === req);
    if (!found) {
      missing.push({ missing: req, role: role.id });
    }
  }

  return missing;
}

export async function validateBoundary(context: ValidationContext): Promise<ValidationError[]> {
  const agentsPath = join(context.rootDir, "_myagents", "registry", "agents.yaml");

  const result = await loadYamlFile<AgentsYaml>(
    agentsPath,
    "ERR-AGENTS-PARSE",
    "修复 agents.yaml YAML 语法",
    REQ_IDS,
  );

  if (!result.ok) {
    return [result.error];
  }

  const errors: ValidationError[] = [];
  const agents = result.data.agents ?? [];

  for (const role of agents) {
    // Structural completeness check
    const missingFields: string[] = [];
    if (!role.reads || !Array.isArray(role.reads)) missingFields.push("reads");
    if (!role.writes || !Array.isArray(role.writes)) missingFields.push("writes");
    if (!role.forbidden || !Array.isArray(role.forbidden)) missingFields.push("forbidden");

    if (missingFields.length > 0) {
      errors.push(
        createValidationError({
          code: "ERR-BOUNDARY-INCOMPLETE",
          severity: "error",
          message: `角色 ${role.id} 缺少必填字段: ${missingFields.join(", ")}`,
          file: agentsPath,
          hint: `为 ${role.id} 补齐 reads/writes/forbidden 数组`,
          requirement_ids: REQ_IDS,
        }),
      );
      continue; // Skip further checks if structurally incomplete
    }

    // Required forbidden entries check
    const missingForbidden = checkRequiredForbidden(role);
    for (const { missing, role: roleId } of missingForbidden) {
      errors.push(
        createValidationError({
          code: "ERR-BOUNDARY-INCOMPLETE",
          severity: "error",
          message: `角色 ${roleId} forbidden 缺少必填路径: ${missing}`,
          file: agentsPath,
          hint: `为 ${roleId} 在 forbidden 列表中添加 ${missing}`,
          requirement_ids: REQ_IDS,
        }),
      );
    }

    // Write-forbidden overlap check
    const overlaps = findWriteForbiddenOverlap(role);
    for (const { write, forbidden } of overlaps) {
      errors.push(
        createValidationError({
          code: "ERR-BOUNDARY-WRITE-FORBIDDEN",
          severity: "error",
          message: `角色 ${role.id} writes 中的 ${write} 与 forbidden 中的 ${forbidden} 冲突`,
          file: agentsPath,
          hint: `从 ${role.id} 的 writes 或 forbidden 中移除冲突路径`,
          requirement_ids: REQ_IDS,
        }),
      );
    }
  }

  return errors;
}
