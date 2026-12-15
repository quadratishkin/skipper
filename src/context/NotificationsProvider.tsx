import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { toast } from "sonner";

import { NotificationsContext } from "./notificationsContext";
import { ApiError } from "../api/ApiError";
import { getApiErrorMessage } from "../api/apiErrorMessage";
import {
  deleteNotification as deleteNotificationRequest,
  getNotifications,
  setNotificationRead,
} from "../api/notifications";
import { useAuth } from "../hooks/useAuth";
import { useChatWebSocket } from "../hooks/useChatWebSocket";
import type {
  NotificationDeleteResult,
  NotificationReadResult,
  NotificationsResponse,
} from "../types/notification";
import type { AppNotification } from "../types/notification";
import { UserRole } from "../types/user";

const POLL_INTERVAL_MS = 60_000;

const sortNotifications = (items: AppNotification[]): AppNotification[] =>
  [...items].sort(
    (first, second) =>
      second.created_at.localeCompare(first.created_at) || second.id - first.id,
  );

const mergeNotification = (
  items: AppNotification[],
  notification: AppNotification,
): AppNotification[] => {
  const index = items.findIndex((item) => item.id === notification.id);

  if (index === -1) {
    return sortNotifications([...items, notification]);
  }

  const nextItems = [...items];

  nextItems[index] = notification;
  return sortNotifications(nextItems);
};

