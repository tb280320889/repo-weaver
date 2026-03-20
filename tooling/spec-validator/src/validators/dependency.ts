import type { ValidationContext } from "../validate-all.js";
import type { ValidationError } from "../errors/format.js";
import { createRequire } from "node:module";
import fg from "fast-glob";
import { loadYamlFile } from "../io/load.js";

const require = createRequire(import.meta.url);
const graphlib = require("@dagrejs/graphlib") as {
  Graph: new (opts?: { directed?: boolean }) => {
    setNode(id: string): void;
    setEdge(from: string, to: string): void;
  };
  alg: {
    isAcyclic(graph: unknown): boolean;
    findCycles(graph: unknown): string[][];
  };
};

export async function validateDependency(context: ValidationContext): Promise<ValidationError[]> {
  const errors: ValidationError[] = [];

  const graph = new graphlib.Graph({ directed: true });
  const indexPaths = await fg("_myagents/specs/*/INDEX.yaml", {
    cwd: context.rootDir,
    absolute: true,
  });

  for (const indexPath of indexPaths) {
    const loaded = await loadYamlFile<Record<string, unknown>>(
      indexPath,
      "ERR-SPEC-PARSE",
      "修复 INDEX.yaml 语法错误",
      ["VAL-06"],
    );
    if (!loaded.ok) {
      errors.push(loaded.error);
      continue;
    }

    const featureId = String(loaded.data.feature_id ?? "").trim();
    if (!featureId) {
      continue;
    }
    graph.setNode(featureId);

    const dependencies = Array.isArray(loaded.data.depends_on) ? loaded.data.depends_on : [];
    for (const dep of dependencies) {
      const depId = String(dep);
      graph.setNode(depId);
      graph.setEdge(featureId, depId);
    }
  }

  if (!graphlib.alg.isAcyclic(graph)) {
    const cycles = graphlib.alg.findCycles(graph);
    for (const cycle of cycles) {
      if (cycle.length === 0) {
        continue;
      }
      const path = `${cycle.join(" -> ")} -> ${cycle[0]}`;
      errors.push({
        code: "ERR-SPEC-DEPENDENCY-CYCLE",
        severity: "error",
        message: `发现依赖环: ${path}`,
        hint: "调整 depends_on 打破环依赖",
        requirement_ids: ["SPEC-10", "VAL-06"],
      });
    }
  }

  return errors;
}
