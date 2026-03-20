#!/usr/bin/env node
import { runAllValidators } from "./validate-all.js";
import {
  createValidationError,
  renderValidationError,
} from "./errors/format.js";
import { validateSchema } from "./validators/schema.js";
import { validateReference } from "./validators/reference.js";
import { validateDependency } from "./validators/dependency.js";
import { validateTraceability } from "./validators/traceability.js";
import { validatePublicSafety } from "./validators/public-safety.js";
import { validateOwnership } from "./validators/ownership.js";
import { validateBoundary } from "./validators/boundary.js";
import { runPreflight } from "./gates/preflight.js";
import { assertExecutionReady } from "./gates/execution-ready.js";
import {
  computeRegenerationTargets,
  REGEN_RULES,
} from "./rules/incremental.js";

type Mode =
  | "schema"
  | "reference"
  | "dependency"
  | "trace"
  | "public-safety"
  | "ownership"
  | "boundary"
  | "all"
  | "incremental"
  | "preflight"
  | "compile"
  | "gate";

function parseMode(arg: string | undefined): Mode {
  if (
    arg === "schema" ||
    arg === "reference" ||
    arg === "dependency" ||
    arg === "trace" ||
    arg === "public-safety" ||
    arg === "ownership" ||
    arg === "boundary" ||
    arg === "all" ||
    arg === "incremental" ||
    arg === "preflight" ||
    arg === "compile" ||
    arg === "gate"
  ) {
    return arg;
  }
  return "all";
}

function hasFlag(flag: string): boolean {
  return process.argv.includes(flag);
}

/**
 * 收集 --flag 后的所有值，直到下一个 -- 开头的参数或 argv 结束。
 * 支持空格分隔（--changed PRD.md STATES.yaml）和逗号分隔（--changed PRD.md,STATES.yaml）。
 */
function getFlagValues(flag: string): string[] {
  const idx = process.argv.indexOf(flag);
  if (idx === -1) return [];
  const values: string[] = [];
  for (let i = idx + 1; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg.startsWith("--")) break;
    values.push(arg);
  }
  // 同时支持逗号分隔：把每个值再按逗号拆开
  return values.flatMap((v) => v.split(",").map((s) => s.trim()).filter(Boolean));
}

/**
 * 已知合法文档名集合（用于增量输入校验）
 */
const KNOWN_DOCUMENTS = new Set(Object.keys(REGEN_RULES));

async function main(): Promise<void> {
  const mode = parseMode(process.argv[2]);
  const context = { rootDir: process.env.INIT_CWD ?? process.cwd() };
  const confirm = hasFlag("--confirm=true");

  // --- Gate commands ---
  if (mode === "preflight") {
    const result = await runPreflight(context);
    if (result.errors.length > 0) {
      for (const error of result.errors) {
        console.error(renderValidationError(error));
      }
      process.exitCode = 1;
    }
    return;
  }

  if (mode === "compile") {
    const preflight = await runPreflight(context);
    if (preflight.errors.length > 0) {
      if (preflight.requires_human_confirm && !confirm) {
        for (const error of preflight.errors) {
          console.error(renderValidationError(error));
        }
        console.error(
          "[error] compile 拒绝：缺失关键文档，使用 --confirm=true 跳过确认",
        );
        process.exitCode = 1;
        return;
      }
      // confirm=true → log warnings but proceed
      for (const error of preflight.errors) {
        console.warn(renderValidationError(error));
      }
    }
    console.log("[compile] preflight 通过，可继续编译流程");
    return;
  }

  if (mode === "gate") {
    const errors = await assertExecutionReady(context);
    if (errors.length > 0) {
      for (const error of errors) {
        console.error(renderValidationError(error));
      }
      process.exitCode = 1;
    }
    return;
  }

  if (mode === "trace") {
    const errors = await validateTraceability(context);
    if (errors.length > 0) {
      for (const error of errors) {
        console.error(renderValidationError(error));
      }
      process.exitCode = 1;
    }
    return;
  }

  if (mode === "public-safety") {
    const errors = await validatePublicSafety(context);
    if (errors.length > 0) {
      for (const error of errors) {
        console.error(renderValidationError(error));
      }
      process.exitCode = 1;
    }
    return;
  }

  if (mode === "ownership") {
    const errors = await validateOwnership(context);
    if (errors.length > 0) {
      for (const error of errors) {
        console.error(renderValidationError(error));
      }
      process.exitCode = 1;
    }
    return;
  }

  if (mode === "boundary") {
    const errors = await validateBoundary(context);
    if (errors.length > 0) {
      for (const error of errors) {
        console.error(renderValidationError(error));
      }
      process.exitCode = 1;
    }
    return;
  }

  // --- Incremental ---
  if (mode === "incremental") {
    const changedFiles = getFlagValues("--changed");
    if (changedFiles.length === 0) {
      const error = createValidationError({
        code: "ERR-INCREMENTAL-INVALID-INPUT",
        severity: "error",
        message: "--changed 参数为空",
        hint: `示例: --changed PRD.md STATES.yaml`,
        requirement_ids: ["UPD-01"],
      });
      console.error(renderValidationError(error));
      process.exitCode = 1;
      return;
    }

    const unknowns = changedFiles.filter((f) => !KNOWN_DOCUMENTS.has(f));
    if (unknowns.length > 0) {
      const error = createValidationError({
        code: "ERR-INCREMENTAL-INVALID-INPUT",
        severity: "error",
        message: `未知文档: ${unknowns.join(", ")}`,
        hint: `合法文档: ${[...KNOWN_DOCUMENTS].join(", ")}`,
        file: unknowns.join(", "),
        requirement_ids: ["UPD-01"],
      });
      console.error(renderValidationError(error));
      process.exitCode = 1;
      return;
    }

    const humanModified = getFlagValues("--human-modified");
    const result = computeRegenerationTargets(
      changedFiles,
      humanModified.length > 0 ? humanModified : undefined,
    );
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  // --- schema / reference / dependency / trace / all ---
  let errors = [] as Awaited<ReturnType<typeof validateSchema>>;
  if (mode === "schema") {
    errors = await validateSchema(context);
  } else if (mode === "reference") {
    errors = await validateReference(context);
  } else if (mode === "dependency") {
    errors = await validateDependency(context);
  } else {
    // all — schema → reference → dependency → traceability → public-safety → ownership → boundary
    const result = await runAllValidators(context, {
      validateSchema,
      validateReference,
      validateDependency,
      validateTraceability,
      validatePublicSafety,
      validateOwnership,
      validateBoundary,
    });
    errors = result.errors;
  }

  if (errors.length > 0) {
    for (const error of errors) {
      console.error(renderValidationError(error));
    }
    process.exitCode = 1;
  }
}

void main();
