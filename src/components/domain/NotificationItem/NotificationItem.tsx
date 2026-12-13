import type { IconType } from "react-icons";
import { RiFlagLine } from "react-icons/ri";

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
      </span>

      {isUnread && (
        <span
          className="notification-item__unread"
          aria-label="Непрочитанное"
        />
      )}
    </>
  );

  if (notification.is_read || !onRead) {
    return <div className={className}>{content}</div>;
  }

  return (
    <button
      type="button"
      className={className}
      onClick={() => onRead(notification)}
      disabled={isUpdating}
    >
      {content}
    </button>
  );
};
