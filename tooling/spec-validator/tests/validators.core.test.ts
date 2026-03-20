import { describe, expect, it, vi } from "vitest";
import { runAllValidators, type ValidationContext } from "../src/validate-all.js";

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
