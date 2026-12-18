import { USE_MOCKS } from "../../mocks/config";
import { ApiError } from "../ApiError";
import type { LoginForm, RegisterForm } from "../authSchema";
import { API_URL, INVALID_RESPONSE_MESSAGE } from "../consts";
import { getAccessToken, setAccessToken } from "../token";
import { validateResponse } from "../validateResponse";

/* ============================================================
   ТОКЕНЫ
   ============================================================ */

type TokenResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
};

const isTokenResponse = (value: unknown): value is TokenResponse => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<TokenResponse>;

  return typeof data.access_token === "string" && data.access_token.length > 0;
};

const parseTokenResponse = async (response: Response): Promise<void> => {
  const data: unknown = await response.json();

  if (!isTokenResponse(data)) {
    throw new ApiError("invalid_response", INVALID_RESPONSE_MESSAGE);
  }

  setAccessToken(data.access_token);
};

/* ============================================================
   ВХОД И РЕГИСТРАЦИЯ
   ============================================================ */

export const login = async ({ email, password }: LoginForm): Promise<void> => {
  if (USE_MOCKS) return;

  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password }),
  });

  await validateResponse(response);
  await parseTokenResponse(response);
};

export const register = async ({
  email,
  password,
  name,
  last_name,
}: Omit<
  RegisterForm,
  "passwordRepeat" | "agreement" | "distributionAgreement"
>): Promise<void> => {
  if (USE_MOCKS) return;

  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      email,
      name,
      last_name,
      password,
    }),
  });

  await validateResponse(response);
};

/* ============================================================
   ОБНОВЛЕНИЕ ACCESS-ТОКЕНА
   ============================================================ */

let refreshPromise: Promise<void> | null = null;

const requestRefresh = async (): Promise<void> => {
  if (USE_MOCKS) return;

  const response = await fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
  });

  try {
    await validateResponse(response);
    await parseTokenResponse(response);
  } catch (error) {
    setAccessToken(null);
    throw error;
  }
};

export const refresh = (force = false): Promise<void> => {
  if (!force && getAccessToken()) return Promise.resolve();

  if (!refreshPromise) {
    refreshPromise = requestRefresh().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
};

/* ============================================================
   ЗАПРОСЫ С АВТОРИЗАЦИЕЙ
   ============================================================ */

const isDevBasicAuthHost = () =>
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1" ||
  window.location.hostname === "dev.tskipper.ru";

export const authFetch = async (
  path: string,
  init: RequestInit = {},
): Promise<Response> => {
  const send = (): Promise<Response> => {
    const token = getAccessToken();
    const headers = new Headers(init.headers);

    if (token) {
      const authorization = `Bearer ${token}`;

      // На dev Authorization занят Basic Auth, nginx перекладывает кастомный
      // заголовок в Authorization для бэкенда. В prod отправляем оба варианта.
      headers.set("X-App-Authorization", authorization);

      if (!isDevBasicAuthHost()) {
        headers.set("Authorization", authorization);
      }
    }

    return fetch(`${API_URL}${path}`, {
      ...init,
      headers,
      credentials: "include",
    });
  };

  let response = await send();

  if (response.status !== 401) return response;

  try {
    // Принудительно обновляем пару токенов и повторяем запрос один раз
    await refresh(true);
  } catch (error) {
    setAccessToken(null);
    throw error;
  }

  response = await send();

  if (response.status === 401) {
    setAccessToken(null);
  }

  return response;
};

/* ============================================================
   ВЫХОД
   ============================================================ */

export const logout = async (): Promise<void> => {
  if (USE_MOCKS) {
    setAccessToken(null);
    return;
  }

  try {
    const response = await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
    await validateResponse(response);
  } finally {
    setAccessToken(null);
  }
};
