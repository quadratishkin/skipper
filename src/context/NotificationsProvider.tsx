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
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [pendingAction, setPendingAction] =
    useState<NotificationPendingAction | null>(null);
  const readIdsRef = useRef(new Set<number>());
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
      if (notification.is_read || updatingId !== null) return;

      setUpdatingId(notification.id);
      readIdsRef.current.add(notification.id);
      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id ? { ...item, is_read: true } : item,
        ),
      );

      try {
        await markNotificationRead(notification.id);
      } catch (requestError) {
        readIdsRef.current.delete(notification.id);
        setNotifications((current) =>
          current.map((item) =>
            item.id === notification.id ? { ...item, is_read: false } : item,
          ),
        );
        toast.error(
          getApiErrorMessage(requestError, "Не удалось отметить уведомление"),
        );
      } finally {
        setUpdatingId(null);
      }
    },
    [updatingId],
  );

  const markAllRead = useCallback(async () => {
    if (pendingAction !== null || updatingId !== null || unreadCount === 0) {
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
  }, [notifications, pendingAction, unreadCount, updatingId]);

  const deleteAll = useCallback(async () => {
    if (
      pendingAction !== null ||
      updatingId !== null ||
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
  }, [notifications.length, pendingAction, updatingId]);

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        unreadCount,
        isLoading,
        error,
        updatingId,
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
