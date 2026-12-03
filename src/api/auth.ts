import { ApiError } from "./ApiError";
import { getApiErrorMessage } from "./apiErrorMessage";
import type { LoginForm, RegisterForm } from "./authSchema";
import { API_URL, INVALID_RESPONSE_MESSAGE } from "./consts";
import { parseJsonResponse } from "./parseJsonResponse";
import { getAccessToken, setAccessToken } from "./token";
import { validateResponse } from "./validateResponse";
import { MIN_PASSWORD_LENGTH } from "../constants/values";
import { getMockUser } from "../mocks/auth";
import { USE_MOCKS } from "../mocks/config";
import { UserRole } from "../types/user";

/* ============================================================
   ТИПЫ
   ============================================================ */

const isUserRole = (value: unknown): value is UserRole =>
  value === UserRole.MENTOR ||
  value === UserRole.MENTEE ||
  value === UserRole.ADMIN;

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

const isUser = (value: unknown): value is User => {
  if (typeof value !== "object" || value === null) return false;

  const user = value as Partial<User>;

  return (
    typeof user.id === "number" &&
    typeof user.name === "string" &&
    typeof user.last_name === "string" &&
    typeof user.email === "string" &&
    isUserRole(user.role)
  );
};

const isAvatarResponse = (value: unknown): value is AvatarResponse => {
  if (typeof value !== "object" || value === null) return false;

  return typeof (value as Partial<AvatarResponse>).avatar_url === "string";
};

const parseTokenResponse = async (response: Response): Promise<void> => {
  const data: unknown = await response.json();

  if (!isTokenResponse(data)) {
    throw new ApiError("invalid_response", INVALID_RESPONSE_MESSAGE);
  }

  setAccessToken(data.access_token);
};

export type User = {
  id: number;
  name: string;
  last_name: string;
  date_of_birth?: string;
  email: string;
  role: UserRole;
  phone_number?: string;
  avatar_url?: string;
};

export type UpdateUserPayload = Partial<
  Pick<User, "name" | "last_name" | "phone_number">
>;

export type AvatarResponse = {
  avatar_url: string;
};

export type EmailRequest = {
  email: string;
};

export type VerifyEmailRequest = {
  token: string;
};

export type ResetPasswordRequest = {
  token: string;
  new_password: string;
};

/* ============================================================
   ВХОД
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

/* ============================================================
   РЕГИСТРАЦИЯ
   ============================================================ */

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
   ВОССТАНОВЛЕНИЕ ПАРОЛЯ И ПОДТВЕРЖДЕНИЕ EMAIL
   ============================================================ */

export const requestPasswordReset = async (email: string): Promise<void> => {
  const normalizedEmail = email.trim();

  if (!normalizedEmail) {
    throw new ApiError("validation_error", "Введите email.");
  }

  if (USE_MOCKS) return;

  const response = await fetch(`${API_URL}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email: normalizedEmail } satisfies EmailRequest),
  });

  await validateResponse(response);
};

export const resetPassword = async (
  token: string,
  newPassword: string,
): Promise<void> => {
  const normalizedToken = token.trim();

  if (!normalizedToken) {
    throw new ApiError("validation_error", "Ссылка недействительна.");
  }

  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    throw new ApiError(
      "validation_error",
      `Минимум ${MIN_PASSWORD_LENGTH} символов.`,
    );
  }

  if (USE_MOCKS) return;

  const response = await fetch(`${API_URL}/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      token: normalizedToken,
      new_password: newPassword,
    } satisfies ResetPasswordRequest),
  });

  await validateResponse(response);
};

