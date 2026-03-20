import type { ValidationContext } from "../validate-all.js";
import type { ValidationError } from "../errors/format.js";

export async function validateDependency(_context: ValidationContext): Promise<ValidationError[]> {
  return [];
}
