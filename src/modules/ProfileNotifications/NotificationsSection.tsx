import { useEffect } from "react";

import { NotificationItem } from "../../components/domain/NotificationItem/NotificationItem";
import { NotificationsActionsMenu } from "../../components/domain/NotificationsActionsMenu/NotificationsActionsMenu";
import { MainActiveButton } from "../../components/ui/FormButtons";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { useNotifications } from "../../hooks/useNotifications";
import "./NotificationsSection.scss";

export const NotificationsSection = () => {
  const {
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
  } = useNotifications();

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void refresh(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [refresh]);

  return (
    <div className="profile-tab-content">
      <div className="profile-page-head profile-page-head--with-action">
        <TitleElem level={1} className="profile-page-head__title">
          Уведомления
        </TitleElem>

        <NotificationsActionsMenu
          onMarkAllRead={() => void markAllRead()}
          onDeleteAll={() => void deleteAll()}
          markAllDisabled={
            unreadCount === 0 || pendingAction !== null || updatingIds.size > 0
          }
          deleteAllDisabled={
            notifications.length === 0 ||
            pendingAction !== null ||
            updatingIds.size > 0
          }
        />
      </div>

      <section className="profile-notifications" aria-label="Уведомления">
        {isLoading && (
          <div
            className="profile-notifications__state"
            role="status"
            aria-live="polite"
          >
            <DescriptionElem className="profile-notifications__state-text">
              Загрузка уведомлений…
            </DescriptionElem>
          </div>
        )}

        {!isLoading && error && (
          <div className="profile-notifications__state" role="alert">
            <DescriptionElem className="profile-notifications__state-text">
              {error}
            </DescriptionElem>
            <MainActiveButton onClick={() => void refresh()}>
              Повторить
            </MainActiveButton>
          </div>
        )}

        {!isLoading && !error && notifications.length === 0 && (
          <div className="profile-notifications__state">
            <DescriptionElem className="profile-notifications__state-text">
              Уведомлений пока нет.
            </DescriptionElem>
          </div>
        )}

        {!isLoading && !error && notifications.length > 0 && (
          <div className="profile-notifications__list">
            {notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onRead={(item) => void markRead(item)}
                isUpdating={updatingIds.has(notification.id)}
                variant="page"
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