export const verifyEmail = async (token: string): Promise<void> => {
  const normalizedToken = token.trim();

  if (!normalizedToken) {
    throw new ApiError("validation_error", "Ссылка недействительна.");
  }

  if (USE_MOCKS) return;

  const response = await fetch(`${API_URL}/auth/verify-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      token: normalizedToken,
    } satisfies VerifyEmailRequest),
  });

  await validateResponse(response);
};

export const resendEmailVerification = async (email: string): Promise<void> => {
  const normalizedEmail = email.trim();

  if (!normalizedEmail) {
    throw new ApiError("validation_error", "Введите email.");
  }

  if (USE_MOCKS) return;

  const response = await fetch(`${API_URL}/auth/resend-verification`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email: normalizedEmail } satisfies EmailRequest),
  });

  await validateResponse(response);
};

const AUTH_FLOW_ERROR_MESSAGES: Record<string, string> = {
  email_already_verified: "Email уже подтверждён.",
  invalid_email_verification_token: "Ссылка недействительна или устарела.",
  invalid_reset_token: "Ссылка недействительна или устарела.",
  invalid_token: "Ссылка недействительна или устарела.",
  too_many_requests: "Слишком много запросов. Попробуйте позже.",
  validation_error: "Проверьте правильность заполнения.",
};

export const getAuthFlowErrorMessage = (
  error: unknown,
  fallback: string,
): string => {
  if (error instanceof ApiError) {
    const knownMessage = AUTH_FLOW_ERROR_MESSAGES[error.code];

    if (knownMessage) return knownMessage;
  }

  return getApiErrorMessage(error, fallback);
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

export const authFetch = async (
  path: string,
  init: RequestInit = {},
): Promise<Response> => {
  const send = (): Promise<Response> => {
    const token = getAccessToken();
    const headers = new Headers(init.headers);

    if (token) headers.set("X-App-Authorization", `Bearer ${token}`);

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
   ТЕКУЩИЙ ПОЛЬЗОВАТЕЛЬ
   ============================================================ */

export const getMe = async (): Promise<User> => {
  if (USE_MOCKS) return getMockUser();

  const response = await authFetch("/user/me", { method: "GET" });

  return parseJsonResponse(response, isUser);
};

export const updateMe = async (
  payload: UpdateUserPayload,
): Promise<User | null> => {
  if (USE_MOCKS) return null;

  const response = await authFetch("/user/me", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  await validateResponse(response);

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();

  if (!text) return null;

  let data: unknown;

  try {
    data = JSON.parse(text);
  } catch {
    throw new ApiError("invalid_response", INVALID_RESPONSE_MESSAGE);
  }

  if (!isUser(data)) {
    throw new ApiError("invalid_response", INVALID_RESPONSE_MESSAGE);
  }

  return data;
};

/* ============================================================
   УДАЛЕНИЕ АККАУНТА
   ============================================================ */

export const deleteAccount = async (currentPassword: string): Promise<void> => {
  if (USE_MOCKS) return;

  const response = await authFetch("/user/me", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ current_password: currentPassword }),
  });

  await validateResponse(response);
};

export const getDeleteAccountErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError && error.code === "invalid_current_password") {
    return "Неверный текущий пароль";
  }

  return getApiErrorMessage(error, "Не удалось удалить аккаунт");
};

/* ============================================================
   ФОТО ПРОФИЛЯ
   ============================================================ */

const AVATAR_ERROR_MESSAGES: Record<string, string> = {
  validation_error: "Некорректное изображение. Выберите JPEG или PNG.",
  unauthorized: "Требуется авторизация. Войдите в аккаунт.",
  invalid_refresh_token: "Требуется авторизация. Войдите в аккаунт.",
  user_not_found: "Пользователь не найден. Попробуйте войти заново.",
  payload_too_large: "Файл больше 5 МБ. Выберите изображение меньше.",
  invalid_request: "Неподдерживаемый формат. Выберите JPEG или PNG.",
};

export const getAvatarErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) {
    const knownMessage = AVATAR_ERROR_MESSAGES[error.code];

    if (knownMessage) return knownMessage;
  }

  return getApiErrorMessage(error, "Не удалось загрузить фото");
};

export const uploadAvatar = async (file: File): Promise<string> => {
  if (USE_MOCKS) return URL.createObjectURL(file);

  const formData = new FormData();
  formData.append("file", file);

  const response = await authFetch("/user/avatar", {
    method: "POST",
    body: formData,
  });
  const data = await parseJsonResponse(response, isAvatarResponse);

  return data.avatar_url;
};

export const deleteAvatar = async (): Promise<void> => {
  if (USE_MOCKS) return;

  const response = await authFetch("/user/avatar", {
    method: "DELETE",
  });

  await validateResponse(response);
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
