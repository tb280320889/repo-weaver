import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { validateBoundary } from "../src/validators/boundary.js";

async function createTempRoot(): Promise<string> {
  return mkdtemp(join(tmpdir(), "spec-validator-boundary-"));
}

describe("boundary", () => {
  it("implementer 角色 writes 包含 forbidden 路径 → ERR-BOUNDARY-WRITE-FORBIDDEN", async () => {
    const rootDir = await createTempRoot();
    try {
      await mkdir(join(rootDir, "_myagents", "registry"), { recursive: true });
      await writeFile(
        join(rootDir, "_myagents", "registry", "agents.yaml"),
        [
          "agents:",
          "  - id: implementer",
          "    writes:",
          "      - /systems/**",
          "      - /_myagents/specs/**",
          "    forbidden:",
          "      - /_myagents/specs/*",
          "      - /_myagents/registry/agents.yaml",
          "    reads:",
          "      - /AGENTS.md",
        ].join("\n"),
        "utf8",
      );

      const errors = await validateBoundary({ rootDir });
      const target = errors.find((e) => e.code === "ERR-BOUNDARY-WRITE-FORBIDDEN");
      expect(target).toBeDefined();
      expect(target?.message).toContain("implementer");
      expect(target?.requirement_ids).toContain("BOUND-02");
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("spec-compiler forbidden 缺少 /systems/** → ERR-BOUNDARY-INCOMPLETE", async () => {
    const rootDir = await createTempRoot();
    try {
      await mkdir(join(rootDir, "_myagents", "registry"), { recursive: true });
      await writeFile(
        join(rootDir, "_myagents", "registry", "agents.yaml"),
        [
          "agents:",
          "  - id: spec-compiler",
          "    writes:",
          "      - /_myagents/specs/**",
          "    forbidden:",
          "      - /modules/**",
          "    reads:",
          "      - /_myagents/**",
        ].join("\n"),
        "utf8",
      );

      const errors = await validateBoundary({ rootDir });
      const target = errors.find(
        (e) => e.code === "ERR-BOUNDARY-INCOMPLETE" && e.message.includes("spec-compiler"),
      );
      expect(target).toBeDefined();
      expect(target?.message).toContain("/systems/**");
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("implementer 角色写入 systems/rust-api/ → 通过（空数组）", async () => {
    const rootDir = await createTempRoot();
    try {
      await mkdir(join(rootDir, "_myagents", "registry"), { recursive: true });
      await writeFile(
        join(rootDir, "_myagents", "registry", "agents.yaml"),
        [
          "agents:",
          "  - id: implementer",
          "    writes:",
          "      - /systems/**",
          "      - /modules/**",
          "    forbidden:",
          "      - /_myagents/specs/*",
          "      - /_myagents/registry/agents.yaml",
          "    reads:",
          "      - /AGENTS.md",
        ].join("\n"),
        "utf8",
      );

      const errors = await validateBoundary({ rootDir });
      // implementer writes /systems/** which is NOT in forbidden — no write-forbidden overlap
      const writeErrors = errors.filter((e) => e.code === "ERR-BOUNDARY-WRITE-FORBIDDEN");
      expect(writeErrors).toHaveLength(0);
      // implementer forbidden includes /_myagents/specs/* — required entry present, no incomplete
      const incompleteErrors = errors.filter(
        (e) => e.code === "ERR-BOUNDARY-INCOMPLETE" && e.message.includes("implementer"),
      );
      expect(incompleteErrors).toHaveLength(0);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("spec-compiler forbidden 只有 /modules/** 缺少 /systems/** → ERR-BOUNDARY-INCOMPLETE", async () => {
    const rootDir = await createTempRoot();
    try {
      await mkdir(join(rootDir, "_myagents", "registry"), { recursive: true });
      await writeFile(
        join(rootDir, "_myagents", "registry", "agents.yaml"),
        [
          "agents:",
          "  - id: spec-compiler",
          "    writes:",
          "      - /_myagents/specs/**",
          "    forbidden:",
          "      - /modules/**",
          "    reads:",
          "      - /_myagents/**",
        ].join("\n"),
        "utf8",
      );

      const errors = await validateBoundary({ rootDir });
      const target = errors.find(
        (e) => e.code === "ERR-BOUNDARY-INCOMPLETE" && e.message.includes("spec-compiler"),
      );
      expect(target).toBeDefined();
      expect(target?.message).toContain("/systems/**");
      // No write-forbidden error since writes don't overlap with forbidden
      const writeErrors = errors.filter((e) => e.code === "ERR-BOUNDARY-WRITE-FORBIDDEN");
      expect(writeErrors).toHaveLength(0);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("agents.yaml 中角色缺少 reads/writes/forbidden → ERR-BOUNDARY-INCOMPLETE", async () => {
    const rootDir = await createTempRoot();
    try {
      await mkdir(join(rootDir, "_myagents", "registry"), { recursive: true });
      await writeFile(
        join(rootDir, "_myagents", "registry", "agents.yaml"),
        [
          "agents:",
          "  - id: spec-compiler",
          "    writes:",
          "      - /_myagents/specs/**",
          "    reads:",
          "      - /_myagents/**",
          "    # forbidden missing",
          "  - id: planner",
          "    writes:",
          "      - /_myagents/specs/**/TASKGRAPH.yaml",
          "    forbidden:",
          "      - /systems/**",
          "    # reads missing",
        ].join("\n"),
        "utf8",
      );

      const errors = await validateBoundary({ rootDir });
      const incompleteErrors = errors.filter((e) => e.code === "ERR-BOUNDARY-INCOMPLETE");
      // spec-compiler: missing forbidden (structural) + missing required forbidden entries
      // planner: missing reads (structural)
      expect(incompleteErrors.length).toBeGreaterThanOrEqual(2);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("错误对象包含 requirement_ids [BOUND-02, BOUND-03]", async () => {
    const rootDir = await createTempRoot();
    try {
      await mkdir(join(rootDir, "_myagents", "registry"), { recursive: true });
      await writeFile(
        join(rootDir, "_myagents", "registry", "agents.yaml"),
        [
          "agents:",
          "  - id: spec-compiler",
          "    writes:",
          "      - /_myagents/specs/**",
          "    forbidden:",
          "      - /modules/**",
          "    reads:",
          "      - /_myagents/**",
        ].join("\n"),
        "utf8",
      );

      const errors = await validateBoundary({ rootDir });
      expect(errors.length).toBeGreaterThan(0);
      for (const err of errors) {
        expect(err.requirement_ids).toContain("BOUND-02");
        expect(err.requirement_ids).toContain("BOUND-03");
      }
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });
});
