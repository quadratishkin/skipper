import type { IconType } from "react-icons";
import { RiFlagLine } from "react-icons/ri";
import { Link } from "react-router";

import type {
  AppNotification,
  NotificationKind,
} from "../../../types/notification";
import { formatRelativeTime } from "../../../utils/formatters";
import "./NotificationItem.scss";

const KIND_ICONS: Record<NotificationKind, IconType> = {
  report: RiFlagLine,
};

type NotificationItemProps = {
  notification: AppNotification;
  onRead?: (notification: AppNotification) => void;
  isUpdating?: boolean;
  variant?: "compact" | "page";
};

export const NotificationItem = ({
  notification,
  onRead,
  isUpdating = false,
  variant = "compact",
}: NotificationItemProps) => {
  const Icon = KIND_ICONS[notification.kind];
  const isUnread = !notification.is_read;
  const className = `notification-item notification-item--${variant}${
    isUnread ? " notification-item--unread" : ""
  }`;

  const content = (
    <>
      <span className="notification-item__icon" aria-hidden="true">
        <Icon size={variant === "page" ? 20 : 18} />
      </span>

      <span className="notification-item__content">
        <span className="notification-item__title">{notification.title}</span>
        <span className="notification-item__description">
          {notification.description}
        </span>
        <span className="notification-item__time">
          {formatRelativeTime(notification.created_at)}
        </span>

        {notification.admin_comment && (
          <span className="notification-item__admin-comment">
            <span className="notification-item__admin-label">
              Комментарий администратора:{" "}
            </span>
            {notification.admin_comment}
          </span>
        )}

        {notification.link && (
          <Link className="notification-item__link" to={notification.link.url}>
            {notification.link.label}
          </Link>
        )}
      </span>

      {isUnread && (
        <span
          className="notification-item__unread"
          aria-label="Непрочитанное"
        />
      )}
    </>
  );

  const handleRead = () => {
    if (!notification.is_read && onRead) {
      onRead(notification);
    }
  };

  return (
    <div
      className={className}
      onMouseEnter={handleRead}
      onFocus={handleRead}
      tabIndex={isUnread && !notification.link ? 0 : undefined}
      aria-busy={isUpdating || undefined}
    >
      {content}
    </div>
  );
};
