import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type SubmitEvent,
} from "react";
import { useLocation } from "react-router";
import { toast } from "sonner";

import { MessengerChatHeader } from "./components/MessengerChatHeader";
import { MessengerChatList } from "./components/MessengerChatList";
import { MessengerComposer } from "./components/MessengerComposer";
import { MessengerMessageItem } from "./components/MessengerMessage";
import { PinnedMessage } from "./components/PinnedMessage";
import { SHOW_MESSENGER_DEMO } from "./consts";
import { ConsultationOfferModal } from "./ConsultationOfferModal";
import type {
  MessengerChat,
  MessengerDraftMentor,
  MessengerLocationState,
  MessengerMessage,
} from "./types";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { useAuth } from "../../hooks/useAuth";
import { USE_MOCKS } from "../../mocks";
import { MESSENGER_CHATS } from "../../mocks/messenger";
import { UserRole } from "../../types/user";
import { formatTime } from "../../utils/formatters";
import "./MessengerPage.scss";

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
): MessengerMessage => ({
  id: `message-${Date.now()}`,
  senderId,
  recipientId,
  text,
  time: formatTime(new Date()),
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
          <MessengerChatList
            chats={chats}
            filteredChats={filteredChats}
            activeChatId={activeChat?.id ?? ""}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelect={setActiveChatId}
          />

          {activeChat ? (
            <section className="messenger__chat" aria-label="Переписка">
              <MessengerChatHeader
                chatName={activeChat.name}
                isMentor={isMentor}
                onBack={() => setActiveChatId("")}
                onOpenOffer={() => setIsOfferOpen(true)}
              />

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
                    <PinnedMessage
                      text={pinnedMessage.text}
                      onJump={handleJumpToPinned}
                      onHide={handleHidePinned}
                    />
                  )}

                <div className="messenger__messages">
                  {activeChat.messages.length > 0 ? (
                    activeChat.messages.map((chatMessage) => (
                      <MessengerMessageItem
                        key={chatMessage.id}
                        message={chatMessage}
                        chatName={activeChat.name}
                        isOwn={chatMessage.senderId === currentUserId}
                        isPinned={activeChat.pinnedMessage === chatMessage.id}
                        isHighlighted={highlightedMessageId === chatMessage.id}
                        refCallback={(element) => {
                          messageRefs.current[chatMessage.id] = element;
                        }}
                      />
                    ))
                  ) : (
                    <DescriptionElem className="messenger__messages-empty">
                      Сообщений пока нет. Напишите первое сообщение.
                    </DescriptionElem>
                  )}
                </div>
              </div>

              <MessengerComposer
                composerRef={composerRef}
                message={message}
                onChange={setMessage}
                onSubmit={handleSendMessage}
              />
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
