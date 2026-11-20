import {
  useCallback,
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
import { ConsultationOfferModal } from "./ConsultationOfferModal";
import {
  mapApiChatListItem,
  mapApiHistory,
  mapApiMessage,
  mapConsultationOffer,
  mergeChatList,
  mergeMessages,
} from "./mappers";
import type {
  MessengerChat,
  MessengerDraftMentor,
  MessengerLocationState,
  MessengerMessage,
  MessengerOfferStatus,
  MessengerProposalMessage,
  ConsultationOfferDraft,
} from "./types";
import { ApiError } from "../../api/ApiError";
import {
  createChatMessage,
  getChatMessages,
  getChatMessagesErrorMessage,
  getChats,
  getChatsErrorMessage,
  getCreateChatMessageErrorMessage,
  getOpenChatErrorMessage,
  markChatRead,
  openChat,
} from "../../api/chats";
import type {
  ChatServerEvent,
  MessageSendResponse,
} from "../../api/chatSocket";
import {
  acceptConsultationOffer,
  createConsultationOffer,
  getConsultationOfferActionErrorMessage,
  getCreateConsultationOfferErrorMessage,
  rejectConsultationOffer,
} from "../../api/consultationOffers";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { useAuth } from "../../hooks/useAuth";
import { useChatWebSocket } from "../../hooks/useChatWebSocket";
import { USE_MOCKS } from "../../mocks";
import { MESSENGER_CHATS } from "../../mocks/messenger";
import { UserRole } from "../../types/user";
import { formatTime } from "../../utils/formatters";
import "./MessengerPage.scss";

const DEMO_CURRENT_USER_ID = 1;

const NON_RETRIABLE_CHAT_COMMAND_CODES = new Set([
  "validation_error",
  "conflict",
  "chat_not_found",
  "invalid_request",
  "too_many_requests",
  "unauthorized",
  "forbidden",
]);

const isNonRetriableChatCommandError = (error: unknown): error is ApiError =>
  error instanceof ApiError && NON_RETRIABLE_CHAT_COMMAND_CODES.has(error.code);

const createDraftChat = (mentor: MessengerDraftMentor): MessengerChat => ({
  id: `draft-${mentor.id}`,
  name: mentor.name,
  lastMessage: "",
  unreadCount: 0,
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
  type: "text",
  text,
  time: formatTime(new Date()),
  createdAt: new Date().toISOString(),
  deliveryStatus: "sent",
});

const getMessagePreview = (message: MessengerMessage): string =>
  message.type === "text"
    ? message.text
    : `Предложение консультации: ${message.offer.title}`;

const getServerMessageId = (messageId: string): number | null => {
  if (!messageId.startsWith("server-")) return null;

  const id = Number(messageId.slice("server-".length));

  return Number.isInteger(id) && id > 0 ? id : null;
};

const advanceReadCursor = (
  messages: MessengerMessage[],
  currentId: number | undefined,
  nextId: number | undefined,
): number | undefined => {
  if (nextId === undefined) return currentId;
  if (currentId === undefined) return nextId;
  if (nextId === currentId) return currentId;

  const currentIndex = messages.findIndex(
    (message) => message.id === `server-${currentId}`,
  );
  const nextIndex = messages.findIndex(
    (message) => message.id === `server-${nextId}`,
  );

  if (currentIndex >= 0) {
    return nextIndex > currentIndex ? nextId : currentId;
  }

  return nextId > currentId ? nextId : currentId;
};

export const MessengerPage = () => {
  const { user } = useAuth();
  const { connectionVersion, isConnected, sendCommand, subscribe } =
    useChatWebSocket();
  const location = useLocation();
  const draftMentor =
    (location.state as MessengerLocationState | null)?.draftMentor ?? null;
  const isDemoMessenger = USE_MOCKS;
  const currentUserId = isDemoMessenger
    ? DEMO_CURRENT_USER_ID
    : (user?.id ?? 0);
  const [chats, setChats] = useState<MessengerChat[]>(() =>
    isDemoMessenger ? MESSENGER_CHATS : [],
  );
  const [draftChat, setDraftChat] = useState<MessengerChat | null>(() =>
    isDemoMessenger && draftMentor ? createDraftChat(draftMentor) : null,
  );
  const [activeChatId, setActiveChatId] = useState(
    isDemoMessenger && draftMentor ? `draft-${draftMentor.id}` : "",
  );
  const [isChatsLoading, setIsChatsLoading] = useState(!isDemoMessenger);
  const [chatsError, setChatsError] = useState<string | null>(null);
  const [historyLoadingChatId, setHistoryLoadingChatId] = useState<
    string | null
  >(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [hiddenPinnedChatIds, setHiddenPinnedChatIds] = useState<string[]>([]);
  const [isOfferOpen, setIsOfferOpen] = useState(false);
  const [isScrollbarVisible, setIsScrollbarVisible] = useState(false);
  const [highlightedMessageId, setHighlightedMessageId] = useState<
    string | null
  >(null);
  const [updatingProposalMessageId, setUpdatingProposalMessageId] = useState<
    string | null
  >(null);
  const messageRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const chatBodyRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const highlightTimeoutRef = useRef<number | null>(null);
  const scrollbarTimeoutRef = useRef<number | null>(null);
  const lastScrollTopRef = useRef(0);
  const chatsRef = useRef(chats);
  const activeChatRef = useRef<MessengerChat | null>(null);
  const lastConnectionVersionRef = useRef(0);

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
  const peerLastReadMessageIndex =
    activeChat?.peerLastReadMessageId != null
      ? activeChat.messages.findIndex(
          (message) =>
            message.id === `server-${activeChat.peerLastReadMessageId}`,
        )
      : -1;

  const reloadChats = useCallback(async () => {
    const items = await getChats();
    setChats((prev) => mergeChatList(prev, items));
  }, []);

  const reloadActiveHistory = useCallback(
    async (serverChatId: number) => {
      const activeChatSnapshot = activeChatRef.current;

      if (activeChatSnapshot?.serverChatId !== serverChatId) return;

      const history = await getChatMessages(serverChatId);

      setChats((prev) =>
        prev.map((chat) => {
          if (chat.id !== activeChatSnapshot.id) return chat;

          const messages = mergeMessages(
            chat.messages,
            mapApiHistory(history, currentUserId, chat.peerId),
          );

          return {
            ...chat,
            messages,
            messagesLoaded: true,
            unreadCount: history.unread_count,
            peerLastReadMessageId: advanceReadCursor(
              messages,
              chat.peerLastReadMessageId,
              history.read_state.peer.last_read_message_id ?? undefined,
            ),
            selfLastReadMessageId: advanceReadCursor(
              messages,
              chat.selfLastReadMessageId,
              history.read_state.self.last_read_message_id ?? undefined,
            ),
          };
        }),
      );
    },
    [currentUserId],
  );

  const requestMarkRead = useCallback(
    (chatId: number, lastReadMessageId: number) => {
      setChats((prev) =>
        prev.map((chat) =>
          chat.serverChatId === chatId ? { ...chat, unreadCount: 0 } : chat,
        ),
      );

      if (isConnected) {
        void sendCommand("chat.read", {
          chat_id: chatId,
          last_read_message_id: lastReadMessageId,
        }).catch((error: unknown) => {
          if (isNonRetriableChatCommandError(error)) {
            toast.error(error.message);
            return;
          }

          if (!isDemoMessenger) {
            void markChatRead(chatId, lastReadMessageId).catch(() => undefined);
          }
        });
        return;
      }

      if (!isDemoMessenger) {
        void markChatRead(chatId, lastReadMessageId).catch(() => undefined);
      }
    },
    [isConnected, isDemoMessenger, sendCommand],
  );

  useEffect(() => {
    chatsRef.current = chats;
  }, [chats]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;

      const chat = activeChatRef.current;

      if (!chat?.serverChatId || chat.unreadCount <= 0) return;

      const lastMessage = chat.messages[chat.messages.length - 1];
      const lastMessageId = lastMessage
        ? getServerMessageId(lastMessage.id)
        : null;

      if (lastMessageId !== null) {
        requestMarkRead(chat.serverChatId, lastMessageId);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [requestMarkRead]);

  useEffect(() => {
    activeChatRef.current = activeChat;
  }, [activeChat]);

  useEffect(() => {
    lastConnectionVersionRef.current = 0;
  }, [currentUserId]);

  useEffect(() => {
    if (isDemoMessenger || connectionVersion === 0) return;

    if (lastConnectionVersionRef.current === 0) {
      lastConnectionVersionRef.current = connectionVersion;
      return;
    }

    lastConnectionVersionRef.current = connectionVersion;
    let isCancelled = false;

    const resync = async () => {
      try {
        await reloadChats();

        if (isCancelled) return;

        const activeChatSnapshot = activeChatRef.current;

        if (activeChatSnapshot?.serverChatId) {
          await reloadActiveHistory(activeChatSnapshot.serverChatId);
        }
      } catch {
        // Повторная синхронизация произойдёт при следующем реконнекте.
      }
    };

    void resync();

    return () => {
      isCancelled = true;
    };
  }, [connectionVersion, isDemoMessenger, reloadActiveHistory, reloadChats]);

  useEffect(() => {
    if (isDemoMessenger || !user) return;

    let isCancelled = false;

    const loadChats = async () => {
      setIsChatsLoading(true);
      setChatsError(null);

      try {
        let items = await getChats();
        let nextActiveChatId = "";

        if (draftMentor && user.role === UserRole.MENTEE) {
          const openedChat = await openChat(draftMentor.id);
          nextActiveChatId = String(openedChat.id);

          if (!items.some((item) => item.id === openedChat.id)) {
            items = await getChats();
          }
        }

        if (isCancelled) return;

        setChats(items.map(mapApiChatListItem));

        if (nextActiveChatId) {
          setActiveChatId(nextActiveChatId);
        }
      } catch (error) {
        if (!isCancelled) {
          setChatsError(
            draftMentor
              ? getOpenChatErrorMessage(error)
              : getChatsErrorMessage(error),
          );
        }
      } finally {
        if (!isCancelled) setIsChatsLoading(false);
      }
    };

    void loadChats();

    return () => {
      isCancelled = true;
    };
  }, [draftMentor, isDemoMessenger, user]);

  useEffect(() => {
    if (
      isDemoMessenger ||
      !activeChat?.serverChatId ||
      activeChat.messagesLoaded
    ) {
      return;
    }

    let isCancelled = false;
    const chatId = activeChat.serverChatId;
    const localChatId = activeChat.id;

    const loadHistory = async () => {
      setHistoryLoadingChatId(localChatId);

      try {
        const history = await getChatMessages(chatId);

        if (isCancelled) return;

        setChats((prev) =>
          prev.map((chat) => {
            if (chat.id !== localChatId) return chat;

            const messages = mergeMessages(
              chat.messages,
              mapApiHistory(history, currentUserId, chat.peerId),
            );

            return {
              ...chat,
              messages,
              messagesLoaded: true,
              unreadCount: history.unread_count,
              peerLastReadMessageId: advanceReadCursor(
                messages,
                chat.peerLastReadMessageId,
                history.read_state.peer.last_read_message_id ?? undefined,
              ),
              selfLastReadMessageId: advanceReadCursor(
                messages,
                chat.selfLastReadMessageId,
                history.read_state.self.last_read_message_id ?? undefined,
              ),
            };
          }),
        );

        const lastMessage = history.messages[history.messages.length - 1];

        if (lastMessage && history.unread_count > 0) {
          requestMarkRead(chatId, lastMessage.id);
        }
      } catch (error) {
        if (!isCancelled) {
          toast.error(getChatMessagesErrorMessage(error));
        }
      } finally {
        if (!isCancelled) setHistoryLoadingChatId(null);
      }
    };

    void loadHistory();

    return () => {
      isCancelled = true;
      setHistoryLoadingChatId(null);
    };
  }, [activeChat, currentUserId, isDemoMessenger, requestMarkRead]);

  useEffect(
    () =>
      subscribe((event: ChatServerEvent) => {
        if (event.event === "message.created") {
          const { chat_id, message } = event.data;
          const chat = chatsRef.current.find(
            (item) => item.serverChatId === chat_id,
          );
          const incomingMessage = mapApiMessage(
            message,
            currentUserId,
            chat?.peerId,
          );

          if (!chat) {
            void reloadChats().catch(() => undefined);
            return;
          }

          const activeChatForEvent = chatsRef.current.find(
            (item) => item.id === activeChatId,
          );
          const isIncoming = message.sender_id !== currentUserId;
          const isActiveAndVisible =
            activeChatForEvent?.serverChatId === chat_id &&
            document.visibilityState === "visible";

          if (isActiveAndVisible) {
            requestMarkRead(chat_id, message.id);
          }

          setChats((prev) =>
            prev.map((item) =>
              item.serverChatId === chat_id
                ? {
                    ...item,
                    lastMessage: getMessagePreview(incomingMessage),
                    messages: mergeMessages(item.messages, [incomingMessage]),
                    unreadCount: isActiveAndVisible
                      ? 0
                      : isIncoming
                        ? item.unreadCount + 1
                        : item.unreadCount,
                  }
                : item,
            ),
          );
          return;
        }

        if (event.event === "chat.read") {
          const { chat_id, reader_id, last_read_message_id } = event.data;

          if (reader_id === undefined || last_read_message_id === undefined) {
            void reloadChats().catch(() => undefined);
            void reloadActiveHistory(chat_id).catch(() => undefined);
            return;
          }

          setChats((prev) =>
            prev.map((chat) => {
              if (chat.serverChatId !== chat_id) return chat;

              return reader_id === currentUserId
                ? {
                    ...chat,
                    unreadCount: 0,
                    selfLastReadMessageId: advanceReadCursor(
                      chat.messages,
                      chat.selfLastReadMessageId,
                      last_read_message_id,
                    ),
                  }
                : {
                    ...chat,
                    peerLastReadMessageId: advanceReadCursor(
                      chat.messages,
                      chat.peerLastReadMessageId,
                      last_read_message_id,
                    ),
                  };
            }),
          );
          return;
        }

        if (event.event === "proposal.updated") {
          const { chat_id, offer } = event.data;

          if (!offer) {
            void reloadChats().catch(() => undefined);
            void reloadActiveHistory(chat_id).catch(() => undefined);
            return;
          }

          setChats((prev) =>
            prev.map((chat) => {
              if (chat.serverChatId !== chat_id) return chat;

              return {
                ...chat,
                messages: chat.messages.map((message) =>
                  message.type === "consultation_proposal" &&
                  message.offer.id === String(offer.id)
                    ? {
                        ...message,
                        offer: {
                          ...message.offer,
                          title: offer.title,
                          description: offer.description,
                          startsAt: offer.starts_at,
                          durationMinutes: offer.duration_minutes,
                          status: offer.status,
                          createdAt: offer.created_at,
                        },
                      }
                    : message,
                ),
              };
            }),
          );
        }
      }),
    [
      activeChatId,
      currentUserId,
      reloadActiveHistory,
      reloadChats,
      requestMarkRead,
      subscribe,
    ],
  );

  const getChatPartnerId = (chat: MessengerChat): number | null => {
    const firstMessage = chat.messages[0];

    if (!firstMessage) return null;

    return firstMessage.senderId === currentUserId
      ? firstMessage.recipientId
      : firstMessage.senderId;
  };

  const handleSendMessage = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const text = message.trim();

    if (!text || !activeChat) return;

    const isDraftChat = Boolean(draftChat?.id === activeChat.id);
    const recipientId = isDraftChat
      ? (draftMentor?.id ?? null)
      : (activeChat.peerId ?? getChatPartnerId(activeChat));

    if (recipientId === null) return;

    const clientMessageId = crypto.randomUUID();
    const pendingMessageId = `pending-${clientMessageId}`;
    const pendingMessage: MessengerMessage = {
      id: pendingMessageId,
      senderId: currentUserId,
      recipientId,
      type: "text",
      text,
      time: formatTime(new Date()),
      createdAt: new Date().toISOString(),
      clientMessageId,
      deliveryStatus: "sending",
    };
    const previousLastMessage = activeChat.lastMessage;

    const updateActiveChat = (
      updater: (chat: MessengerChat) => MessengerChat,
    ) => {
      if (isDraftChat) {
        setDraftChat((prev) => (prev ? updater(prev) : prev));
        return;
      }

      setChats((prev) =>
        prev.map((chat) => (chat.id === activeChat.id ? updater(chat) : chat)),
      );
    };

    const replacePendingMessage = (nextMessage: MessengerMessage) => {
      updateActiveChat((chat) => ({
        ...chat,
        lastMessage: getMessagePreview(nextMessage),
        messages: mergeMessages(
          chat.messages.filter(
            ({ id }) => id !== pendingMessageId && id !== nextMessage.id,
          ),
          [nextMessage],
        ),
      }));
    };

    const failPendingMessage = (error: unknown) => {
      updateActiveChat((chat) => ({
        ...chat,
        lastMessage: previousLastMessage,
        messages: chat.messages.filter(({ id }) => id !== pendingMessageId),
      }));

      if (activeChatRef.current?.id === activeChat.id) {
        setMessage(text);
      }

      toast.error(getCreateChatMessageErrorMessage(error));
    };

    updateActiveChat((chat) => ({
      ...chat,
      lastMessage: text,
      messages: mergeMessages(chat.messages, [pendingMessage]),
    }));
    setMessage("");

    window.requestAnimationFrame(() => {
      const body = chatBodyRef.current;

      if (!body) return;

      body.scrollTop = body.scrollHeight;
      lastScrollTopRef.current = body.scrollTop;
    });

    if (isConnected && activeChat.serverChatId) {
      try {
        const response = await sendCommand<MessageSendResponse>(
          "message.send",
          {
            chat_id: activeChat.serverChatId,
            client_message_id: clientMessageId,
            text,
          },
        );
        const nextMessage = mapApiMessage(
          response.message,
          currentUserId,
          activeChat.peerId,
        );

        replacePendingMessage(nextMessage);
        return;
      } catch (error) {
        if (isNonRetriableChatCommandError(error)) {
          failPendingMessage(error);
          return;
        }

        // Сетевая ошибка или таймаут — повторяем через REST.
      }
    }

    if (!isDemoMessenger && activeChat.serverChatId) {
      try {
        const sentMessage = await createChatMessage(
          activeChat.serverChatId,
          text,
          clientMessageId,
        );
        const nextMessage = mapApiMessage(
          sentMessage,
          currentUserId,
          activeChat.peerId,
        );

        replacePendingMessage(nextMessage);
      } catch (error) {
        failPendingMessage(error);
      }

      return;
    }

    const localMessage = createMessage(text, currentUserId, recipientId);
    replacePendingMessage(localMessage);
  };

  const handleOfferSubmit = async (
    draft: ConsultationOfferDraft,
  ): Promise<boolean> => {
    if (!activeChat) return false;

    const isDraftChat = draftChat?.id === activeChat.id;
    const recipientId = isDraftChat
      ? (draftMentor?.id ?? null)
      : getChatPartnerId(activeChat);

    if (recipientId === null) {
      toast.error("Не удалось определить получателя предложения.");
      return false;
    }

    const startsAt = draft.startsAt
      ? new Date(draft.startsAt).toISOString()
      : "";
    const durationMinutes = Number(draft.durationMinutes);

    if (
      !startsAt ||
      !Number.isFinite(durationMinutes) ||
      durationMinutes <= 0
    ) {
      toast.error("Укажите корректные дату и длительность консультации.");
      return false;
    }

    const appendLocalProposal = (offer: MessengerProposalMessage["offer"]) => {
      const proposalMessage: MessengerProposalMessage = {
        id: `proposal-message-${Date.now()}`,
        senderId: currentUserId,
        recipientId,
        type: "consultation_proposal",
        time: formatTime(new Date()),
        createdAt: new Date().toISOString(),
        offer,
      };
      const lastMessage = getMessagePreview(proposalMessage);

      if (isDraftChat) {
        setDraftChat((prev) =>
          prev
            ? {
                ...prev,
                lastMessage,
                messages: [...prev.messages, proposalMessage],
              }
            : prev,
        );
      } else {
        setChats((prev) =>
          prev.map((chat) =>
            chat.id === activeChat.id
              ? {
                  ...chat,
                  lastMessage,
                  messages: [...chat.messages, proposalMessage],
                }
              : chat,
          ),
        );
      }

      window.requestAnimationFrame(() => {
        const body = chatBodyRef.current;

        if (!body) return;

        body.scrollTop = body.scrollHeight;
        lastScrollTopRef.current = body.scrollTop;
      });
    };

    if (isDemoMessenger) {
      const now = new Date().toISOString();

      appendLocalProposal({
        id: `offer-${Date.now()}`,
        title: draft.title.trim(),
        description: draft.description.trim(),
        startsAt,
        durationMinutes,
        status: "pending",
        createdAt: now,
      });
      toast.success("Предложение отправлено");
      return true;
    }

    if (!activeChat.serverChatId) {
      toast.error("Чат ещё не создан на сервере.");
      return false;
    }

    try {
      await createConsultationOffer({
        chat_id: activeChat.serverChatId,
        title: draft.title.trim(),
        description: draft.description.trim(),
        starts_at: startsAt,
        duration_minutes: durationMinutes,
      });
    } catch (error) {
      toast.error(getCreateConsultationOfferErrorMessage(error));
      return false;
    }

    try {
      await reloadActiveHistory(activeChat.serverChatId);
    } catch {
      // Предложение уже создано; если история не обновилась, её можно перечитать позже.
    }

    void reloadChats().catch(() => undefined);
    toast.success("Предложение отправлено");
    return true;
  };

  const handleProposalStatusChange = async (
    messageId: string,
    status: MessengerOfferStatus,
  ) => {
    if (!activeChat || updatingProposalMessageId !== null) return;

    const proposalMessage = activeChat.messages.find(
      (chatMessage) => chatMessage.id === messageId,
    );

    if (proposalMessage?.type !== "consultation_proposal") return;

    const offerId = Number(proposalMessage.offer.id);

    const updateChat = (
      chat: MessengerChat,
      nextStatus: MessengerOfferStatus,
    ): MessengerChat => ({
      ...chat,
      messages: chat.messages.map((chatMessage) =>
        chatMessage.id === messageId &&
        chatMessage.type === "consultation_proposal"
          ? {
              ...chatMessage,
              offer: { ...chatMessage.offer, status: nextStatus },
            }
          : chatMessage,
      ),
    });

    if (isDemoMessenger || !activeChat.serverChatId) {
      const updateLocalStatus = (chat: MessengerChat) =>
        updateChat(chat, status);

      if (draftChat?.id === activeChat.id) {
        setDraftChat((prev) => (prev ? updateLocalStatus(prev) : prev));
      } else {
        setChats((prev) =>
          prev.map((chat) =>
            chat.id === activeChat.id ? updateLocalStatus(chat) : chat,
          ),
        );
      }

      toast.success(
        status === "accepted" ? "Предложение принято" : "Предложение отклонено",
      );
      return;
    }

    if (!Number.isInteger(offerId) || offerId <= 0) {
      toast.error("Некорректный идентификатор предложения.");
      return;
    }

    setUpdatingProposalMessageId(messageId);

    try {
      const updatedOffer =
        status === "accepted"
          ? await acceptConsultationOffer(offerId)
          : await rejectConsultationOffer(offerId);
      const nextOffer = mapConsultationOffer(updatedOffer);

      const applyUpdatedOffer = (chat: MessengerChat): MessengerChat => ({
        ...chat,
        messages: chat.messages.map((chatMessage) =>
          chatMessage.id === messageId &&
          chatMessage.type === "consultation_proposal"
            ? { ...chatMessage, offer: nextOffer }
            : chatMessage,
        ),
      });

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === activeChat.id ? applyUpdatedOffer(chat) : chat,
        ),
      );
      toast.success(
        status === "accepted" ? "Предложение принято" : "Предложение отклонено",
      );
    } catch (error) {
      toast.error(getConsultationOfferActionErrorMessage(error));
    } finally {
      setUpdatingProposalMessageId(null);
    }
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

  const handleSelectChat = (chatId: string) => {
    setActiveChatId(chatId);

    const chat = chatsRef.current.find((item) => item.id === chatId);

    if (!chat?.serverChatId || chat.unreadCount <= 0) return;

    const lastMessage = chat.messages[chat.messages.length - 1];
    const lastMessageId = lastMessage
      ? getServerMessageId(lastMessage.id)
      : null;

    if (lastMessageId !== null) {
      requestMarkRead(chat.serverChatId, lastMessageId);
      return;
    }

    // История ещё не загружена: счётчик очистится после загрузки и mark_read.
    setChats((prev) =>
      prev.map((item) =>
        item.id === chatId ? { ...item, unreadCount: 0 } : item,
      ),
    );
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
            isLoading={isChatsLoading}
            error={chatsError}
            onSearchChange={setSearchQuery}
            onSelect={handleSelectChat}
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
                      text={getMessagePreview(pinnedMessage)}
                      onJump={handleJumpToPinned}
                      onHide={handleHidePinned}
                    />
                  )}

                <div className="messenger__messages">
                  {historyLoadingChatId === activeChat.id ? (
                    <DescriptionElem className="messenger__messages-empty">
                      Загрузка сообщений…
                    </DescriptionElem>
                  ) : activeChat.messages.length > 0 ? (
                    activeChat.messages.map((chatMessage, index) => {
                      const isOwn = chatMessage.senderId === currentUserId;
                      const deliveryStatus = isOwn
                        ? (chatMessage.deliveryStatus ??
                          (peerLastReadMessageIndex >= index ? "read" : "sent"))
                        : undefined;

                      return (
                        <MessengerMessageItem
                          key={chatMessage.id}
                          message={chatMessage}
                          chatName={activeChat.name}
                          isOwn={isOwn}
                          isPinned={activeChat.pinnedMessage === chatMessage.id}
                          isHighlighted={
                            highlightedMessageId === chatMessage.id
                          }
                          isProposalUpdating={
                            updatingProposalMessageId === chatMessage.id
                          }
                          deliveryStatus={deliveryStatus}
                          refCallback={(element) => {
                            messageRefs.current[chatMessage.id] = element;
                          }}
                          onProposalStatusChange={handleProposalStatusChange}
                        />
                      );
                    })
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
          onSubmit={handleOfferSubmit}
        />
      )}
    </section>
  );
};
