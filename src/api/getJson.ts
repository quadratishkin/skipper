import { ApiError } from "./ApiError";
import { API_URL } from "./consts";
import { validateResponse } from "./validateResponse";

const INVALID_RESPONSE_MESSAGE = "Сервер вернул некорректный ответ";

type JsonGuard<T> = (value: unknown) => value is T;

export const getJson = async <T>(
  path: string,
  isValid: JsonGuard<T>,
  init?: RequestInit,
): Promise<T> => {
  const response = await fetch(`${API_URL}${path}`, init);

  await validateResponse(response);

  const data: unknown = await response.json();

  if (!isValid(data)) {
    throw new ApiError("invalid_response", INVALID_RESPONSE_MESSAGE);
  }

  return data;
};
