import { ApiError, type ApiErrorFields } from "./ApiError";

const isApiErrorFields = (value: unknown): value is ApiErrorFields =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  Object.values(value).every(
    (item) =>
      typeof item === "string" ||
      (Array.isArray(item) && item.every((entry) => typeof entry === "string")),
  );

export const validateResponse = async (
  response: Response,
): Promise<Response> => {
  if (!response.ok) {
    let code = "unknown";
    let message = "Произошла ошибка";
    let fields: ApiErrorFields | undefined;

    try {
      const data: unknown = await response.json();
      const error =
        typeof data === "object" && data !== null && "error" in data
          ? (data as { error?: unknown }).error
          : null;

      if (typeof error === "object" && error !== null) {
        const parsedError = error as {
          code?: unknown;
          message?: unknown;
          fields?: unknown;
        };

        if (typeof parsedError.code === "string") code = parsedError.code;
        if (typeof parsedError.message === "string") {
          message = parsedError.message;
        }
        if (isApiErrorFields(parsedError.fields)) {
          fields = parsedError.fields;
        }
      }
    } catch {
      /* оставляем дефолт */
    }

    throw new ApiError(code, message, fields);
  }
  return response;
};
