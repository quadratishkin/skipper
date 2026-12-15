import { createContext } from "react";

import type { AppNotification } from "../types/notification";

export type NotificationsContextValue = {
  notifications: AppNotification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  updatingIds: ReadonlySet<number>;
  deletingIds: ReadonlySet<number>;
  refresh: (silent?: boolean) => Promise<void>;
  setRead: (notification: AppNotification, isRead: boolean) => Promise<void>;
  markRead: (notification: AppNotification) => Promise<void>;
  deleteNotification: (notification: AppNotification) => Promise<void>;
};

export const NotificationsContext =
  createContext<NotificationsContextValue | null>(null);
