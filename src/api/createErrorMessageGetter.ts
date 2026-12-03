import { ApiError } from "./ApiError";
import { getApiErrorMessage } from "./apiErrorMessage";

export const getMappedErrorMessage = (
  error: unknown,
  messages: Record<string, string>,
  fallback: string,
): string => {
  if (error instanceof ApiError) {
    const knownMessage = messages[error.code];

    if (knownMessage) return knownMessage;
  }

  return getApiErrorMessage(error, fallback);
};

export const createErrorMessageGetter = (
  messages: Record<string, string>,
  fallback: string,
) => {
  return (error: unknown): string =>
    getMappedErrorMessage(error, messages, fallback);
};
