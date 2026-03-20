export interface ValidationError {
  code: string;
  severity: "error" | "warn";
  message: string;
  file?: string;
  line?: number;
  column?: number;
  hint?: string;
  requirement_ids?: string[];
}

export function createValidationError(error: ValidationError): ValidationError {
  return error;
}

export function renderValidationError(error: ValidationError): string {
  const location = error.file ? ` (${error.file}${error.line ? `:${error.line}` : ""})` : "";
  const hint = error.hint ? ` hint=${error.hint}` : "";
  return `[${error.severity}] ${error.code}${location}: ${error.message}${hint}`;
}