export const NotificationsProvider = ({ children }: PropsWithChildren) => {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { connectionVersion, isConnected, sendCommand, subscribe } =
    useChatWebSocket();
  const canLoadNotifications = isAuthenticated && user?.role !== UserRole.ADMIN;
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingIds, setUpdatingIds] = useState<ReadonlySet<number>>(
    () => new Set(),
  );
  const [deletingIds, setDeletingIds] = useState<ReadonlySet<number>>(
    () => new Set(),
  );
  const requestIdRef = useRef(0);
  const isLoadingRef = useRef(false);
  const hasPendingEventRef = useRef(false);
  const pendingReadRef = useRef(new Map<number, boolean>());
  const readRequestsRef = useRef(new Set<number>());
  const deleteRequestsRef = useRef(new Set<number>());
  const loadNotificationsRef = useRef<() => Promise<void>>(async () => {});

  const applyNotification = useCallback((notification: AppNotification) => {
    setNotifications((current) => mergeNotification(current, notification));
  }, []);

  const loadNotifications = useCallback(
    async (silent = false) => {
      if (!canLoadNotifications) return;

      const requestId = requestIdRef.current + 1;

      requestIdRef.current = requestId;
      isLoadingRef.current = true;

      if (!silent) setIsLoading(true);

      try {
        const response: NotificationsResponse = await getNotifications();
        const pendingRead = pendingReadRef.current;
        const items = response.items.map((notification) =>
          pendingRead.has(notification.id)
            ? { ...notification, is_read: pendingRead.get(notification.id)! }
            : notification,
        );

        if (requestIdRef.current !== requestId) return;

        setNotifications(sortNotifications(items));
        setUnreadCount(
          pendingRead.size > 0
            ? items.filter((notification) => !notification.is_read).length
            : response.unread_count,
        );
        setError(null);
      } catch (requestError) {
        if (requestIdRef.current !== requestId) return;

        setError(
          getApiErrorMessage(requestError, "Не удалось загрузить уведомления"),
        );
      } finally {
        if (requestIdRef.current === requestId) {
          isLoadingRef.current = false;
          setIsLoading(false);

          if (hasPendingEventRef.current) {
            hasPendingEventRef.current = false;
            window.setTimeout(() => {
              void loadNotificationsRef.current();
            }, 0);
          }
        }
      }
    },
    [canLoadNotifications],
  );

  useEffect(() => {
    loadNotificationsRef.current = () => loadNotifications(true);
  }, [loadNotifications]);

  useEffect(() => {
    if (isAuthLoading || !canLoadNotifications) return;

    const timeoutId = window.setTimeout(() => {
      void loadNotifications(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [
    canLoadNotifications,
    connectionVersion,
    isAuthLoading,
    loadNotifications,
  ]);

  useEffect(() => {
    if (!canLoadNotifications) return;

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadNotifications(true);
      }
    }, POLL_INTERVAL_MS);

    const handleFocus = () => {
      void loadNotifications(true);
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
    };
  }, [canLoadNotifications, loadNotifications]);

  useEffect(() => {
    if (!canLoadNotifications) return;

    return subscribe((event) => {
      if (
        event.event === "notification.created" ||
        event.event === "notification.updated"
      ) {
        if (isLoadingRef.current) hasPendingEventRef.current = true;

        applyNotification(event.data.notification);
        setUnreadCount(event.data.unread_count);
        return;
      }

      if (event.event === "notification.deleted") {
        if (isLoadingRef.current) hasPendingEventRef.current = true;

        setNotifications((current) =>
          current.filter(
            (notification) => notification.id !== event.data.notification_id,
          ),
        );
        setUnreadCount(event.data.unread_count);
      }
    });
  }, [applyNotification, canLoadNotifications, subscribe]);

  const requestRead = useCallback(
    async (id: number, isRead: boolean): Promise<NotificationReadResult> => {
      if (isConnected) {
        try {
          return await sendCommand<NotificationReadResult>(
            "notification.read",
            {
              notification_id: id,
              is_read: isRead,
            },
          );
        } catch (requestError) {
          if (requestError instanceof ApiError) throw requestError;
        }
      }

      return setNotificationRead(id, isRead);
    },
    [isConnected, sendCommand],
  );

  const requestDelete = useCallback(
    async (id: number): Promise<NotificationDeleteResult> => {
      if (isConnected) {
        try {
          return await sendCommand<NotificationDeleteResult>(
            "notification.delete",
            { notification_id: id },
          );
        } catch (requestError) {
          if (requestError instanceof ApiError) throw requestError;
        }
      }

      return deleteNotificationRequest(id);
    },
    [isConnected, sendCommand],
  );

  const setRead = useCallback(
    async (notification: AppNotification, isRead: boolean) => {
      const { id } = notification;

      if (notification.is_read === isRead || readRequestsRef.current.has(id)) {
        return;
      }

      const previousReadState = notification.is_read;

      readRequestsRef.current.add(id);
      pendingReadRef.current.set(id, isRead);
      setUpdatingIds((current) => new Set(current).add(id));
      setNotifications((current) =>
        current.map((item) =>
          item.id === id ? { ...item, is_read: isRead } : item,
        ),
      );
      setUnreadCount((current) => Math.max(0, current + (isRead ? -1 : 1)));

      try {
        const result = await requestRead(id, isRead);

        pendingReadRef.current.delete(id);
        applyNotification(result.notification);
        setUnreadCount(result.unread_count);
      } catch (requestError) {
        pendingReadRef.current.delete(id);

        if (
          requestError instanceof ApiError &&
          requestError.code === "notification_not_found"
        ) {
          void loadNotifications(true);
        } else {
          setNotifications((current) =>
            current.map((item) =>
              item.id === id ? { ...item, is_read: previousReadState } : item,
            ),
          );
          setUnreadCount((current) => Math.max(0, current + (isRead ? 1 : -1)));
          toast.error(
            getApiErrorMessage(requestError, "Не удалось отметить уведомление"),
          );
        }
      } finally {
        readRequestsRef.current.delete(id);
        setUpdatingIds((current) => {
          if (!current.has(id)) return current;

          const next = new Set(current);

          next.delete(id);
          return next;
        });
      }
    },
    [applyNotification, loadNotifications, requestRead],
  );

  const markRead = useCallback(
    (notification: AppNotification) => setRead(notification, true),
    [setRead],
  );

  const removeNotification = useCallback(
    async (notification: AppNotification) => {
      const { id } = notification;

      if (deleteRequestsRef.current.has(id)) return;

      deleteRequestsRef.current.add(id);
      setDeletingIds((current) => new Set(current).add(id));
      setNotifications((current) => current.filter((item) => item.id !== id));
      setUnreadCount((current) =>
        notification.is_read ? current : Math.max(0, current - 1),
      );

      try {
        const result = await requestDelete(id);

        setUnreadCount(result.unread_count);
      } catch (requestError) {
        if (
          requestError instanceof ApiError &&
          requestError.code === "notification_not_found"
        ) {
          void loadNotifications(true);
        } else {
          void loadNotifications(true);
          toast.error(
            getApiErrorMessage(requestError, "Не удалось удалить уведомление"),
          );
        }
      } finally {
        deleteRequestsRef.current.delete(id);
        setDeletingIds((current) => {
          if (!current.has(id)) return current;

          const next = new Set(current);

          next.delete(id);
          return next;
        });
      }
    },
    [loadNotifications, requestDelete],
  );

  const refresh = useCallback(
    (silent = false) => loadNotifications(silent),
    [loadNotifications],
  );

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        unreadCount,
        isLoading,
        error,
        updatingIds,
        deletingIds,
        refresh,
        setRead,
        markRead,
        deleteNotification: removeNotification,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
};
