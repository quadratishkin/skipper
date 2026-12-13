import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { toast } from "sonner";

import {
  NotificationsContext,
  type NotificationPendingAction,
} from "./notificationsContext";
import { getApiErrorMessage } from "../api/apiErrorMessage";
import {
  deleteAllNotifications,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../api/notifications";
import { useAuth } from "../hooks/useAuth";
import type { AppNotification } from "../types/notification";
import { UserRole } from "../types/user";

const POLL_INTERVAL_MS = 60_000;

export const NotificationsProvider = ({ children }: PropsWithChildren) => {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const canLoadNotifications = isAuthenticated && user?.role !== UserRole.ADMIN;
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingIds, setUpdatingIds] = useState<ReadonlySet<number>>(
    () => new Set(),
  );
  const [pendingAction, setPendingAction] =
    useState<NotificationPendingAction | null>(null);
  const readIdsRef = useRef(new Set<number>());
  const readRequestsRef = useRef(new Set<number>());
  const requestIdRef = useRef(0);

  const loadNotifications = useCallback(
    async (silent = false) => {
      if (!canLoadNotifications) return;

      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;

      if (!silent) setIsLoading(true);

      try {
        const items = await getNotifications();

        if (requestIdRef.current !== requestId) return;

        setNotifications(
          items.map((notification) =>
            readIdsRef.current.has(notification.id)
              ? { ...notification, is_read: true }
              : notification,
          ),
        );
        setError(null);
      } catch (requestError) {
        if (requestIdRef.current !== requestId) return;

        setError(
          getApiErrorMessage(requestError, "Не удалось загрузить уведомления"),
        );
      } finally {
        if (requestIdRef.current === requestId) setIsLoading(false);
      }
    },
    [canLoadNotifications],
  );

  useEffect(() => {
    if (isAuthLoading || !canLoadNotifications) return;

    const timeoutId = window.setTimeout(() => {
      void loadNotifications(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [canLoadNotifications, isAuthLoading, loadNotifications]);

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

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read,
  ).length;

  const refresh = useCallback(
    (silent = false) => loadNotifications(silent),
    [loadNotifications],
  );

  const markRead = useCallback(
    async (notification: AppNotification) => {
      const { id } = notification;

      if (
        notification.is_read ||
        pendingAction !== null ||
        readRequestsRef.current.has(id)
      ) {
        return;
      }

      readRequestsRef.current.add(id);
      setUpdatingIds((current) => new Set(current).add(id));
      readIdsRef.current.add(id);
      setNotifications((current) =>
        current.map((item) =>
          item.id === id ? { ...item, is_read: true } : item,
        ),
      );

      try {
        await markNotificationRead(id);
      } catch (requestError) {
        readIdsRef.current.delete(id);
        setNotifications((current) =>
          current.map((item) =>
            item.id === id ? { ...item, is_read: false } : item,
          ),
        );
        toast.error(
          getApiErrorMessage(requestError, "Не удалось отметить уведомление"),
        );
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
    [pendingAction],
  );

  const markAllRead = useCallback(async () => {
    if (pendingAction !== null || updatingIds.size > 0 || unreadCount === 0) {
      return;
    }

    setPendingAction("read-all");

    try {
      await markAllNotificationsRead();
      notifications.forEach((notification) => {
        readIdsRef.current.add(notification.id);
      });
      setNotifications((current) =>
        current.map((notification) => ({ ...notification, is_read: true })),
      );
    } catch (requestError) {
      toast.error(
        getApiErrorMessage(requestError, "Не удалось отметить уведомления"),
      );
    } finally {
      setPendingAction(null);
    }
  }, [notifications, pendingAction, unreadCount, updatingIds]);

  const deleteAll = useCallback(async () => {
    if (
      pendingAction !== null ||
      updatingIds.size > 0 ||
      notifications.length === 0
    ) {
      return;
    }

    setPendingAction("delete-all");

    try {
      await deleteAllNotifications();
      requestIdRef.current += 1;
      readIdsRef.current.clear();
      setNotifications([]);
      setError(null);
      setIsLoading(false);
    } catch (requestError) {
      toast.error(
        getApiErrorMessage(requestError, "Не удалось удалить уведомления"),
      );
    } finally {
      setPendingAction(null);
    }
  }, [notifications.length, pendingAction, updatingIds]);

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        unreadCount,
        isLoading,
        error,
        updatingIds,
        pendingAction,
        refresh,
        markRead,
        markAllRead,
        deleteAll,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
};
