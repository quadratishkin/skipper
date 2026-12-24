import { USE_MOCKS } from "../../mocks/config";
import { apiFetch, parseJsonResponse } from "../core";
import { getAccessToken, setAccessToken } from "./token";

export type TokenResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
};

export const isTokenResponse = (value: unknown): value is TokenResponse => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<TokenResponse>;

  return typeof data.access_token === "string" && data.access_token.length > 0;
};

let refreshPromise: Promise<void> | null = null;

const requestRefresh = async (): Promise<void> => {
  if (USE_MOCKS) return;

  // refresh — часть auth-транспорта, поэтому используем apiFetch напрямую,
  // чтобы не было цикла client -> authFetch -> refresh -> client.
  const response = await apiFetch("/auth/refresh", {
    method: "POST",
    credentials: "include",
  });

  try {
    const data = await parseJsonResponse(response, isTokenResponse);

    setAccessToken(data.access_token);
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
