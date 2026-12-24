import { ApiError } from "./ApiError";
import { INVALID_RESPONSE_MESSAGE } from "./consts";
import { validateResponse } from "./validateResponse";

export type JsonGuard<T> = (value: unknown) => value is T;

/**
 * Проверяет HTTP-ответ и валидирует JSON перед возвратом в API-слой.
 */
export const parseJsonResponse = async <T>(
  response: Response,
  isValid: JsonGuard<T>,
): Promise<T> => {
  await validateResponse(response);

  const data: unknown = await response.json();

  if (!isValid(data)) {
    throw new ApiError("invalid_response", INVALID_RESPONSE_MESSAGE);
  }

  return data;
};
