import { readFile } from "node:fs/promises";
import { parseDocument } from "yaml";
import type { ValidationError } from "../errors/format.js";

export interface YamlLoadSuccess<T = unknown> {
  ok: true;
  data: T;
}

export interface YamlLoadFailure {
  ok: false;
  error: ValidationError;
}

export type YamlLoadResult<T = unknown> = YamlLoadSuccess<T> | YamlLoadFailure;

export async function loadYamlFile<T = unknown>(
  filePath: string,
  codeOnParseError: string,
  hint: string,
  requirementIds: string[],
): Promise<YamlLoadResult<T>> {
  let source: string;
  try {
    source = await readFile(filePath, "utf8");
  } catch (error) {
    return {
      ok: false,
      error: {
        code: `${codeOnParseError}-IO`,
        severity: "error",
        message: error instanceof Error ? error.message : "failed to read yaml file",
        file: filePath,
        hint,
        requirement_ids: requirementIds,
      },
    };
  }
  const doc = parseDocument(source, {
    prettyErrors: true,
    strict: true,
  });

  if (doc.errors.length > 0) {
    const first = doc.errors[0];
    return {
      ok: false,
      error: {
        code: codeOnParseError,
        severity: "error",
        message: first.message,
        file: filePath,
        hint,
        requirement_ids: requirementIds,
      },
    };
  }

  return {
    ok: true,
    data: doc.toJS() as T,
  };
}
