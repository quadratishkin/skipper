import type { KeyboardEvent } from "react";
import { RiSearchLine } from "react-icons/ri";

import { TitleElem } from "../../../components/ui/TextElem/Title/TitleElem";
import { getInitials } from "../../../utils/formatters";
import type { MessengerChat } from "../types";

type MessengerChatListProps = {
  chats: MessengerChat[];
  filteredChats: MessengerChat[];
  activeChatId: string;
  searchQuery: string;
  isLoading?: boolean;
  error?: string | null;
  onSearchChange: (value: string) => void;
  onSelect: (chatId: string) => void;
};

const handleChatItemKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
  const { key } = event;

  if (
    key !== "ArrowDown" &&
    key !== "ArrowUp" &&
    key !== "Home" &&
    key !== "End"
  ) {
    return;
  }

  const list = event.currentTarget.closest(".messenger__chat-list");
  const items = Array.from(
    list?.querySelectorAll<HTMLButtonElement>(".messenger__chat-item") ?? [],
  );
  const currentIndex = items.indexOf(event.currentTarget);

  if (currentIndex === -1 || items.length === 0) return;

  event.preventDefault();

  const nextIndex =
    key === "Home"
      ? 0
      : key === "End"
        ? items.length - 1
        : key === "ArrowDown"
          ? (currentIndex + 1) % items.length
          : (currentIndex - 1 + items.length) % items.length;

  items[nextIndex]?.focus();
};

export const MessengerChatList = ({
  chats,
  filteredChats,
  activeChatId,
  searchQuery,
  isLoading = false,
  error = null,
  onSearchChange,
  onSelect,
}: MessengerChatListProps) => (
  <aside className="messenger__sidebar" aria-label="Список чатов">
    <div className="messenger__sidebar-head">
      <TitleElem level={1} className="messenger__title">
        Чаты
      </TitleElem>

      <label className="messenger__search">
        <RiSearchLine
          className="messenger__search-icon"
          size={18}
          aria-hidden="true"
        />
        <input
          className="messenger__search-input"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Поиск"
          aria-label="Поиск по чатам"
        />
      </label>
    </div>

    {isLoading ? (
      <p className="messenger__no-chats">Загрузка чатов…</p>
    ) : error ? (
      <p className="messenger__no-chats">{error}</p>
    ) : chats.length === 0 ? (
      <p className="messenger__no-chats">Нет чатов</p>
    ) : filteredChats.length === 0 ? (
      <p className="messenger__no-chats">Ничего не найдено</p>
    ) : (
      <ul className="messenger__chat-list">
        {filteredChats.map((chat) => {
          const isActive = chat.id === activeChatId;

          return (
            <li key={chat.id}>
              <button
                type="button"
                className={`messenger__chat-item${
                  isActive ? " messenger__chat-item--active" : ""
                }`}
                onClick={() => onSelect(chat.id)}
                onKeyDown={handleChatItemKeyDown}
                aria-current={isActive ? "true" : undefined}
              >
                <span
                  className="messenger__avatar messenger__avatar--small"
                  aria-hidden="true"
                >
                  {chat.avatarUrl ? (
                    <img
                      className="messenger__avatar-image"
                      src={chat.avatarUrl}
                      alt=""
                    />
                  ) : (
                    getInitials(chat.name)
                  )}
                </span>
                <span className="messenger__chat-preview">
                  <span className="messenger__chat-name">{chat.name}</span>
                  <span className="messenger__chat-last-message">
                    {chat.lastMessage}
                  </span>
                </span>

                {chat.unreadCount > 0 && (
                  <span
                    className="messenger__chat-unread"
                    aria-label={`Непрочитанных сообщений: ${chat.unreadCount}`}
                  >
                    {chat.unreadCount > 99 ? "99+" : chat.unreadCount}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    )}
  </aside>
);
