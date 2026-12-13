import { useCallback, useEffect, useRef, useState } from "react";
import type { IconType } from "react-icons";
import {
  RiCalendarCheckLine,
  RiFileList3Line,
  RiFlagLine,
  RiNotification3Line,
} from "react-icons/ri";
import { toast } from "sonner";

import { getApiErrorMessage } from "../../../../api/apiErrorMessage";
import {
  getNotifications,
  markNotificationRead,
} from "../../../../api/notifications";
import { useDropdown } from "../../../../hooks/useDropdown";
import type {
  AppNotification,
  NotificationKind,
} from "../../../../types/notification";
import { formatRelativeTime } from "../../../../utils/formatters";
import "./NotificationsBell.scss";

const POLL_INTERVAL_MS = 60_000;

const KIND_ICONS: Record<NotificationKind, IconType> = {
  report: RiFlagLine,
  consultation: RiCalendarCheckLine,
  request: RiFileList3Line,
};

export const NotificationsBell = () => {
  const { isOpen, toggle, rootRef } = useDropdown();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const readIdsRef = useRef(new Set<number>());
  const requestIdRef = useRef(0);

  const loadNotifications = useCallback(async (silent = false) => {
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
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadNotifications(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadNotifications]);

  useEffect(() => {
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
  }, [loadNotifications]);

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read,
  ).length;

  const handleToggle = () => {
    toggle();

    if (!isOpen) {
      void loadNotifications(true);
    }
  };

  const handleRead = async (notification: AppNotification) => {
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
  };

  return (
    <div className="notifications-bell" ref={rootRef}>
      <button
        type="button"
        className="notifications-bell__button"
        onClick={handleToggle}
        aria-label={
          unreadCount > 0
            ? `Уведомления, непрочитанных: ${unreadCount}`
            : "Уведомления"
        }
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <RiNotification3Line size={22} aria-hidden="true" />

        {unreadCount > 0 && (
          <span className="notifications-bell__badge">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <section
          className="notifications-bell__panel"
          role="dialog"
          aria-label="Уведомления"
        >
          <h2 className="notifications-bell__title">Уведомления</h2>

          {isLoading ? (
            <p className="notifications-bell__empty">Загрузка уведомлений…</p>
          ) : error ? (
            <p className="notifications-bell__empty">{error}</p>
          ) : notifications.length === 0 ? (
            <p className="notifications-bell__empty">Уведомлений пока нет</p>
          ) : (
            <ul className="notifications-bell__list">
              {notifications.map((notification) => {
                const Icon = KIND_ICONS[notification.kind];
                const content = (
                  <>
                    <span
                      className="notifications-bell__icon"
                      aria-hidden="true"
                    >
                      <Icon size={18} />
                    </span>

                    <span className="notifications-bell__content">
                      <span className="notifications-bell__item-title">
                        {notification.title}
                      </span>
                      <span className="notifications-bell__item-description">
                        {notification.description}
                      </span>
                      <span className="notifications-bell__item-time">
                        {formatRelativeTime(notification.created_at)}
                      </span>
                    </span>

                    {!notification.is_read && (
                      <span
                        className="notifications-bell__unread"
                        aria-label="Непрочитанное"
                      />
                    )}
                  </>
                );

                return (
                  <li key={notification.id}>
                    {notification.is_read ? (
                      <div className="notifications-bell__item">{content}</div>
                    ) : (
                      <button
                        type="button"
                        className="notifications-bell__item notifications-bell__item--unread"
                        onClick={() => void handleRead(notification)}
                        disabled={updatingId === notification.id}
                      >
                        {content}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
};
