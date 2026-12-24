import { API_URL } from "./consts";

/**
 * Единственная точка выхода в сеть для API-слоя.
 * Абсолютные URL (например, подписанные ссылки на файлы) идут через fetchUrl,
 * остальные запросы — через apiFetch с добавлением базового API_URL.
 */
export const fetchUrl = (url: string, init?: RequestInit): Promise<Response> =>
  fetch(url, init);

export const apiFetch = (path: string, init?: RequestInit): Promise<Response> =>
  fetchUrl(`${API_URL}${path}`, init);
