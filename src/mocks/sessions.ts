import type { AuthSession } from "../api/sessions";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const isoFromNow = (offsetMs: number): string =>
  new Date(Date.now() + offsetMs).toISOString();

const createMockSessions = (): AuthSession[] => [
  {
    id: 101,
    device: "Chrome · Windows 11",
    created_at: isoFromNow(-2 * DAY),
    last_used_at: isoFromNow(-4 * MINUTE),
    expires_at: isoFromNow(28 * DAY),
    is_current: true,
  },
  {
    id: 102,
    device: "Safari · iPhone 15",
    created_at: isoFromNow(-9 * DAY),
    last_used_at: isoFromNow(-7 * HOUR),
    expires_at: isoFromNow(12 * DAY),
    is_current: false,
  },
  {
    id: 103,
    device: "Firefox · macOS",
    created_at: isoFromNow(-21 * DAY),
    last_used_at: isoFromNow(-3 * DAY),
    expires_at: isoFromNow(5 * DAY),
    is_current: false,
  },
];

let sessions = createMockSessions();

export const getMockSessions = (): AuthSession[] =>
  sessions.map((session) => ({ ...session }));

export const deleteMockSession = (id: number): boolean => {
  const session = sessions.find((item) => item.id === id);

  if (!session) return false;

  sessions = sessions.filter((item) => item.id !== id);

  // После завершения текущей сессии пользователь выходит.
  // В мок-режиме при следующем входе снова должна быть активная текущая сессия.
  if (session.is_current) {
    sessions = createMockSessions();
  }

  return true;
};

export const logoutAllMockSessions = (): void => {
  sessions = createMockSessions();
};
