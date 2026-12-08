import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import {
  mapApiChatListItem,
  mapApiHistory,
  mapApiMessage,
  mapConsultationOffer,
  mergeChatList,
  mergeMessages,
} from "./mappers";
import type { MessengerChat, MessengerDraftMentor } from "./types";
import {
  advanceReadCursor,
  applyHistoryToChat,
  createDraftChat,
  getFirstUnreadMessageId,
  getMessagePreview,
  getServerMessageId,
  isNonRetriableChatCommandError,
  moveChatToTop,
} from "./utils";
import {
  getChatMessages,
  getChatMessagesErrorMessage,
  getChats,
  getChatsErrorMessage,
  getOpenChatErrorMessage,
  markChatRead,
  openChat,
} from "../../api/chats";
import type { ChatServerEvent } from "../../api/chatSocket";
import type { ChatWebSocketContextValue } from "../../context/chatWebSocketContext";
import { MESSENGER_CHATS } from "../../mocks/messenger";
import { logBackgroundError } from "../../utils/logBackgroundError";

type UseMessengerChatsArgs = {
  currentUserId: number;
  isAuthenticated: boolean;
  isDemoMessenger: boolean;
  draftMentor: MessengerDraftMentor | null;
  isConnected: boolean;
  connectionVersion: number;
  sendCommand: ChatWebSocketContextValue["sendCommand"];
  subscribe: ChatWebSocketContextValue["subscribe"];
};

