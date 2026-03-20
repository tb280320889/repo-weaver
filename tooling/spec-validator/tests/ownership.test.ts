import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { validateOwnership } from "../src/validators/ownership.js";

async function createTempRoot(): Promise<string> {
  return mkdtemp(join(tmpdir(), "spec-validator-ownership-"));
}

describe("ownership", () => {
  it("systems.yaml 中 owner 为 TBD → ERR-OWNERSHIP-MISSING", async () => {
    const rootDir = await createTempRoot();
    try {
      await writeFile(
        join(rootDir, "systems.yaml"),
        [
          "systems:",
          "  rust-api:",
          "    path: systems/rust-api",
          "    owner: TBD",
          "  ts-web:",
          "    path: systems/ts-web",
          "    owner: alice",
        ].join("\n"),
        "utf8",
      );

      const errors = await validateOwnership({ rootDir });
      const target = errors.find((e) => e.code === "ERR-OWNERSHIP-MISSING");
      expect(target).toBeDefined();
      expect(target?.file).toContain("systems.yaml");
      expect(target?.message).toContain("rust-api");
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("systems.yaml 中 owner 字段缺失 → ERR-OWNERSHIP-MISSING", async () => {
    const rootDir = await createTempRoot();
    try {
      await writeFile(
        join(rootDir, "systems.yaml"),
        [
          "systems:",
          "  rust-api:",
          "    path: systems/rust-api",
        ].join("\n"),
        "utf8",
      );

      const errors = await validateOwnership({ rootDir });
      const target = errors.find((e) => e.code === "ERR-OWNERSHIP-MISSING");
      expect(target).toBeDefined();
      expect(target?.message).toContain("rust-api");
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("systems.yaml 中所有 owner 非空非 TBD → 返回空数组", async () => {
    const rootDir = await createTempRoot();
    try {
      await writeFile(
        join(rootDir, "systems.yaml"),
        [
          "systems:",
          "  rust-api:",
          "    path: systems/rust-api",
          "    owner: alice",
          "  ts-web:",
          "    path: systems/ts-web",
          "    owner: bob",
        ].join("\n"),
        "utf8",
      );

      const errors = await validateOwnership({ rootDir });
      expect(errors).toEqual([]);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("systems.yaml 不存在 → 返回空数组（不报错）", async () => {
    const rootDir = await createTempRoot();
    try {
      const errors = await validateOwnership({ rootDir });
      expect(errors).toEqual([]);
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });

  it("错误对象包含 requirement_ids [VAL-05]", async () => {
    const rootDir = await createTempRoot();
    try {
      await writeFile(
        join(rootDir, "systems.yaml"),
        [
          "systems:",
          "  rust-api:",
          "    path: systems/rust-api",
          "    owner: TBD",
        ].join("\n"),
        "utf8",
      );

      const errors = await validateOwnership({ rootDir });
      expect(errors.length).toBeGreaterThan(0);
      for (const err of errors) {
        expect(err.requirement_ids).toContain("VAL-05");
      }
    } finally {
      await rm(rootDir, { recursive: true, force: true });
    }
  });
});
