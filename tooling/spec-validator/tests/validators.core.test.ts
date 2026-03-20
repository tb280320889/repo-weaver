import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { runAllValidators, type ValidationContext } from "../src/validate-all.js";
import { validateSchema } from "../src/validators/schema.js";
import { validateReference } from "../src/validators/reference.js";
import { validateDependency } from "../src/validators/dependency.js";

describe("validate-all", () => {
  it("按 schema -> reference -> dependency 顺序调用", async () => {
    const callOrder: string[] = [];
    const context: ValidationContext = { rootDir: "/tmp/repo" };

    const validateSchema = vi.fn(async () => {
      callOrder.push("schema");
      return [];
    });
    const validateReference = vi.fn(async () => {
      callOrder.push("reference");
      return [];
    });
    const validateDependency = vi.fn(async () => {
      callOrder.push("dependency");
      return [];
    });

    await runAllValidators(context, {
      validateSchema,
      validateReference,
      validateDependency,
    });

    expect(callOrder).toEqual(["schema", "reference", "dependency"]);
  });

  it("聚合所有校验错误且不因前置错误短路", async () => {
    const context: ValidationContext = { rootDir: "/tmp/repo" };
    const result = await runAllValidators(context, {
      validateSchema: async () => [
        {
          code: "ERR-SCHEMA",
          severity: "error",
          message: "schema failed",
          file: "a.yaml",
          hint: "fix schema",
          requirement_ids: ["VAL-01"],
        },
      ],
      validateReference: async () => [
        {
          code: "ERR-REFERENCE",
          severity: "error",
          message: "reference failed",
          file: "b.yaml",
          hint: "fix refs",
          requirement_ids: ["VAL-02"],
        },
      ],
      validateDependency: async () => [
        {
          code: "ERR-DEPENDENCY",
          severity: "error",
          message: "dependency failed",
          file: "c.yaml",
          hint: "fix graph",
          requirement_ids: ["VAL-06"],
        },
      ],
    });

    expect(result.errors).toHaveLength(3);
    expect(result.errors.map((item) => item.code)).toEqual([
      "ERR-SCHEMA",
      "ERR-REFERENCE",
      "ERR-DEPENDENCY",
    ]);
  });
});

