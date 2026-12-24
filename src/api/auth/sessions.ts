import {
  deleteMockSession,
  getMockSessions,
  logoutAllMockSessions,
  USE_MOCKS,
} from "../../mocks";
import { requestJson, requestVoid } from "../client";
import { ApiError, getApiErrorMessage } from "../core";

export type AuthSession = {
  id: number;
  device: string;
  created_at: string;
  last_used_at: string;
  expires_at: string;
  is_current: boolean | null;
};

type SessionsResponse = {
  sessions: AuthSession[];
};

const isAuthSession = (value: unknown): value is AuthSession => {
  if (typeof value !== "object" || value === null) return false;

  const session = value as Partial<AuthSession>;

  return (
    typeof session.id === "number" &&
    typeof session.device === "string" &&
    typeof session.created_at === "string" &&
    typeof session.last_used_at === "string" &&
    typeof session.expires_at === "string" &&
    (typeof session.is_current === "boolean" || session.is_current === null)
  );
};

const isSessionsResponse = (value: unknown): value is SessionsResponse => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<SessionsResponse>;

  return Array.isArray(data.sessions) && data.sessions.every(isAuthSession);
};

export const getAuthSessions = async (): Promise<AuthSession[]> => {
  if (USE_MOCKS) return getMockSessions();

  const data = await requestJson("/auth/sessions", isSessionsResponse, {
    method: "GET",
  });

  return data.sessions;
};

export const deleteAuthSession = async (id: number): Promise<void> => {
  if (USE_MOCKS) {
    if (!deleteMockSession(id)) {
      throw new ApiError("session_not_found", "Session not found");
    }

    return;
  }

  await requestVoid(`/auth/sessions/${id}`, {
    method: "DELETE",
  });
};

export const logoutAllSessions = async (): Promise<void> => {
  if (USE_MOCKS) {
    logoutAllMockSessions();
    return;
  }

  await requestVoid("/auth/logout-all", { method: "POST" });
};

export const getSessionsErrorMessage = (error: unknown): string =>
  getApiErrorMessage(error, "Не удалось загрузить сессии");

export const getSessionDeleteErrorMessage = (error: unknown): string =>
  getApiErrorMessage(error, "Не удалось завершить сессию");

export const getLogoutAllErrorMessage = (error: unknown): string =>
  getApiErrorMessage(error, "Не удалось завершить все сессии");
