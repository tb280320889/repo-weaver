#!/usr/bin/env node
import { runAllValidators } from "./validate-all.js";
import { renderValidationError } from "./errors/format.js";
import { validateSchema } from "./validators/schema.js";
import { validateReference } from "./validators/reference.js";
import { validateDependency } from "./validators/dependency.js";

type Mode = "schema" | "reference" | "dependency" | "all";

function parseMode(arg: string | undefined): Mode {
  if (arg === "schema" || arg === "reference" || arg === "dependency" || arg === "all") {
    return arg;
  }
  return "all";
}

async function main(): Promise<void> {
  const mode = parseMode(process.argv[2]);
  const context = { rootDir: process.env.INIT_CWD ?? process.cwd() };

  let errors = [] as Awaited<ReturnType<typeof validateSchema>>;
  if (mode === "schema") {
    errors = await validateSchema(context);
  } else if (mode === "reference") {
    errors = await validateReference(context);
  } else if (mode === "dependency") {
    errors = await validateDependency(context);
  } else {
    const result = await runAllValidators(context, {
      validateSchema,
      validateReference,
      validateDependency,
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
