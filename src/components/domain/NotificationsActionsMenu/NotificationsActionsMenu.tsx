import { RiCheckLine, RiDeleteBinLine, RiMoreFill } from "react-icons/ri";

import { useDropdown } from "../../../hooks/useDropdown";
import "./NotificationsActionsMenu.scss";

type NotificationsActionsMenuProps = {
  onMarkAllRead: () => void;
  onDeleteAll: () => void;
  markAllDisabled?: boolean;
  deleteAllDisabled?: boolean;
};

export const NotificationsActionsMenu = ({
  onMarkAllRead,
  onDeleteAll,
  markAllDisabled = false,
  deleteAllDisabled = false,
}: NotificationsActionsMenuProps) => {
  const { isOpen, toggle, close, rootRef } = useDropdown();

  const handleMarkAllRead = () => {
    close();
    onMarkAllRead();
  };

  const handleDeleteAll = () => {
    close();
    onDeleteAll();
  };

  return (
    <div className="notifications-actions" ref={rootRef}>
      <button
        type="button"
        className="notifications-actions__more"
        onClick={toggle}
        aria-label="Действия с уведомлениями"
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <RiMoreFill size={20} aria-hidden="true" />
      </button>

      {isOpen && (
        <div className="notifications-actions__menu" role="menu">
          <button
            type="button"
            role="menuitem"
            className="notifications-actions__menu-item"
            onClick={handleMarkAllRead}
            disabled={markAllDisabled}
          >
            <RiCheckLine size={18} aria-hidden="true" />
            Отметить все как прочитанные
          </button>

          <button
            type="button"
            role="menuitem"
            className="notifications-actions__menu-item notifications-actions__menu-item--danger"
            onClick={handleDeleteAll}
            disabled={deleteAllDisabled}
          >
            <RiDeleteBinLine size={18} aria-hidden="true" />
            Удалить все уведомления
          </button>
        </div>
      )}
    </div>
  );
};
