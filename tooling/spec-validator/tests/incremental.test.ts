import { describe, expect, it } from "vitest";
import {
  REGEN_RULES,
  computeRegenerationTargets,
} from "../src/rules/incremental.js";

describe("REGEN_RULES", () => {
  it("PRD.md 映射到 ACCEPTANCE.md", () => {
    expect(REGEN_RULES["PRD.md"]).toEqual(["ACCEPTANCE.md"]);
  });

  it("STATES.yaml 映射到 TASKGRAPH.yaml", () => {
    expect(REGEN_RULES["STATES.yaml"]).toEqual(["TASKGRAPH.yaml"]);
  });
});

describe("computeRegenerationTargets", () => {
  it("PRD.md 变更时输出 regenerate 包含 ACCEPTANCE.md", () => {
    const result = computeRegenerationTargets(["PRD.md"]);
    expect(result.changed).toEqual(["PRD.md"]);
    expect(result.regenerate).toContain("ACCEPTANCE.md");
    expect(result.reasons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ source: "PRD.md", target: "ACCEPTANCE.md" }),
      ]),
    );
  });

  it("STATES.yaml 变更时输出 regenerate 包含 TASKGRAPH.yaml", () => {
    const result = computeRegenerationTargets(["STATES.yaml"]);
    expect(result.changed).toEqual(["STATES.yaml"]);
    expect(result.regenerate).toContain("TASKGRAPH.yaml");
    expect(result.reasons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: "STATES.yaml",
          target: "TASKGRAPH.yaml",
        }),
      ]),
    );
  });

  it("多文件变更时输出去重后的字典序结果", () => {
    const result = computeRegenerationTargets([
      "STATES.yaml",
      "PRD.md",
      "PRD.md",
    ]);
    expect(result.changed).toEqual(["PRD.md", "STATES.yaml"]);
    expect(result.regenerate).toEqual(["ACCEPTANCE.md", "TASKGRAPH.yaml"]);
  });

  it("未知文件变更时返回空 regenerate", () => {
    const result = computeRegenerationTargets(["README.md"]);
    expect(result.regenerate).toEqual([]);
  });

  it("空输入返回空结果", () => {
    const result = computeRegenerationTargets([]);
    expect(result.changed).toEqual([]);
    expect(result.regenerate).toEqual([]);
    expect(result.reasons).toEqual([]);
  });
});
