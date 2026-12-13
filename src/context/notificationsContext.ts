import { createContext } from "react";

import type { AppNotification } from "../types/notification";

export type NotificationPendingAction = "read-all" | "delete-all";

export type NotificationsContextValue = {
  notifications: AppNotification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  updatingIds: ReadonlySet<number>;
  pendingAction: NotificationPendingAction | null;
  refresh: (silent?: boolean) => Promise<void>;
  markRead: (notification: AppNotification) => Promise<void>;
  markAllRead: () => Promise<void>;
  deleteAll: () => Promise<void>;
};

export const NotificationsContext =
  createContext<NotificationsContextValue | null>(null);
