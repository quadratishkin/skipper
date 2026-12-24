import { authFetch } from "../auth/authFetch";
import {
  apiFetch,
  parseJsonResponse,
  validateResponse,
  type JsonGuard,
} from "../core";

type RequestOptions = RequestInit & {
  /**
   * Использовать ли авторизацию (заголовок с токеном и refresh при 401).
   * По умолчанию true — большинство запросов требуют пользователя.
   */
  auth?: boolean;
};

const sendRequest = (
  path: string,
  { auth = true, ...init }: RequestOptions = {},
): Promise<Response> => (auth ? authFetch(path, init) : apiFetch(path, init));

/**
 * Единый запрос с разбором и проверкой JSON-ответа.
 */
export const requestJson = async <T>(
  path: string,
  isValid: JsonGuard<T>,
  options?: RequestOptions,
): Promise<T> => parseJsonResponse(await sendRequest(path, options), isValid);

/**
 * Запрос с проверкой статуса, но без разбора JSON.
 * Нужен для ответов, у которых формат тела зависит от статуса.
 */
export const requestResponse = async (
  path: string,
  options?: RequestOptions,
): Promise<Response> => {
  const response = await sendRequest(path, options);

  await validateResponse(response);

  return response;
};

/**
 * Запрос без разбора тела — важен только успешный статус.
 */
export const requestVoid = async (
  path: string,
  options?: RequestOptions,
): Promise<void> => {
  await requestResponse(path, options);
};

/**
 * Публичный JSON-запрос без авторизации.
 * Оставлен как короткое имя для публичных GET-эндпоинтов вроде каталога.
 */
export const getJson = <T>(
  path: string,
  isValid: JsonGuard<T>,
  init?: RequestInit,
): Promise<T> => requestJson(path, isValid, { ...init, auth: false });
