import type { AppNotification } from "../types/notification";

const minutesAgo = (minutes: number): string =>
  new Date(Date.now() - minutes * 60_000).toISOString();

let mockNotifications: AppNotification[] = [
  {
    id: 1,
    kind: "report",
    title: "Решение по жалобе на профиль",
    description: "Профиль без изменений.",
    admin_comment: "Нарушение не подтверждено.",
    link: {
      url: "/mentors/2",
      label: "Открыть профиль",
    },
    created_at: minutesAgo(35),
    is_read: false,
  },
  {
    id: 2,
    kind: "report",
    title: "Решение по жалобе на отзыв",
    description: "Отзыв без изменений.",
    admin_comment: "Нарушение не подтверждено.",
    link: {
      url: "/mentors/2#review-201",
      label: "Открыть отзыв",
    },
    created_at: minutesAgo(24 * 60 + 20),
    is_read: false,
  },
];

const cloneNotification = (notification: AppNotification): AppNotification => ({
  ...notification,
  link: notification.link ? { ...notification.link } : notification.link,
});

export const getMockNotifications = (): AppNotification[] =>
  mockNotifications.map(cloneNotification);

export const markMockNotificationRead = (
  id: number,
): AppNotification | null => {
  const notification = mockNotifications.find((item) => item.id === id);

  if (!notification) return null;

  notification.is_read = true;

  return cloneNotification(notification);
};

export const markAllMockNotificationsRead = (): void => {
  mockNotifications = mockNotifications.map((notification) => ({
    ...notification,
    is_read: true,
  }));
};

export const clearMockNotifications = (): void => {
  mockNotifications = [];
};
