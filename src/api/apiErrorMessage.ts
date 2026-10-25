import { ApiError } from "./ApiError";

const COMMON_ERROR_MESSAGES: Record<string, string> = {
  too_many_requests: "Слишком много запросов. Попробуйте немного позже.",
  internal_server_error: "Ошибка сервера. Попробуйте позже.",
  service_unavailable: "Внешний сервис временно недоступен. Попробуйте позже.",
};

const COMMON_ERROR_MESSAGES_BY_TEXT: Record<string, string> = {
  "too many requests": COMMON_ERROR_MESSAGES.too_many_requests,
  "internal server error": COMMON_ERROR_MESSAGES.internal_server_error,
  "service unavailable": COMMON_ERROR_MESSAGES.service_unavailable,
};

const DEFAULT_API_ERROR_MESSAGE = "Произошла ошибка";

export const getApiErrorMessage = (
  error: unknown,
  fallback: string,
): string => {
  if (!(error instanceof ApiError)) return fallback;

  const knownMessage =
    COMMON_ERROR_MESSAGES[error.code] ??
    COMMON_ERROR_MESSAGES_BY_TEXT[error.message.toLowerCase()];

  if (knownMessage) return knownMessage;

  if (error.code === "unknown" && error.message === DEFAULT_API_ERROR_MESSAGE) {
    return fallback;
  }

  return error.message || fallback;
};
