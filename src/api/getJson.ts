import { ApiError } from "./ApiError";
import { API_URL, INVALID_RESPONSE_MESSAGE } from "./consts";
import { validateResponse } from "./validateResponse";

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
