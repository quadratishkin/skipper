import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type SubmitEvent,
} from "react";
import {
  RiArrowLeftLine,
  RiCloseLine,
  RiPushpin2Line,
  RiSearchLine,
  RiSendPlane2Line,
} from "react-icons/ri";
import { useLocation } from "react-router";
import { toast } from "sonner";

import { SHOW_MESSENGER_DEMO } from "./consts";
import { ConsultationOfferModal } from "./ConsultationOfferModal";
import type {
  ChatMessage,
  MessengerChat,
  MessengerDraftMentor,
  MessengerLocationState,
} from "./types";
import { DescriptionElem } from "../../components/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/TextElem/Title/TitleElem";
import { MESSENGER_CHATS } from "../../data/MessengerData";
import { useAuth } from "../../hooks/useAuth";
import { USE_MOCKS } from "../../mocks";
import { UserRole } from "../../types/user";
import "./MessengerPage.scss";

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

const DEMO_CURRENT_USER_ID = 1;

const createDraftChat = (mentor: MessengerDraftMentor): MessengerChat => ({
  id: `draft-${mentor.id}`,
  name: mentor.name,
  lastMessage: "",
  messages: [],
});

const createMessage = (
  text: string,
  senderId: number,
  recipientId: number,
): ChatMessage => ({
  id: `message-${Date.now()}`,
  senderId,
  recipientId,
  text,
  time: new Intl.DateTimeFormat("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date()),
});

export const MessengerPage = () => {
  const { user } = useAuth();
  const location = useLocation();
  const draftMentor =
    (location.state as MessengerLocationState | null)?.draftMentor ?? null;
  const isDemoMessenger =
    USE_MOCKS || (import.meta.env.DEV && SHOW_MESSENGER_DEMO);
  const currentUserId = isDemoMessenger
    ? DEMO_CURRENT_USER_ID
    : (user?.id ?? 0);
  const [chats, setChats] = useState<MessengerChat[]>(() =>
    isDemoMessenger ? MESSENGER_CHATS : [],
  );
  const [draftChat, setDraftChat] = useState<MessengerChat | null>(() =>
    draftMentor ? createDraftChat(draftMentor) : null,
  );
  const [activeChatId, setActiveChatId] = useState(
    draftMentor ? `draft-${draftMentor.id}` : "",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [hiddenPinnedChatIds, setHiddenPinnedChatIds] = useState<string[]>([]);
  const [isOfferOpen, setIsOfferOpen] = useState(false);
  const [isScrollbarVisible, setIsScrollbarVisible] = useState(false);
  const [highlightedMessageId, setHighlightedMessageId] = useState<
    string | null
  >(null);
  const messageRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const chatBodyRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const highlightTimeoutRef = useRef<number | null>(null);
  const scrollbarTimeoutRef = useRef<number | null>(null);
  const lastScrollTopRef = useRef(0);

  const activeChat =
    chats.find((chat) => chat.id === activeChatId) ??
    (draftChat?.id === activeChatId ? draftChat : null);
  const isMentor = user?.role === UserRole.MENTOR;
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredChats = chats.filter(
    (chat) =>
      !normalizedQuery ||
      chat.name.toLowerCase().includes(normalizedQuery) ||
      chat.lastMessage.toLowerCase().includes(normalizedQuery),
  );
  const pinnedMessage =
    activeChat?.messages.find(({ id }) => id === activeChat.pinnedMessage) ??
    null;

  const getChatPartnerId = (chat: MessengerChat): number | null => {
    const firstMessage = chat.messages[0];

    if (!firstMessage) return null;

    return firstMessage.senderId === currentUserId
      ? firstMessage.recipientId
      : firstMessage.senderId;
  };

  const handleSendMessage = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const text = message.trim();
    const isDraftChat = Boolean(activeChat && draftChat?.id === activeChat.id);
    const recipientId = activeChat
      ? isDraftChat
        ? (draftMentor?.id ?? null)
        : getChatPartnerId(activeChat)
      : null;

    if (!text || !activeChat || recipientId === null) return;

    const nextMessage = createMessage(text, currentUserId, recipientId);

    if (isDraftChat) {
      setDraftChat((prev) =>
        prev
          ? {
              ...prev,
              lastMessage: text,
              messages: [...prev.messages, nextMessage],
            }
          : prev,
      );
    } else {
      setChats((prev) =>
        prev.map((chat) =>
          chat.id === activeChat.id
            ? {
                ...chat,
                lastMessage: text,
                messages: [...chat.messages, nextMessage],
              }
            : chat,
        ),
      );
    }

    setMessage("");

    window.requestAnimationFrame(() => {
      const body = chatBodyRef.current;

      if (!body) return;

      body.scrollTop = body.scrollHeight;
      lastScrollTopRef.current = body.scrollTop;
    });
  };

  const handleHidePinned = () => {
    if (!activeChat) return;

    setHiddenPinnedChatIds((prev) => [...prev, activeChat.id]);
  };

  const handleJumpToPinned = () => {
    const messageId = activeChat?.pinnedMessage;

    if (!messageId) return;

    const element = messageRefs.current[messageId];

    if (!element) return;

    element.scrollIntoView({ behavior: "smooth", block: "center" });
    setHighlightedMessageId(messageId);

    if (highlightTimeoutRef.current !== null) {
      window.clearTimeout(highlightTimeoutRef.current);
    }

    highlightTimeoutRef.current = window.setTimeout(() => {
      setHighlightedMessageId(null);
      highlightTimeoutRef.current = null;
    }, 3000);
  };

  const handleChatScroll = (scrollTop: number) => {
    if (scrollTop === lastScrollTopRef.current) return;

    lastScrollTopRef.current = scrollTop;
    setIsScrollbarVisible(true);

    if (scrollbarTimeoutRef.current !== null) {
      window.clearTimeout(scrollbarTimeoutRef.current);
    }

    scrollbarTimeoutRef.current = window.setTimeout(() => {
      setIsScrollbarVisible(false);
      scrollbarTimeoutRef.current = null;
    }, 2000);
  };

  useEffect(() => {
    lastScrollTopRef.current = -1;
  }, [activeChatId]);

  useLayoutEffect(() => {
    const composer = composerRef.current;

    if (!composer) return;

    const resizeComposer = () => {
      const body = chatBodyRef.current;
      const wasAtBottom = body
        ? body.scrollHeight - body.scrollTop - body.clientHeight <= 2
        : false;

      composer.style.height = "auto";

      const styles = window.getComputedStyle(composer);
      const maxHeight = Number.parseFloat(styles.maxHeight);
      const borders =
        Number.parseFloat(styles.borderTopWidth) +
        Number.parseFloat(styles.borderBottomWidth);
      const contentHeight = composer.scrollHeight + borders;
      const nextHeight = Number.isFinite(maxHeight)
        ? Math.min(contentHeight, maxHeight)
        : contentHeight;

      composer.style.height = `${nextHeight}px`;
      const isScrollable =
        Number.isFinite(maxHeight) && contentHeight > maxHeight;

      composer.style.overflowY = isScrollable ? "auto" : "hidden";

      if (isScrollable) {
        composer.scrollTop = composer.scrollHeight;
      }

      if (body && wasAtBottom) {
        body.scrollTop = body.scrollHeight;
        lastScrollTopRef.current = body.scrollTop;
      }
    };

    resizeComposer();
    window.addEventListener("resize", resizeComposer);

    return () => window.removeEventListener("resize", resizeComposer);
  }, [message, activeChatId]);

  useEffect(
    () => () => {
      if (highlightTimeoutRef.current !== null) {
        window.clearTimeout(highlightTimeoutRef.current);
      }

      if (scrollbarTimeoutRef.current !== null) {
        window.clearTimeout(scrollbarTimeoutRef.current);
      }
    },
    [],
  );

  return (
    <section className="messenger">
      <div className="container">
        <div
          className={`messenger__layout${
            activeChat ? " messenger__layout--chat-open" : ""
          }`}
        >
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
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Поиск"
                  aria-label="Поиск по чатам"
                />
              </label>
            </div>

            {chats.length === 0 ? (
              <p className="messenger__no-chats">Нет чатов</p>
            ) : filteredChats.length === 0 ? (
              <p className="messenger__no-chats">Ничего не найдено</p>
            ) : (
              <ul className="messenger__chat-list">
                {filteredChats.map((chat) => {
                  const isActive = chat.id === activeChat?.id;

                  return (
                    <li key={chat.id}>
                      <button
                        type="button"
                        className={`messenger__chat-item${
                          isActive ? " messenger__chat-item--active" : ""
                        }`}
                        onClick={() => setActiveChatId(chat.id)}
                        aria-current={isActive ? "true" : undefined}
                      >
                        <span
                          className="messenger__avatar messenger__avatar--small"
                          aria-hidden="true"
                        >
                          {getInitials(chat.name)}
                        </span>
                        <span className="messenger__chat-preview">
                          <span className="messenger__chat-name">
                            {chat.name}
                          </span>
                          <span className="messenger__chat-last-message">
                            {chat.lastMessage}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </aside>

          {activeChat ? (
            <section className="messenger__chat" aria-label="Переписка">
              <header className="messenger__chat-header">
                <div className="messenger__chat-person">
                  <button
                    type="button"
                    className="messenger__chat-back"
                    onClick={() => setActiveChatId("")}
                    aria-label="Вернуться к списку чатов"
                  >
                    <RiArrowLeftLine size={24} aria-hidden="true" />
                  </button>

                  <span
                    className="messenger__avatar messenger__avatar--header"
                    aria-hidden="true"
                  >
                    {getInitials(activeChat.name)}
                  </span>
                  <span className="messenger__chat-name">
                    {activeChat.name}
                  </span>
                </div>

                {isMentor && (
                  <button
                    type="button"
                    className="messenger__offer-button"
                    title="Предложить консультацию"
                    onClick={() => setIsOfferOpen(true)}
                  >
                    Выдвинуть предложение
                  </button>
                )}
              </header>

              <div
                ref={chatBodyRef}
                className={`messenger__chat-body${
                  isScrollbarVisible ? " messenger__chat-body--scrolling" : ""
                }`}
                onScroll={(event) =>
                  handleChatScroll(event.currentTarget.scrollTop)
                }
              >
                {activeChat.pinnedMessage &&
                  pinnedMessage &&
                  !hiddenPinnedChatIds.includes(activeChat.id) && (
                    <div className="messenger__pinned-sticky">
                      <div className="messenger__pinned">
                        <button
                          type="button"
                          className="messenger__pinned-content"
                          onClick={handleJumpToPinned}
                          title="Перейти к закреплённому сообщению"
                        >
                          <span className="messenger__pinned-label">
                            Закреплённое сообщение
                          </span>
                          <p className="messenger__pinned-text">
                            {pinnedMessage.text}
                          </p>
                        </button>
                        <button
                          type="button"
                          className="messenger__pinned-close"
                          onClick={handleHidePinned}
                          aria-label="Скрыть закреплённое сообщение"
                        >
                          <RiCloseLine size={20} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}

                <div className="messenger__messages">
                  {activeChat.messages.length > 0 ? (
                    activeChat.messages.map((chatMessage) => (
                      <div
                        key={chatMessage.id}
                        ref={(element) => {
                          messageRefs.current[chatMessage.id] = element;
                        }}
                        className={`messenger__message${
                          chatMessage.senderId === currentUserId
                            ? " messenger__message--own"
                            : ""
                        }${
                          highlightedMessageId === chatMessage.id
                            ? " messenger__message--highlighted"
                            : ""
                        }`}
                      >
                        {chatMessage.senderId !== currentUserId && (
                          <span
                            className="messenger__avatar messenger__avatar--message"
                            aria-hidden="true"
                          >
                            {getInitials(activeChat.name)}
                          </span>
                        )}

                        <div className="messenger__message-content">
                          <p className="messenger__message-text">
                            {chatMessage.text}
                          </p>
                          <div className="messenger__message-meta">
                            {activeChat.pinnedMessage === chatMessage.id && (
                              <span
                                className="messenger__message-pin"
                                title="Закреплённое сообщение"
                                aria-label="Закреплённое сообщение"
                              >
                                <RiPushpin2Line size={12} aria-hidden="true" />
                              </span>
                            )}
                            <span className="messenger__message-time">
                              {chatMessage.time}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <DescriptionElem className="messenger__messages-empty">
                      Сообщений пока нет. Напишите первое сообщение.
                    </DescriptionElem>
                  )}
                </div>
              </div>

              <form
                className="messenger__composer"
                onSubmit={handleSendMessage}
              >
                <textarea
                  ref={composerRef}
                  className="messenger__composer-input"
                  rows={1}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  onKeyDown={(event) => {
                    const isMobileLayout =
                      window.matchMedia("(max-width: 768px)").matches;

                    if (
                      event.key === "Enter" &&
                      !event.shiftKey &&
                      !event.nativeEvent.isComposing &&
                      !isMobileLayout
                    ) {
                      event.preventDefault();
                      event.currentTarget.form?.requestSubmit();
                    }
                  }}
                  placeholder="Сообщение"
                  aria-label="Сообщение"
                />
                <button
                  type="submit"
                  className="messenger__composer-send"
                  disabled={!message.trim()}
                  aria-label="Отправить сообщение"
                >
                  <RiSendPlane2Line size={20} aria-hidden="true" />
                </button>
              </form>
            </section>
          ) : (
            <div className="messenger__chat messenger__chat--empty">
              {chats.length > 0 && (
                <DescriptionElem className="messenger__chat-placeholder">
                  Выберите, кому хотели бы написать
                </DescriptionElem>
              )}
            </div>
          )}
        </div>
      </div>

      {isOfferOpen && activeChat && (
        <ConsultationOfferModal
          chatName={activeChat.name}
          onClose={() => setIsOfferOpen(false)}
          onDemoSubmit={() => {
            setIsOfferOpen(false);
            toast.info("Отправка предложения появится после подключения чатов");
          }}
        />
      )}
    </section>
  );
};
