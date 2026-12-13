import { useEffect, useState } from "react";
import { RiMailUnreadLine, RiNotification3Line } from "react-icons/ri";

import { NotificationItem } from "../../components/domain/NotificationItem/NotificationItem";
import { NotificationsActionsMenu } from "../../components/domain/NotificationsActionsMenu/NotificationsActionsMenu";
import { SubTabsMenu } from "../../components/navigation/SubTabsMenu/SubTabsMenu";
import { MainActiveButton } from "../../components/ui/FormButtons";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { useNotifications } from "../../hooks/useNotifications";
import "./NotificationsSection.scss";

type NotificationsFilter = "all" | "unread";

export const NotificationsSection = () => {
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
  const [filter, setFilter] = useState<NotificationsFilter>("all");

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void refresh(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [refresh]);

  const filterItems = [
    {
      id: "all" as const,
      label: "Все",
      icon: RiNotification3Line,
      count: notifications.length,
    },
    {
      id: "unread" as const,
      label: "Непрочитанные",
      icon: RiMailUnreadLine,
      count: unreadCount,
    },
  ];

  const visibleNotifications =
    filter === "unread"
      ? notifications.filter((notification) => !notification.is_read)
      : notifications;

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
            unreadCount === 0 || pendingAction !== null || updatingId !== null
          }
          deleteAllDisabled={
            notifications.length === 0 ||
            pendingAction !== null ||
            updatingId !== null
          }
        />
      </div>

      <SubTabsMenu
        ariaLabel="Фильтр уведомлений"
        items={filterItems}
        activeId={filter}
        onSelect={setFilter}
      />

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

        {!isLoading && !error && visibleNotifications.length === 0 && (
          <div className="profile-notifications__state">
            <DescriptionElem className="profile-notifications__state-text">
              {filter === "unread"
                ? "Непрочитанных уведомлений нет."
                : "Уведомлений пока нет."}
            </DescriptionElem>
          </div>
        )}

        {!isLoading && !error && visibleNotifications.length > 0 && (
          <div className="profile-notifications__list">
            {visibleNotifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onRead={(item) => void markRead(item)}
                isUpdating={updatingId === notification.id}
                variant="page"
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
