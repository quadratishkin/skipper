import { getMockUser } from "../../mocks/auth";
import { USE_MOCKS } from "../../mocks/config";
import { UserRole } from "../../types/user";
import { requestJson, requestResponse, requestVoid } from "../client";
import {
  ApiError,
  INVALID_RESPONSE_MESSAGE,
  getMappedErrorMessage,
} from "../core";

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

const isUserRole = (value: unknown): value is UserRole =>
  value === UserRole.MENTOR ||
  value === UserRole.MENTEE ||
  value === UserRole.ADMIN ||
  value === UserRole.SUPERUSER;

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

export const getMe = async (): Promise<User> => {
  if (USE_MOCKS) return getMockUser();

  return requestJson("/user/me", isUser, { method: "GET" });
};

export const updateMe = async (
  payload: UpdateUserPayload,
): Promise<User | null> => {
  if (USE_MOCKS) return null;

  const response = await requestResponse("/user/me", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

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

export const deleteAccount = async (currentPassword: string): Promise<void> => {
  if (USE_MOCKS) return;

  await requestVoid("/user/me", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ current_password: currentPassword }),
  });
};

const DELETE_ACCOUNT_ERROR_MESSAGES: Record<string, string> = {
  invalid_current_password: "Неверный текущий пароль",
};

export const getDeleteAccountErrorMessage = (error: unknown): string =>
  getMappedErrorMessage(
    error,
    DELETE_ACCOUNT_ERROR_MESSAGES,
    "Не удалось удалить аккаунт",
  );
