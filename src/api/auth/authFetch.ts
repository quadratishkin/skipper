import { apiFetch } from "../core";
import { refresh } from "./refresh";
import { getAccessToken, setAccessToken } from "./token";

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

    return apiFetch(path, {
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