describe("schema/layer-map/format", () => {
  async function createTempRoot(): Promise<string> {
    return mkdtemp(join(tmpdir(), "spec-validator-"));
  }

  it("layer-map 缺少必填键时返回 ERR-LAYERMAP-SCHEMA 并包含 file/hint", async () => {
    const rootDir = await createTempRoot();
    try {
      await mkdir(join(rootDir, "_myagents"), { recursive: true });
      await writeFile(
        join(rootDir, "_myagents", "layer-map.yaml"),
        ["schema_version: 1", "layer: L0", "kind: layer-map"].join("\n"),
        "utf8",
      );

      const errors = await validateSchema({ rootDir });
      const target = errors.find((item) => item.code === "ERR-LAYERMAP-SCHEMA");

      expect(target).toBeDefined();
      expect(target?.file).toContain("layer-map.yaml");
      expect(target?.hint).toBeTruthy();
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("INDEX.yaml 缺少 execution_ready 时返回 ERR-SPEC-SCHEMA", async () => {
    const rootDir = await createTempRoot();
    try {
      await mkdir(join(rootDir, "_myagents", "specs", "feature-a"), { recursive: true });
      await writeFile(
        join(rootDir, "_myagents", "layer-map.yaml"),
        [
          "schema_version: 1",
          "layer: L0",
          "kind: layer-map",
          "layers: {}",
          'read_order: "L0 -> L1"',
        ].join("\n"),
        "utf8",
      );
      await writeFile(
        join(rootDir, "_myagents", "specs", "feature-a", "INDEX.yaml"),
        [
          "schema_version: 1",
          "kind: feature-index",
          "layer: L2",
          'feature_id: "F-001"',
          'title: "feature-a"',
          "status: draft",
          "owners:",
          "  product: null",
          "  engineering: null",
          "  qa: null",
          'summary: "demo"',
          "canonical_docs:",
          "  prd: ./PRD.md",
          "  ux: ./UX.md",
          "  states: ./STATES.yaml",
          "  api: ./API.yaml",
          "  acceptance: ./ACCEPTANCE.md",
          "  testplan: ./TESTPLAN.md",
          "  taskgraph: ./TASKGRAPH.yaml",
          "  trace: ./TRACE.yaml",
          "consumer_agents:",
          "  - spec-compiler",
          "constraints: []",
          "non_goals: []",
          "depends_on: []",
          "produces: []",
        ].join("\n"),
        "utf8",
      );

      const errors = await validateSchema({ rootDir });
      expect(errors.some((item) => item.code === "ERR-SPEC-SCHEMA")).toBe(true);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("schema 全部通过时返回空错误列表", async () => {
    const rootDir = await createTempRoot();
    try {
      await mkdir(join(rootDir, "_myagents", "specs", "feature-a"), { recursive: true });
      await writeFile(
        join(rootDir, "_myagents", "layer-map.yaml"),
        [
          "schema_version: 1",
          "layer: L0",
          "kind: layer-map",
          "layers:",
          "  L0:",
          "    name: registry",
          "    description: test",
          "    document_types: [repo-index.yaml]",
          "    consumer_agents: [all]",
          'read_order: "L0 -> L1"',
        ].join("\n"),
        "utf8",
      );
      await writeFile(
        join(rootDir, "_myagents", "specs", "feature-a", "INDEX.yaml"),
        [
          "schema_version: 1",
          "kind: feature-index",
          "layer: L2",
          'feature_id: "F-001"',
          'title: "feature-a"',
          "status: draft",
          "owners:",
          "  product: null",
          "  engineering: null",
          "  qa: null",
          'summary: "demo"',
          "canonical_docs:",
          "  prd: ./PRD.md",
          "  ux: ./UX.md",
          "  states: ./STATES.yaml",
          "  api: ./API.yaml",
          "  acceptance: ./ACCEPTANCE.md",
          "  testplan: ./TESTPLAN.md",
          "  taskgraph: ./TASKGRAPH.yaml",
          "  trace: ./TRACE.yaml",
          "consumer_agents:",
          "  - spec-compiler",
          "constraints: []",
          "non_goals: []",
          "open_questions: []",
          "execution_ready: false",
          "depends_on: []",
          "produces: []",
        ].join("\n"),
        "utf8",
      );

      const errors = await validateSchema({ rootDir });
      expect(errors).toEqual([]);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });
});

describe("reference|dependency|cycle", () => {
  async function createTempRoot(): Promise<string> {
    return mkdtemp(join(tmpdir(), "spec-validator-refdep-"));
  }

  async function writeIndex(rootDir: string, feature: string, body: string[]): Promise<string> {
    const indexPath = join(rootDir, "_myagents", "specs", feature, "INDEX.yaml");
    await mkdir(dirname(indexPath), { recursive: true });
    await writeFile(indexPath, body.join("\n"), "utf8");
    return indexPath;
  }

  it("canonical_docs 指向不存在文件时返回 ERR-REFERENCE-NOT-FOUND", async () => {
    const rootDir = await createTempRoot();
    try {
      await writeIndex(rootDir, "feature-a", [
        "schema_version: 1",
        "kind: feature-index",
        "layer: L2",
        'feature_id: "F-001"',
        'title: "feature-a"',
        "status: draft",
        "owners:",
        "  product: null",
        "  engineering: null",
        "  qa: null",
        'summary: "demo"',
        "canonical_docs:",
        "  prd: ./PRD.md",
        "  ux: ./UX.md",
        "  states: ./STATES.yaml",
        "  api: ./API.yaml",
        "  acceptance: ./ACCEPTANCE.md",
        "  testplan: ./TESTPLAN.md",
        "  taskgraph: ./TASKGRAPH.yaml",
        "  trace: ./TRACE.yaml",
        "consumer_agents:",
        "  - spec-compiler",
        "constraints: []",
        "non_goals: []",
        "open_questions: []",
        "execution_ready: false",
        "depends_on: []",
        "produces: []",
      ]);

      const errors = await validateReference({ rootDir });
      expect(errors.some((item) => item.code === "ERR-REFERENCE-NOT-FOUND")).toBe(true);
      expect(errors.some((item) => item.requirement_ids?.includes("VAL-02"))).toBe(true);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("instruction_refs 无法解析时返回 ERR-REFERENCE-UNRESOLVED", async () => {
    const rootDir = await createTempRoot();
    try {
      const prdPath = join(rootDir, "_myagents", "specs", "feature-b", "PRD.md");
      await mkdir(dirname(prdPath), { recursive: true });
      await writeFile(
        prdPath,
        ["# PRD", "", "@./NOT-EXISTS.md", "@_myagents/missing/prompt.md"].join("\n"),
        "utf8",
      );
      await writeIndex(rootDir, "feature-b", [
        "schema_version: 1",
        "kind: feature-index",
        "layer: L2",
        'feature_id: "F-002"',
        'title: "feature-b"',
        "status: draft",
        "owners:",
        "  product: null",
        "  engineering: null",
        "  qa: null",
        'summary: "demo"',
        "canonical_docs:",
        "  prd: ./PRD.md",
        "  ux: ./PRD.md",
        "  states: ./PRD.md",
        "  api: ./PRD.md",
        "  acceptance: ./PRD.md",
        "  testplan: ./PRD.md",
        "  taskgraph: ./PRD.md",
        "  trace: ./PRD.md",
        "consumer_agents:",
        "  - spec-compiler",
        "constraints: []",
        "non_goals: []",
        "open_questions: []",
        "execution_ready: false",
        "depends_on: []",
        "produces: []",
      ]);

      const errors = await validateReference({ rootDir });
      expect(errors.some((item) => item.code === "ERR-REFERENCE-UNRESOLVED")).toBe(true);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("depends_on 构成环时返回 ERR-SPEC-DEPENDENCY-CYCLE 并包含环路径", async () => {
    const rootDir = await createTempRoot();
    try {
      await writeIndex(rootDir, "feature-a", [
        "schema_version: 1",
        "kind: feature-index",
        "layer: L2",
        'feature_id: "A"',
        'title: "feature-a"',
        "status: draft",
        "owners:",
        "  product: null",
        "  engineering: null",
        "  qa: null",
        'summary: "demo"',
        "canonical_docs:",
        "  prd: ./PRD.md",
        "  ux: ./PRD.md",
        "  states: ./PRD.md",
        "  api: ./PRD.md",
        "  acceptance: ./PRD.md",
        "  testplan: ./PRD.md",
        "  taskgraph: ./PRD.md",
        "  trace: ./PRD.md",
        "consumer_agents:",
        "  - spec-compiler",
        "constraints: []",
        "non_goals: []",
        "open_questions: []",
        "execution_ready: false",
        "depends_on:",
        "  - B",
        "produces: []",
      ]);
      await writeIndex(rootDir, "feature-b", [
        "schema_version: 1",
        "kind: feature-index",
        "layer: L2",
        'feature_id: "B"',
        'title: "feature-b"',
        "status: draft",
        "owners:",
        "  product: null",
        "  engineering: null",
        "  qa: null",
        'summary: "demo"',
        "canonical_docs:",
        "  prd: ./PRD.md",
        "  ux: ./PRD.md",
        "  states: ./PRD.md",
        "  api: ./PRD.md",
        "  acceptance: ./PRD.md",
        "  testplan: ./PRD.md",
        "  taskgraph: ./PRD.md",
        "  trace: ./PRD.md",
        "consumer_agents:",
        "  - spec-compiler",
        "constraints: []",
        "non_goals: []",
        "open_questions: []",
        "execution_ready: false",
        "depends_on:",
        "  - A",
        "produces: []",
      ]);

      const errors = await validateDependency({ rootDir });
      const cycleErr = errors.find((item) => item.code === "ERR-SPEC-DEPENDENCY-CYCLE");
      expect(cycleErr).toBeDefined();
      expect(cycleErr?.message).toMatch(/(A -> B -> A|B -> A -> B)/);
      expect(cycleErr?.requirement_ids).toContain("VAL-06");
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });
});
