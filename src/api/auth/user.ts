import { getMockUser } from "../../mocks/auth";
import { USE_MOCKS } from "../../mocks/config";
import { UserRole } from "../../types/user";
import { ApiError } from "../ApiError";
import { INVALID_RESPONSE_MESSAGE } from "../consts";
import { getMappedErrorMessage } from "../createErrorMessageGetter";
import { parseJsonResponse } from "../parseJsonResponse";
import { validateResponse } from "../validateResponse";
import { authFetch } from "./session";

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

export const deleteAccount = async (currentPassword: string): Promise<void> => {
  if (USE_MOCKS) return;

  const response = await authFetch("/user/me", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ current_password: currentPassword }),
  });

  await validateResponse(response);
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
