import type { ValidationError } from "./errors/format.js";

export interface ValidationContext {
  rootDir: string;
}

export type ValidatorFn = (context: ValidationContext) => Promise<ValidationError[]>;

export interface ValidateAllResult {
  errors: ValidationError[];
}

export async function runAllValidators(
  context: ValidationContext,
  validators: {
    validateSchema: ValidatorFn;
    validateReference: ValidatorFn;
    validateDependency: ValidatorFn;
    validateTraceability?: ValidatorFn;
  },
): Promise<ValidateAllResult> {
  const errors: ValidationError[] = [];

  // 固定顺序：schema -> reference -> dependency -> traceability
  errors.push(...(await validators.validateSchema(context)));
  errors.push(...(await validators.validateReference(context)));
  errors.push(...(await validators.validateDependency(context)));
  if (validators.validateTraceability) {
    errors.push(...(await validators.validateTraceability(context)));
  }

  return { errors };
}
