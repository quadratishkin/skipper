import { ApiError } from "./ApiError";
import { authFetch } from "./auth";
import { parseJsonResponse } from "./parseJsonResponse";
import { validateResponse } from "./validateResponse";
import { USE_MOCKS } from "../mocks/config";
import {
  clearMockNotifications,
  getMockNotifications,
  markAllMockNotificationsRead,
  markMockNotificationRead,
} from "../mocks/notifications";
import type {
  AppNotification,
  AppNotificationLink,
  NotificationKind,
} from "../types/notification";

type NotificationsResponse = {
  items: AppNotification[];
};

const isNotificationKind = (value: unknown): value is NotificationKind =>
  value === "report";

const isNotificationLink = (value: unknown): value is AppNotificationLink => {
  if (typeof value !== "object" || value === null) return false;

  const link = value as Partial<AppNotificationLink>;

  return typeof link.url === "string" && typeof link.label === "string";
};

const isAppNotification = (value: unknown): value is AppNotification => {
  if (typeof value !== "object" || value === null) return false;

  const notification = value as Partial<AppNotification>;

  return (
    typeof notification.id === "number" &&
    isNotificationKind(notification.kind) &&
    typeof notification.title === "string" &&
    typeof notification.description === "string" &&
    typeof notification.created_at === "string" &&
    typeof notification.is_read === "boolean" &&
    (notification.admin_comment === undefined ||
      notification.admin_comment === null ||
      typeof notification.admin_comment === "string") &&
    (notification.link === undefined ||
      notification.link === null ||
      isNotificationLink(notification.link))
  );
};

const isNotificationsResponse = (
  value: unknown,
): value is NotificationsResponse => {
  if (typeof value !== "object" || value === null) return false;

  return (
    Array.isArray((value as Partial<NotificationsResponse>).items) &&
    (value as NotificationsResponse).items.every(isAppNotification)
  );
};

export const getNotifications = async (): Promise<AppNotification[]> => {
  if (USE_MOCKS) return getMockNotifications();

  const response = await authFetch("/notifications", {
    method: "GET",
    cache: "no-store",
  });
  const data = await parseJsonResponse(response, isNotificationsResponse);

  return data.items;
};

export const markNotificationRead = async (id: number): Promise<void> => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError("validation_error", "Некорректный ID уведомления.");
  }

  if (USE_MOCKS) {
    const notification = markMockNotificationRead(id);

    if (!notification) {
      throw new ApiError("not_found", "Уведомление не найдено.");
    }

    return;
  }

  const response = await authFetch(`/notifications/${id}/read`, {
    method: "PATCH",
  });

  await validateResponse(response);
};

export const markAllNotificationsRead = async (): Promise<void> => {
  if (USE_MOCKS) {
    markAllMockNotificationsRead();
    return;
  }

  const response = await authFetch("/notifications/read-all", {
    method: "PATCH",
  });

  await validateResponse(response);
};

export const deleteAllNotifications = async (): Promise<void> => {
  if (USE_MOCKS) {
    clearMockNotifications();
    return;
  }

  const response = await authFetch("/notifications", {
    method: "DELETE",
  });

  await validateResponse(response);
};
