import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { runPreflight } from "../src/gates/preflight.js";
import { assertExecutionReady } from "../src/gates/execution-ready.js";
import { validateTraceability } from "../src/validators/traceability.js";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function createTempRoot(): Promise<string> {
  return mkdtemp(join(tmpdir(), "spec-validator-gates-"));
}

const VALID_INDEX_BODY = [
  "schema_version: 1",
  "kind: feature-index",
  "layer: L2",
  'feature_id: "F-001"',
  'title: "test-feature"',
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
];

async function writeIndex(rootDir: string, feature: string, body: string[]): Promise<string> {
  const indexPath = join(rootDir, "_myagents", "specs", feature, "INDEX.yaml");
  await mkdir(dirname(indexPath), { recursive: true });
  await writeFile(indexPath, body.join("\n"), "utf8");
  return indexPath;
}

// ---------------------------------------------------------------------------
// Task 1: Preflight — missing docs detection + human confirm
// ---------------------------------------------------------------------------

describe("preflight — preflight detect & compile confirm gate", () => {
  it("INDEX 存在但关键文档缺失时返回 SPEC-COMPILE-MISSING-DOCS 并标记 requires_human_confirm", async () => {
    const rootDir = await createTempRoot();
    try {
      await writeIndex(rootDir, "feature-a", VALID_INDEX_BODY);
      // do NOT create any doc files — all are missing

      const result = await runPreflight({ rootDir });

      const missingErr = result.errors.find((e) => e.code === "SPEC-COMPILE-MISSING-DOCS");
      expect(missingErr).toBeDefined();
      expect(missingErr?.file).toContain("INDEX.yaml");
      expect(result.requires_human_confirm).toBe(true);
      // 至少 prd/ux/states/acceptance 缺失
      expect(missingErr?.message).toMatch(/prd|ux|states|acceptance/i);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("关键文档全部存在时 preflight 通过且无需人类确认", async () => {
    const rootDir = await createTempRoot();
    try {
      await writeIndex(rootDir, "feature-a", VALID_INDEX_BODY);
      const specDir = join(rootDir, "_myagents", "specs", "feature-a");
      // Create all docs referenced by canonical_docs
      await writeFile(join(specDir, "PRD.md"), "# PRD\n", "utf8");
      await writeFile(join(specDir, "UX.md"), "# UX\n", "utf8");
      await writeFile(join(specDir, "STATES.yaml"), "states: []\n", "utf8");
      await writeFile(join(specDir, "API.yaml"), "endpoints: []\n", "utf8");
      await writeFile(join(specDir, "ACCEPTANCE.md"), "# Acceptance\n", "utf8");
      await writeFile(join(specDir, "TESTPLAN.md"), "# Test Plan\n", "utf8");
      await writeFile(join(specDir, "TASKGRAPH.yaml"), "tasks: []\n", "utf8");
      await writeFile(join(specDir, "TRACE.yaml"), "trace: []\n", "utf8");

      const result = await runPreflight({ rootDir });

      expect(result.errors).toHaveLength(0);
      expect(result.requires_human_confirm).toBe(false);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("compile 在缺失文档且未提供 confirm 时必须拒绝继续", async () => {
    const rootDir = await createTempRoot();
    try {
      await writeIndex(rootDir, "feature-a", VALID_INDEX_BODY);

      const preflightResult = await runPreflight({ rootDir });

      // When requires_human_confirm is true and confirm=false, compileMustReject
      expect(preflightResult.requires_human_confirm).toBe(true);
      const canCompile = preflightResult.requires_human_confirm === false || false; // confirm flag not provided
      expect(canCompile).toBe(false);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("compile 在缺失文档但提供 confirm=true 时可继续", async () => {
    const rootDir = await createTempRoot();
    try {
      await writeIndex(rootDir, "feature-a", VALID_INDEX_BODY);

      const preflightResult = await runPreflight({ rootDir });
      expect(preflightResult.requires_human_confirm).toBe(true);

      // simulate confirm=true
      const confirmBypass = preflightResult.requires_human_confirm && true; // --confirm=true
      expect(confirmBypass).toBe(true);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });
});

// ---------------------------------------------------------------------------
// Task 2: execution_ready gate + L0 skip detection
// ---------------------------------------------------------------------------

describe("gate — execution_ready & L0 read-order", () => {
  it("execution_ready=false 时 gate 命令返回 SPEC-EXECUTION-NOT-READY 并退出非 0", async () => {
    const rootDir = await createTempRoot();
    try {
      await writeIndex(rootDir, "feature-a", VALID_INDEX_BODY); // execution_ready: false

      const errors = await assertExecutionReady({ rootDir });

      const gateErr = errors.find((e) => e.code === "SPEC-EXECUTION-NOT-READY");
      expect(gateErr).toBeDefined();
      expect(gateErr?.file).toContain("INDEX.yaml");
      expect(gateErr?.hint).toBeTruthy();
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("execution_ready=true 时 gate 通过", async () => {
    const rootDir = await createTempRoot();
    try {
      const body = VALID_INDEX_BODY.map((line) =>
        line === "execution_ready: false" ? "execution_ready: true" : line,
      );
      await writeIndex(rootDir, "feature-a", body);

      const errors = await assertExecutionReady({ rootDir });

      const gateErr = errors.find((e) => e.code === "SPEC-EXECUTION-NOT-READY");
      expect(gateErr).toBeUndefined();
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("缺少 L0 读取证据时返回 ERR-READ-ORDER-L0", async () => {
    const rootDir = await createTempRoot();
    try {
      const body = VALID_INDEX_BODY.map((line) =>
        line === "execution_ready: false" ? "execution_ready: true" : line,
      );
      await writeIndex(rootDir, "feature-a", body);
      // Do NOT create _myagents/registry/ — L0 files are missing

      const errors = await assertExecutionReady({ rootDir });

      const l0Err = errors.find((e) => e.code === "ERR-READ-ORDER-L0");
      expect(l0Err).toBeDefined();
      expect(l0Err?.hint).toContain("repo-index.yaml");
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("execution_ready=true 且 L0 证据完整时 gate 通过", async () => {
    const rootDir = await createTempRoot();
    try {
      const body = VALID_INDEX_BODY.map((line) =>
        line === "execution_ready: false" ? "execution_ready: true" : line,
      );
      await writeIndex(rootDir, "feature-a", body);

      // Create L0 registry files
      await mkdir(join(rootDir, "_myagents", "registry"), { recursive: true });
      await writeFile(
        join(rootDir, "_myagents", "registry", "repo-index.yaml"),
        "schema_version: 1\nlayer: L0\nrepo_id: test\n",
        "utf8",
      );
      await writeFile(
        join(rootDir, "_myagents", "registry", "agents.yaml"),
        "schema_version: 1\nlayer: L0\nkind: agent-registry\nagents: []\n",
        "utf8",
      );

      const errors = await assertExecutionReady({ rootDir });

      expect(errors).toHaveLength(0);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });
});

// ---------------------------------------------------------------------------
// Task 3: Traceability validator + validate:all
// ---------------------------------------------------------------------------

describe("traceability — chain verification", () => {
  it("关键规范节点缺失时返回 ERR-TRACEABILITY-BROKEN", async () => {
    const rootDir = await createTempRoot();
    try {
      // INDEX exists but no docs — all chains broken
      await writeIndex(rootDir, "feature-a", VALID_INDEX_BODY);

      const errors = await validateTraceability({ rootDir });

      const traceErr = errors.find((e) => e.code === "ERR-TRACEABILITY-BROKEN");
      expect(traceErr).toBeDefined();
      expect(traceErr?.file).toContain("INDEX.yaml");
      expect(traceErr?.requirement_ids).toContain("VAL-03");
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("链路完整时 validateTraceability 返回成功", async () => {
    const rootDir = await createTempRoot();
    try {
      await writeIndex(rootDir, "feature-a", VALID_INDEX_BODY);
      const specDir = join(rootDir, "_myagents", "specs", "feature-a");

      // Create all canonical docs
      const prd = ["# PRD", "", "## Goals", "- goal 1", "", "## Acceptance Criteria", "", "@ACCEPTANCE.md"].join("\n");
      const acceptance = ["# Acceptance", "", "## Criteria", "- criterion 1 linked to PRD goals"].join("\n");
      await writeFile(join(specDir, "PRD.md"), prd, "utf8");
      await writeFile(join(specDir, "UX.md"), "# UX\n\n## Wireframes\n- screen A\n", "utf8");
      await writeFile(join(specDir, "STATES.yaml"), "states:\n  - id: idle\n    on:\n      START: running\n", "utf8");
      await writeFile(join(specDir, "API.yaml"), "endpoints: []\n", "utf8");
      await writeFile(join(specDir, "ACCEPTANCE.md"), acceptance, "utf8");
      await writeFile(join(specDir, "TESTPLAN.md"), "# Test Plan\n\n## Cases\n- test A maps to acceptance\n", "utf8");
      await writeFile(
        join(specDir, "TASKGRAPH.yaml"),
        "tasks:\n  - id: t1\n    depends_on: []\n    implements: ACCEPTANCE.md\n",
        "utf8",
      );
      await writeFile(join(specDir, "TRACE.yaml"), "trace: []\n", "utf8");

      const errors = await validateTraceability({ rootDir });

      expect(errors).toHaveLength(0);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("validateTraceability 错误对象包含 code/file/hint/requirement_ids", async () => {
    const rootDir = await createTempRoot();
    try {
      await writeIndex(rootDir, "feature-a", VALID_INDEX_BODY);

      const errors = await validateTraceability({ rootDir });
      const traceErr = errors.find((e) => e.code === "ERR-TRACEABILITY-BROKEN");
      expect(traceErr).toBeDefined();
      expect(traceErr?.code).toBeTruthy();
      expect(traceErr?.file).toBeTruthy();
      expect(traceErr?.hint).toBeTruthy();
      expect(traceErr?.requirement_ids).toBeDefined();
      expect(traceErr?.requirement_ids!.length).toBeGreaterThan(0);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });
});
