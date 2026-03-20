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
    validatePublicSafety?: ValidatorFn;
    validateOwnership?: ValidatorFn;
    validateBoundary?: ValidatorFn;
  },
): Promise<ValidateAllResult> {
  const errors: ValidationError[] = [];

  // 固定顺序：schema -> reference -> dependency -> traceability -> public-safety -> ownership -> boundary
  errors.push(...(await validators.validateSchema(context)));
  errors.push(...(await validators.validateReference(context)));
  errors.push(...(await validators.validateDependency(context)));
  if (validators.validateTraceability) {
    errors.push(...(await validators.validateTraceability(context)));
  }
  if (validators.validatePublicSafety) {
    errors.push(...(await validators.validatePublicSafety(context)));
  }
  if (validators.validateOwnership) {
    errors.push(...(await validators.validateOwnership(context)));
  }
  if (validators.validateBoundary) {
    errors.push(...(await validators.validateBoundary(context)));
  }

  return { errors };
}
