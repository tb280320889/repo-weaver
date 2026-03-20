import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { validatePublicSafety } from "../src/validators/public-safety.js";

async function createTempRoot(): Promise<string> {
  return mkdtemp(join(tmpdir(), "spec-validator-public-safety-"));
}

describe("public-safety", () => {
  it("public/ 中文件引用 _myagents/registry/ → ERR-PUBLIC-PRIVATE-REF", async () => {
    const rootDir = await createTempRoot();
    try {
      await mkdir(join(rootDir, "_myagents", "public"), { recursive: true });
      await writeFile(
        join(rootDir, "_myagents", "public", "guide.md"),
        [
          "# Guide",
          "",
          "See _myagents/registry/agents.yaml for roles.",
        ].join("\n"),
        "utf8",
      );

      const errors = await validatePublicSafety({ rootDir });
      const target = errors.find((e) => e.code === "ERR-PUBLIC-PRIVATE-REF");
      expect(target).toBeDefined();
      expect(target?.file).toContain("guide.md");
      expect(target?.requirement_ids).toContain("SPLIT-03");
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("public/ 中文件引用 _myagents/prompts/ → ERR-PUBLIC-PRIVATE-REF", async () => {
    const rootDir = await createTempRoot();
    try {
      await mkdir(join(rootDir, "_myagents", "public"), { recursive: true });
      await writeFile(
        join(rootDir, "_myagents", "public", "roadmap.md"),
        [
          "# Roadmap",
          "",
          "@_myagents/prompts/compilation/prompt.md",
        ].join("\n"),
        "utf8",
      );

      const errors = await validatePublicSafety({ rootDir });
      const target = errors.find((e) => e.code === "ERR-PUBLIC-PRIVATE-REF");
      expect(target).toBeDefined();
      expect(target?.requirement_ids).toContain("VAL-04");
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("public/ 中文件引用 _myagents/specs/ → ERR-PUBLIC-PRIVATE-REF", async () => {
    const rootDir = await createTempRoot();
    try {
      await mkdir(join(rootDir, "_myagents", "public"), { recursive: true });
      await writeFile(
        join(rootDir, "_myagents", "public", "notes.md"),
        [
          "# Notes",
          "",
          "Check _myagents/specs/feature-a/PRD.md for details.",
        ].join("\n"),
        "utf8",
      );

      const errors = await validatePublicSafety({ rootDir });
      const target = errors.find((e) => e.code === "ERR-PUBLIC-PRIVATE-REF");
      expect(target).toBeDefined();
      expect(target?.message).toContain("specs");
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("public/ 中文件无 private 引用 → 返回空数组", async () => {
    const rootDir = await createTempRoot();
    try {
      await mkdir(join(rootDir, "_myagents", "public"), { recursive: true });
      await writeFile(
        join(rootDir, "_myagents", "public", "clean.md"),
        [
          "# Clean Doc",
          "",
          "This document references systems/rust-api and modules/ts-web.",
          "No private paths here.",
        ].join("\n"),
        "utf8",
      );

      const errors = await validatePublicSafety({ rootDir });
      expect(errors).toEqual([]);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("public/ 目录不存在 → 返回空数组（不报错）", async () => {
    const rootDir = await createTempRoot();
    try {
      // No _myagents/public/ directory created
      const errors = await validatePublicSafety({ rootDir });
      expect(errors).toEqual([]);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("错误对象包含 requirement_ids [SPLIT-03, VAL-04]", async () => {
    const rootDir = await createTempRoot();
    try {
      await mkdir(join(rootDir, "_myagents", "public"), { recursive: true });
      await writeFile(
        join(rootDir, "_myagents", "public", "leak.md"),
        [
          "# Leaky Doc",
          "",
          "Private: _myagents/registry/agents.yaml",
        ].join("\n"),
        "utf8",
      );

      const errors = await validatePublicSafety({ rootDir });
      expect(errors.length).toBeGreaterThan(0);
      for (const err of errors) {
        expect(err.requirement_ids).toContain("SPLIT-03");
        expect(err.requirement_ids).toContain("VAL-04");
      }
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });
});
