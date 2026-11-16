import { API_URL } from "./consts";
import { parseJsonResponse, type JsonGuard } from "./parseJsonResponse";

export const getJson = async <T>(
  path: string,
  isValid: JsonGuard<T>,
  init?: RequestInit,
): Promise<T> => {
  const response = await fetch(`${API_URL}${path}`, init);

  return parseJsonResponse(response, isValid);
};
