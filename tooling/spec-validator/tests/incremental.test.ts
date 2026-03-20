import { execSync } from "node:child_process";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  REGEN_RULES,
  computeRegenerationTargets,
} from "../src/rules/incremental.js";
import {
  createValidationError,
  renderValidationError,
} from "../src/errors/format.js";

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

describe("ERR-INCREMENTAL-INVALID-INPUT 错误格式", () => {
  it("空 --changed 返回统一错误 envelope", () => {
    const error = createValidationError({
      code: "ERR-INCREMENTAL-INVALID-INPUT",
      severity: "error",
      message: "--changed 参数为空",
      hint: "示例: --changed PRD.md STATES.yaml",
      requirement_ids: ["UPD-01"],
    });

    const rendered = renderValidationError(error);
    expect(rendered).toContain("ERR-INCREMENTAL-INVALID-INPUT");
    expect(rendered).toContain("--changed 参数为空");
    expect(rendered).toContain("hint=");
  });

  it("未知文档返回统一错误 envelope", () => {
    const error = createValidationError({
      code: "ERR-INCREMENTAL-INVALID-INPUT",
      severity: "error",
      message: "未知文档: README.md",
      hint: "合法文档: PRD.md, STATES.yaml",
      file: "README.md",
      requirement_ids: ["UPD-01"],
    });

    const rendered = renderValidationError(error);
    expect(rendered).toContain("ERR-INCREMENTAL-INVALID-INPUT");
    expect(rendered).toContain("README.md");
    expect(rendered).toContain("hint=");
  });
});

describe("human-modified filtering", () => {
  it("基础过滤：PRD.md 变更 + ACCEPTANCE.md human-modified", () => {
    const result = computeRegenerationTargets(["PRD.md"], ["ACCEPTANCE.md"]);
    expect(result.regenerate).not.toContain("ACCEPTANCE.md");
    expect(result.require_confirm).toEqual([
      expect.objectContaining({ source: "PRD.md", target: "ACCEPTANCE.md" }),
    ]);
  });

  it("混合场景：多源变更 + 部分 human-modified", () => {
    const result = computeRegenerationTargets(
      ["PRD.md", "STATES.yaml"],
      ["ACCEPTANCE.md"],
    );
    expect(result.regenerate).toEqual(["TASKGRAPH.yaml"]);
    expect(result.require_confirm).toEqual([
      expect.objectContaining({ source: "PRD.md", target: "ACCEPTANCE.md" }),
    ]);
  });

  it("全部 human-modified：regenerate 为空", () => {
    const result = computeRegenerationTargets(
      ["PRD.md", "STATES.yaml"],
      ["ACCEPTANCE.md", "TASKGRAPH.yaml"],
    );
    expect(result.regenerate).toEqual([]);
    expect(result.require_confirm).toHaveLength(2);
  });

  it("无 humanModified 参数（向后兼容）", () => {
    const result = computeRegenerationTargets(["PRD.md"]);
    expect(result.regenerate).toContain("ACCEPTANCE.md");
    expect(result.require_confirm).toEqual([]);
  });

  it("空 humanModified 列表等同于不传参数", () => {
    const withEmpty = computeRegenerationTargets(["PRD.md"], []);
    const without = computeRegenerationTargets(["PRD.md"]);
    expect(withEmpty).toEqual(without);
  });

  it("CLI 集成：--human-modified 区分 regenerate 与 require_confirm", () => {
    const cli = resolve(__dirname, "../src/cli.ts");
    const npx = process.platform === "win32" ? "npx" : "npx";
    let stdout: string;
    try {
      stdout = execSync(
        `${npx} tsx ${cli} incremental --changed PRD.md --human-modified ACCEPTANCE.md`,
        { encoding: "utf8", cwd: resolve(__dirname, "..") },
      );
    } catch (err: any) {
      stdout = err.stdout ?? "";
    }
    const parsed = JSON.parse(stdout);
    expect(parsed.regenerate).not.toContain("ACCEPTANCE.md");
    expect(parsed.require_confirm).toEqual([
      expect.objectContaining({ target: "ACCEPTANCE.md" }),
    ]);
  });
});

describe("CLI: validate:incremental", () => {
  const cli = resolve(__dirname, "../src/cli.ts");
  const npx = process.platform === "win32" ? "npx" : "npx";

  function runCli(args: string): {
    stdout: string;
    stderr: string;
    status: number;
  } {
    try {
      const stdout = execSync(`${npx} tsx ${cli} incremental ${args}`, {
        encoding: "utf8",
        cwd: resolve(__dirname, ".."),
      });
      return { stdout, stderr: "", status: 0 };
    } catch (err: any) {
      return {
        stdout: err.stdout ?? "",
        stderr: err.stderr ?? "",
        status: err.status ?? 1,
      };
    }
  }

  it("--changed PRD.md 输出包含 ACCEPTANCE.md", () => {
    const { stdout, status } = runCli("--changed PRD.md");
    expect(status).toBe(0);
    const parsed = JSON.parse(stdout);
    expect(parsed.regenerate).toContain("ACCEPTANCE.md");
  });

  it("--changed STATES.yaml,TASKGRAPH.yaml 输出包含 TASKGRAPH.yaml", () => {
    const { stdout, status } = runCli("--changed STATES.yaml");
    expect(status).toBe(0);
    const parsed = JSON.parse(stdout);
    expect(parsed.regenerate).toContain("TASKGRAPH.yaml");
  });

  it("空 --changed 返回错误退出码与 ERR-INCREMENTAL-INVALID-INPUT", () => {
    const { stderr, status } = runCli("");
    expect(status).not.toBe(0);
    expect(stderr).toContain("ERR-INCREMENTAL-INVALID-INPUT");
  });

  it("未知文档返回错误退出码", () => {
    const { stderr, status } = runCli("--changed README.md");
    expect(status).not.toBe(0);
    expect(stderr).toContain("ERR-INCREMENTAL-INVALID-INPUT");
  });
});
