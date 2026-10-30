export type ApiErrorFields = Record<string, string | string[]>;

export class ApiError extends Error {
  code: string;
  fields?: ApiErrorFields;

  constructor(code: string, message: string, fields?: ApiErrorFields) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.fields = fields;
  }
}
