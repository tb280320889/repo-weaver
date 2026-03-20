import type { ValidationContext } from "../validate-all.js";
import type { ValidationError } from "../errors/format.js";
import Ajv from "ajv";
import { join } from "node:path";
import fg from "fast-glob";
import { loadYamlFile } from "../io/load.js";
import { createValidationError } from "../errors/format.js";

const layerMapSchema = {
  type: "object",
  required: ["schema_version", "layer", "kind", "layers", "read_order"],
  additionalProperties: true,
  properties: {
    schema_version: { type: "number" },
    layer: { type: "string" },
    kind: { const: "layer-map" },
    layers: { type: "object" },
    read_order: { type: "string" },
  },
} as const;

const featureIndexSchema = {
  type: "object",
  required: [
    "schema_version",
    "kind",
    "layer",
    "feature_id",
    "title",
    "status",
    "owners",
    "summary",
    "canonical_docs",
    "consumer_agents",
    "constraints",
    "non_goals",
    "execution_ready",
    "depends_on",
    "produces",
  ],
  additionalProperties: false,
  properties: {
    schema_version: { type: "number" },
    kind: { const: "feature-index" },
    layer: { const: "L2" },
    feature_id: { type: "string", minLength: 1 },
    title: { type: "string", minLength: 1 },
    status: { type: "string" },
    owners: {
      type: "object",
      required: ["product", "engineering", "qa"],
      additionalProperties: false,
      properties: {
        product: {},
        engineering: {},
        qa: {},
      },
    },
    summary: { type: "string", minLength: 1 },
    canonical_docs: {
      type: "object",
      required: ["prd", "ux", "states", "api", "acceptance", "testplan", "taskgraph", "trace"],
      additionalProperties: false,
      properties: {
        prd: { type: "string" },
        ux: { type: "string" },
        states: { type: "string" },
        api: { type: "string" },
        acceptance: { type: "string" },
        testplan: { type: "string" },
        taskgraph: { type: "string" },
        trace: { type: "string" },
      },
    },
    consumer_agents: {
      type: "array",
      items: { type: "string" },
      minItems: 1,
    },
    constraints: { type: "array" },
    non_goals: { type: "array" },
    open_questions: { type: "array" },
    execution_ready: { type: "boolean" },
    depends_on: { type: "array" },
    produces: { type: "array" },
  },
} as const;

const ajv = new Ajv({ strict: true, allErrors: true, validateSchema: true });

const validateLayerMapSchema = ajv.compile(layerMapSchema);
const validateFeatureIndexSchema = ajv.compile(featureIndexSchema);

export async function validateSchema(context: ValidationContext): Promise<ValidationError[]> {
  const errors: ValidationError[] = [];

  const layerMapPath = join(context.rootDir, "_myagents", "layer-map.yaml");
  const layerMapResult = await loadYamlFile<Record<string, unknown>>(
    layerMapPath,
    "ERR-LAYERMAP-PARSE",
    "修复 YAML 语法后重试",
    ["ERR-01", "VAL-01"],
  );

  if (!layerMapResult.ok) {
    errors.push(layerMapResult.error);
    return errors;
  }

  if (!validateLayerMapSchema(layerMapResult.data)) {
    const detail = validateLayerMapSchema.errors?.[0];
    errors.push(
      createValidationError({
        code: "ERR-LAYERMAP-SCHEMA",
        severity: "error",
        message: detail?.message ?? "layer-map schema validation failed",
        file: layerMapPath,
        hint: "补齐 layer-map 必填字段（layers/read_order）",
        requirement_ids: ["ERR-01", "VAL-01"],
      }),
    );
  }

  const indexPaths = await fg("_myagents/specs/*/INDEX.yaml", {
    cwd: context.rootDir,
    absolute: true,
  });

  for (const indexPath of indexPaths) {
    const indexResult = await loadYamlFile<Record<string, unknown>>(
      indexPath,
      "ERR-SPEC-PARSE",
      "修复 INDEX.yaml 语法错误",
      ["ERR-02", "VAL-01"],
    );

    if (!indexResult.ok) {
      errors.push(indexResult.error);
      continue;
    }

    if (!validateFeatureIndexSchema(indexResult.data)) {
      const detail = validateFeatureIndexSchema.errors?.[0];
      errors.push(
        createValidationError({
          code: "ERR-SPEC-SCHEMA",
          severity: "error",
          message: detail?.message ?? "feature index schema validation failed",
          file: indexPath,
          hint: "补齐 INDEX.yaml 必填字段（例如 execution_ready）",
          requirement_ids: ["ERR-02", "VAL-01"],
        }),
      );
    }
  }

  return errors;
}
