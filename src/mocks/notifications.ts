import type { AppNotification } from "../types/notification";

const minutesAgo = (minutes: number): string =>
  new Date(Date.now() - minutes * 60_000).toISOString();

const mockNotifications: AppNotification[] = [
  {
    id: 1,
    kind: "report",
    title: "Жалоба на отзыв",
    description: "Ваша жалоба принята в работу.",
    created_at: minutesAgo(35),
    is_read: false,
  },
  {
    id: 2,
    kind: "report",
    title: "Ответ на жалобу",
    description: "Администратор отклонил жалобу на профиль.",
    created_at: minutesAgo(24 * 60 + 20),
    is_read: false,
  },
  {
    id: 3,
    kind: "consultation",
    title: "Предложение консультации",
    description: "Ментор предложил консультацию «Разбор карьерного плана».",
    created_at: minutesAgo(2 * 24 * 60),
    is_read: true,
  },
  {
    id: 4,
    kind: "request",
    title: "Отклик на заявку",
    description: "На вашу заявку «Помощь с деплоем» откликнулись.",
    created_at: minutesAgo(3 * 24 * 60),
    is_read: true,
  },
];

const cloneNotification = (notification: AppNotification): AppNotification => ({
  ...notification,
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
