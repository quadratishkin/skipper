import { RiArrowRightLine, RiNotification3Line } from "react-icons/ri";
import { useNavigate } from "react-router";

import { ROUTES } from "../../../../constants/routes";
import { useDropdown } from "../../../../hooks/useDropdown";
import { useNotifications } from "../../../../hooks/useNotifications";
import { NotificationItem } from "../../../domain/NotificationItem/NotificationItem";
import { NotificationsActionsMenu } from "../../../domain/NotificationsActionsMenu/NotificationsActionsMenu";
import "./NotificationsBell.scss";

export const NotificationsBell = () => {
  const { isOpen, toggle, close, rootRef } = useDropdown();
  const navigate = useNavigate();
  const {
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
  } = useNotifications();

  const handleToggle = () => {
    toggle();

    if (!isOpen) {
      void refresh(true);
    }
  };

  const handleShowAll = () => {
    close();
    navigate(`${ROUTES.profile}?tab=notifications`);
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
          <div className="notifications-bell__head">
            <h2 className="notifications-bell__title">Уведомления</h2>

            <NotificationsActionsMenu
              onMarkAllRead={() => void markAllRead()}
              onDeleteAll={() => void deleteAll()}
              markAllDisabled={
                unreadCount === 0 ||
                pendingAction !== null ||
                updatingId !== null
              }
              deleteAllDisabled={
                notifications.length === 0 ||
                pendingAction !== null ||
                updatingId !== null
              }
            />
          </div>

          {isLoading ? (
            <p className="notifications-bell__empty">Загрузка уведомлений…</p>
          ) : error ? (
            <p className="notifications-bell__empty">{error}</p>
          ) : notifications.length === 0 ? (
            <p className="notifications-bell__empty">Уведомлений пока нет</p>
          ) : (
            <>
              <ul className="notifications-bell__list">
                {notifications.map((notification) => (
                  <li key={notification.id}>
                    <NotificationItem
                      notification={notification}
                      onRead={(item) => void markRead(item)}
                      isUpdating={updatingId === notification.id}
                    />
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className="notifications-bell__show-all"
                onClick={handleShowAll}
              >
                Показать все
                <RiArrowRightLine size={16} aria-hidden="true" />
              </button>
            </>
          )}
        </section>
      )}
    </div>
  );
};
