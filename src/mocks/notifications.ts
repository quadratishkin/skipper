import type {
  AppNotification,
  ContentReportResultNotification,
  NotificationDeleteResult,
  NotificationReadResult,
  NotificationsResponse,
} from "../types/notification";

const minutesAgo = (minutes: number): string =>
  new Date(Date.now() - minutes * 60_000).toISOString();

let mockNotifications: AppNotification[] = [
  {
    id: 1,
    type: "report_result",
    report_id: 51,
    target_type: "review",
    status: "closed",
    is_read: false,
    created_at: minutesAgo(35),
  },
  {
    id: 2,
    type: "content_report_result",
    target_type: "review",
    target_id: 43,
    status: "closed",
    action: "dismiss",
    message:
      "Жалоба на ваш отзыв рассмотрена и отклонена. Изменения не применены.",
    is_read: false,
    created_at: minutesAgo(24 * 60 + 20),
  },
  {
    id: 3,
    type: "content_report_result",
    target_type: "review",
    target_id: 44,
    status: "closed",
    action: "delete_review",
    consultation_id: 701,
    reason: "platform_rules_violation",
    can_review_again: true,
    message:
      "Ваш отзыв удалён за нарушение правил платформы. Вы можете оставить новый отзыв по этой же консультации с соблюдением правил платформы.",
    is_read: true,
    created_at: minutesAgo(3 * 24 * 60),
  },
];

const cloneNotification = (notification: AppNotification): AppNotification =>
  notification.type === "content_report_result"
    ? {
        ...notification,
        fields: notification.fields ? [...notification.fields] : undefined,
      }
    : { ...notification };

const getUnreadCount = (): number =>
  mockNotifications.filter((notification) => !notification.is_read).length;

const sortNotifications = (items: AppNotification[]): AppNotification[] =>
  [...items].sort(
    (first, second) =>
      second.created_at.localeCompare(first.created_at) || second.id - first.id,
  );

export const getMockNotifications = (filter?: {
  is_read?: boolean;
}): NotificationsResponse => {
  const items =
    filter?.is_read === undefined
      ? mockNotifications
      : mockNotifications.filter(
          (notification) => notification.is_read === filter.is_read,
        );

  return {
    items: sortNotifications(items).map(cloneNotification),
    unread_count: getUnreadCount(),
  };
};

export const patchMockNotification = (
  id: number,
  isRead: boolean,
): NotificationReadResult | null => {
  const notification = mockNotifications.find((item) => item.id === id);

  if (!notification) return null;

  notification.is_read = isRead;

  return {
    notification: cloneNotification(notification),
    unread_count: getUnreadCount(),
  };
};

export const deleteMockNotification = (
  id: number,
): NotificationDeleteResult | null => {
  const index = mockNotifications.findIndex((item) => item.id === id);

  if (index === -1) return null;

  mockNotifications = mockNotifications.filter((item) => item.id !== id);

  return {
    notification_id: id,
    unread_count: getUnreadCount(),
  };
};

export const createMockContentReportResult = (
  notification: Omit<ContentReportResultNotification, "id" | "created_at">,
): ContentReportResultNotification => {
  const nextNotification: ContentReportResultNotification = {
    ...notification,
    id: Math.max(0, ...mockNotifications.map((item) => item.id)) + 1,
    created_at: new Date().toISOString(),
  };

  mockNotifications = [nextNotification, ...mockNotifications];

  return cloneNotification(nextNotification) as ContentReportResultNotification;
};
