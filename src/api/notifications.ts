import { ApiError } from "./ApiError";
import { authFetch } from "./auth";
import { parseJsonResponse } from "./parseJsonResponse";
import { USE_MOCKS } from "../mocks/config";
import {
  deleteMockNotification,
  getMockNotifications,
  patchMockNotification,
} from "../mocks/notifications";
import type {
  AppNotification,
  ContentReportResultNotification,
  NotificationDeleteResult,
  NotificationReadResult,
  NotificationStatus,
  NotificationTargetType,
  NotificationsResponse,
  NotificationType,
  ReportResultNotification,
} from "../types/notification";

export type NotificationFilter = {
  is_read?: boolean;
};

const isNotificationType = (value: unknown): value is NotificationType =>
  value === "report_result" || value === "content_report_result";

const isNotificationTargetType = (
  value: unknown,
): value is NotificationTargetType =>
  value === "profile" || value === "review" || value === "article";

const isNotificationStatus = (value: unknown): value is NotificationStatus =>
  value === "closed";

const isOptionalNumber = (value: unknown): value is number | undefined =>
  value === undefined || (typeof value === "number" && Number.isInteger(value));

const isOptionalString = (value: unknown): value is string | undefined =>
  value === undefined || typeof value === "string";

const isDecisionAction = (
  value: unknown,
): value is ContentReportResultNotification["action"] =>
  value === "dismiss" ||
  value === "reset_profile_fields" ||
  value === "hide_profile" ||
  value === "hide_review" ||
  value === "delete_review" ||
  value === "request_refund";

const isDecisionFields = (
  value: unknown,
): value is NonNullable<ContentReportResultNotification["fields"]> =>
  Array.isArray(value) &&
  value.every(
    (field) =>
      field === "name" || field === "avatar" || field === "description",
  );

const isNotificationBase = (value: unknown): value is AppNotification => {
  if (typeof value !== "object" || value === null) return false;

  const notification = value as Partial<AppNotification>;

  return (
    typeof notification.id === "number" &&
    isNotificationType(notification.type) &&
    isNotificationTargetType(notification.target_type) &&
    isNotificationStatus(notification.status) &&
    typeof notification.is_read === "boolean" &&
    typeof notification.created_at === "string"
  );
};

const isAppNotification = (value: unknown): value is AppNotification => {
  if (!isNotificationBase(value)) return false;

  if (value.type === "report_result") {
    return (
      typeof (value as Partial<ReportResultNotification>).report_id === "number"
    );
  }

  const notification = value as Partial<ContentReportResultNotification>;

  return (
    typeof notification.target_id === "number" &&
    isDecisionAction(notification.action) &&
    typeof notification.message === "string" &&
    isOptionalNumber(notification.consultation_id) &&
    isOptionalString(notification.reason) &&
    (notification.can_review_again === undefined ||
      typeof notification.can_review_again === "boolean") &&
    (notification.fields === undefined || isDecisionFields(notification.fields))
  );
};

const isNotificationsResponse = (
  value: unknown,
): value is NotificationsResponse => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<NotificationsResponse>;

  return (
    Array.isArray(data.items) &&
    data.items.every(isAppNotification) &&
    typeof data.unread_count === "number" &&
    Number.isInteger(data.unread_count) &&
    data.unread_count >= 0
  );
};

const isNotificationReadResult = (
  value: unknown,
): value is NotificationReadResult => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<NotificationReadResult>;

  return (
    isAppNotification(data.notification) &&
    typeof data.unread_count === "number" &&
    Number.isInteger(data.unread_count) &&
    data.unread_count >= 0
  );
};

const isNotificationDeleteResult = (
  value: unknown,
): value is NotificationDeleteResult => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<NotificationDeleteResult>;

  return (
    typeof data.notification_id === "number" &&
    typeof data.unread_count === "number" &&
    Number.isInteger(data.unread_count) &&
    data.unread_count >= 0
  );
};

const assertNotificationId = (id: number) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError("validation_error", "Некорректный ID уведомления.");
  }
};

export const getNotifications = async (
  filter: NotificationFilter = {},
): Promise<NotificationsResponse> => {
  if (USE_MOCKS) return getMockNotifications(filter);

  const searchParams = new URLSearchParams();

  if (filter.is_read !== undefined) {
    searchParams.set("is_read", String(filter.is_read));
  }

  const query = searchParams.size > 0 ? `?${searchParams.toString()}` : "";
  const response = await authFetch(`/notifications${query}`, {
    method: "GET",
    cache: "no-store",
  });

  return parseJsonResponse(response, isNotificationsResponse);
};

export const setNotificationRead = async (
  id: number,
  isRead: boolean,
): Promise<NotificationReadResult> => {
  assertNotificationId(id);

  if (USE_MOCKS) {
    const result = patchMockNotification(id, isRead);

    if (!result) {
      throw new ApiError("notification_not_found", "Уведомление не найдено.");
    }

    return result;
  }

  const response = await authFetch(`/notifications/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ is_read: isRead }),
  });

  return parseJsonResponse(response, isNotificationReadResult);
};

export const deleteNotification = async (
  id: number,
): Promise<NotificationDeleteResult> => {
  assertNotificationId(id);

  if (USE_MOCKS) {
    const result = deleteMockNotification(id);

    if (!result) {
      throw new ApiError("notification_not_found", "Уведомление не найдено.");
    }

    return result;
  }

  const response = await authFetch(`/notifications/${id}`, {
    method: "DELETE",
  });

  return parseJsonResponse(response, isNotificationDeleteResult);
};