export const useMessengerChats = ({
  currentUserId,
  isAuthenticated,
  isDemoMessenger,
  draftMentor,
  isConnected,
  connectionVersion,
  sendCommand,
  subscribe,
}: UseMessengerChatsArgs) => {
  const [chats, setChats] = useState<MessengerChat[]>(() =>
    isDemoMessenger ? MESSENGER_CHATS : [],
  );
  const [draftChat, setDraftChat] = useState<MessengerChat | null>(() =>
    isDemoMessenger && draftMentor ? createDraftChat(draftMentor) : null,
  );
  const [isNewDraftChat, setIsNewDraftChat] = useState(
    isDemoMessenger && Boolean(draftMentor),
  );
  const [activeChatId, setActiveChatId] = useState(
    isDemoMessenger && draftMentor ? `draft-${draftMentor.id}` : "",
  );
  const [isChatsLoading, setIsChatsLoading] = useState(!isDemoMessenger);
  const [chatsError, setChatsError] = useState<string | null>(null);
  const [historyLoadingChatId, setHistoryLoadingChatId] = useState<
    string | null
  >(null);
  const [unreadDivider, setUnreadDivider] = useState<{
    chatId: string;
    messageId: string;
  } | null>(null);
  const [incomingMessageAnnouncement, setIncomingMessageAnnouncement] =
    useState("");

  const chatsRef = useRef(chats);
  const activeChatRef = useRef<MessengerChat | null>(null);
  const lastConnectionVersionRef = useRef(0);

  const activeChat =
    chats.find((chat) => chat.id === activeChatId) ??
    (draftChat?.id === activeChatId ? draftChat : null);

  const updateChat = useCallback(
    (
      chatId: string,
      updater: (chat: MessengerChat) => MessengerChat,
      moveToTop = false,
    ) => {
      setChats((prev) => {
        const nextChats = prev.map((chat) =>
          chat.id === chatId ? updater(chat) : chat,
        );

        return moveToTop ? moveChatToTop(nextChats, chatId) : nextChats;
      });
    },
    [],
  );

  const updateActiveChat = useCallback(
    (updater: (chat: MessengerChat) => MessengerChat, moveToTop = false) => {
      if (draftChat?.id === activeChatId) {
        setDraftChat((prev) => (prev ? updater(prev) : prev));
        return;
      }

      updateChat(activeChatId, updater, moveToTop);
    },
    [activeChatId, draftChat?.id, updateChat],
  );

  const reloadChats = useCallback(async () => {
    const items = await getChats();
    setChats((prev) => mergeChatList(prev, items));
  }, []);

  const reloadActiveHistory = useCallback(
    async (serverChatId: number) => {
      const activeChatSnapshot = activeChatRef.current;

      if (activeChatSnapshot?.serverChatId !== serverChatId) return;

      const history = await getChatMessages(serverChatId);

      updateChat(activeChatSnapshot.id, (chat) =>
        applyHistoryToChat(chat, history, currentUserId),
      );
    },
    [currentUserId, updateChat],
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
            void markChatRead(chatId, lastReadMessageId).catch(
              (error: unknown) => {
                logBackgroundError(
                  "Не удалось отметить чат прочитанным",
                  error,
                );
              },
            );
          }
        });
        return;
      }

      if (!isDemoMessenger) {
        void markChatRead(chatId, lastReadMessageId).catch((error: unknown) => {
          logBackgroundError("Не удалось отметить чат прочитанным", error);
        });
      }
    },
    [isConnected, isDemoMessenger, sendCommand],
  );

  useEffect(() => {
    chatsRef.current = chats;
  }, [chats]);

  useEffect(() => {
    activeChatRef.current = activeChat;
  }, [activeChat]);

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
    if (isDemoMessenger || !isAuthenticated) return;

    let isCancelled = false;

    const loadChats = async () => {
      setIsChatsLoading(true);
      setChatsError(null);

      try {
        let items = await getChats();
        let nextActiveChatId = "";
        let isNewChat = false;

        if (draftMentor) {
          const openedChat = await openChat(draftMentor.id);
          nextActiveChatId = String(openedChat.id);
          isNewChat = !items.some((item) => item.id === openedChat.id);

          if (isNewChat) {
            items = await getChats();
          }
        }

        if (isCancelled) return;

        setIsNewDraftChat(isNewChat);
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
  }, [draftMentor, isAuthenticated, isDemoMessenger]);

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

        const historyMessages = mapApiHistory(
          history,
          currentUserId,
          activeChat.peerId,
        );
        const firstUnreadMessageId =
          history.unread_count > 0
            ? getFirstUnreadMessageId(
                historyMessages,
                history.read_state.self.last_read_message_id ?? undefined,
              )
            : null;

        setUnreadDivider(
          firstUnreadMessageId
            ? { chatId: localChatId, messageId: firstUnreadMessageId }
            : null,
        );

        updateChat(localChatId, (chat) =>
          applyHistoryToChat(chat, history, currentUserId),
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
  }, [activeChat, currentUserId, isDemoMessenger, requestMarkRead, updateChat]);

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
            void reloadChats().catch((error: unknown) => {
              logBackgroundError("Не удалось обновить список чатов", error);
            });
            return;
          }

          const activeChatForEvent = chatsRef.current.find(
            (item) => item.id === activeChatId,
          );
          const isIncoming = message.sender_id !== currentUserId;
          const isActiveAndVisible =
            activeChatForEvent?.serverChatId === chat_id &&
            document.visibilityState === "visible";

          if (isIncoming) {
            setIncomingMessageAnnouncement(
              `Новое сообщение от ${chat.name}: ${getMessagePreview(incomingMessage)}`,
            );
          }

          if (isActiveAndVisible) {
            requestMarkRead(chat_id, message.id);
          }

          setChats((prev) =>
            moveChatToTop(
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
              chat.id,
            ),
          );

          if (isIncoming && !isActiveAndVisible && chat.id === activeChatId) {
            setUnreadDivider((prev) =>
              prev?.chatId === chat.id
                ? prev
                : { chatId: chat.id, messageId: incomingMessage.id },
            );
          }

          return;
        }

        if (event.event === "chat.read") {
          const { chat_id, reader_id, last_read_message_id } = event.data;

          if (reader_id === undefined || last_read_message_id === undefined) {
            void reloadChats().catch((error: unknown) => {
              logBackgroundError("Не удалось обновить список чатов", error);
            });
            void reloadActiveHistory(chat_id).catch((error: unknown) => {
              logBackgroundError("Не удалось обновить историю чата", error);
            });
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
            void reloadChats().catch((error: unknown) => {
              logBackgroundError("Не удалось обновить список чатов", error);
            });
            void reloadActiveHistory(chat_id).catch((error: unknown) => {
              logBackgroundError("Не удалось обновить историю чата", error);
            });
            return;
          }

          const nextOffer = mapConsultationOffer(offer);

          setChats((prev) =>
            prev.map((chat) => {
              if (chat.serverChatId !== chat_id) return chat;

              return {
                ...chat,
                messages: chat.messages.map((chatMessage) =>
                  chatMessage.type === "consultation_proposal" &&
                  chatMessage.offer.id === String(offer.id)
                    ? { ...chatMessage, offer: nextOffer }
                    : chatMessage,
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

  const handleSelectChat = (chatId: string) => {
    setActiveChatId(chatId);

    const chat = chatsRef.current.find((item) => item.id === chatId);

    if (!chat) return;

    const firstUnreadMessageId =
      chat.unreadCount > 0
        ? getFirstUnreadMessageId(chat.messages, chat.selfLastReadMessageId)
        : null;

    setUnreadDivider(
      firstUnreadMessageId ? { chatId, messageId: firstUnreadMessageId } : null,
    );

    if (!chat.serverChatId || chat.unreadCount <= 0) return;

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

  return {
    activeChat,
    activeChatId,
    activeChatRef,
    chats,
    chatsError,
    draftChat,
    handleSelectChat,
    historyLoadingChatId,
    incomingMessageAnnouncement,
    isChatsLoading,
    isNewDraftChat,
    reloadActiveHistory,
    reloadChats,
    setActiveChatId,
    unreadDivider,
    updateActiveChat,
  };
};
