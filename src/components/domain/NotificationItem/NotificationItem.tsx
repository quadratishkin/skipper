import type { IconType } from "react-icons";
import { RiDeleteBinLine, RiFlagLine, RiShieldCheckLine } from "react-icons/ri";
import { Link } from "react-router";

import { ROUTES } from "../../../constants/routes";
import type {
  AppNotification,
  NotificationTargetType,
  NotificationType,
} from "../../../types/notification";
import { formatRelativeTime } from "../../../utils/formatters";
import "./NotificationItem.scss";

const TYPE_ICONS: Record<NotificationType, IconType> = {
  report_result: RiFlagLine,
  content_report_result: RiShieldCheckLine,
};

const TARGET_LABELS: Record<NotificationTargetType, string> = {
  profile: "профиль",
  review: "отзыв",
  article: "статья",
};

const FIELD_LABELS = {
  name: "Имя",
  avatar: "Аватар",
  description: "Описание",
} as const;

type NotificationItemProps = {
  notification: AppNotification;
  onRead?: (notification: AppNotification) => void;
  onDelete?: (notification: AppNotification) => void;
  isUpdating?: boolean;
  isDeleting?: boolean;
  variant?: "compact" | "page";
};

const getNotificationContent = (notification: AppNotification) => {
  const targetLabel = TARGET_LABELS[notification.target_type];

  if (notification.type === "report_result") {
    return {
      title: "Решение по вашей жалобе",
      description: `Жалоба на ${targetLabel} рассмотрена. Номер обращения: ${notification.report_id}.`,
      link: {
        url: ROUTES.myReport(notification.report_id),
        label: "Открыть обращение",
      },
      fields: null,
    };
  }

  const link =
    notification.can_review_again && notification.consultation_id
      ? {
          url: `${ROUTES.consultationOffers}?consultation=${notification.consultation_id}`,
          label: "Оставить новый отзыв",
        }
      : notification.target_type === "profile"
        ? {
            url: ROUTES.userProfile(notification.target_id),
            label: "Открыть профиль",
          }
        : null;

  return {
    title: `Решение по жалобе на ${targetLabel}`,
    description: notification.message,
    link,
    fields:
      notification.fields && notification.fields.length > 0
        ? notification.fields.map((field) => FIELD_LABELS[field]).join(", ")
        : null,
  };
};

export const NotificationItem = ({
  notification,
  onRead,
  onDelete,
  isUpdating = false,
  isDeleting = false,
  variant = "compact",
}: NotificationItemProps) => {
  const Icon = TYPE_ICONS[notification.type];
  const isUnread = !notification.is_read;
  const className = `notification-item notification-item--${variant}${
    isUnread ? " notification-item--unread" : ""
  }`;
  const { title, description, link, fields } =
    getNotificationContent(notification);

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
      aria-busy={isUpdating || isDeleting || undefined}
    >
      <span className="notification-item__icon" aria-hidden="true">
        <Icon size={variant === "page" ? 20 : 18} />
      </span>

      <span className="notification-item__content">
        <span className="notification-item__title">{title}</span>
        <span className="notification-item__description">{description}</span>

        {fields && (
          <span className="notification-item__fields">
            Сброшенные поля: {fields}
          </span>
        )}

        {link && (
          <Link className="notification-item__link" to={link.url}>
            {link.label}
          </Link>
        )}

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

      {onDelete && (
        <button
          type="button"
          className="notification-item__delete"
          onClick={(event) => {
            event.stopPropagation();
            onDelete(notification);
          }}
          aria-label="Удалить уведомление"
          title="Удалить уведомление"
          disabled={isDeleting || isUpdating}
        >
          <RiDeleteBinLine size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
