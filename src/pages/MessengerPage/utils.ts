import type { RefObject } from "react";

import { mapApiHistory, mergeMessages } from "./mappers";
import type {
  MessengerChat,
  MessengerDraftMentor,
  MessengerMessage,
} from "./types";
import { ApiError } from "../../api/ApiError";
import type { ChatHistory } from "../../api/chats/types";
import { formatTime } from "../../utils/formatters";

const NON_RETRIABLE_CHAT_COMMAND_CODES = new Set([
  "validation_error",
  "conflict",
  "chat_not_found",
  "invalid_request",
  "too_many_requests",
  "unauthorized",
  "forbidden",
]);

export const isNonRetriableChatCommandError = (
  error: unknown,
): error is ApiError =>
  error instanceof ApiError && NON_RETRIABLE_CHAT_COMMAND_CODES.has(error.code);

export const createDraftChat = (
  mentor: MessengerDraftMentor,
): MessengerChat => ({
  id: `draft-${mentor.id}`,
  name: mentor.name,
  lastMessage: "",
  unreadCount: 0,
  messages: [],
});

export const createMessage = (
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

export const getMessagePreview = (message: MessengerMessage): string =>
  message.type === "text"
    ? message.text
    : `Предложение консультации: ${message.offer.title}`;

export const moveChatToTop = (
  chats: MessengerChat[],
  chatId: string,
): MessengerChat[] => {
  const chatIndex = chats.findIndex((chat) => chat.id === chatId);

  if (chatIndex <= 0) return chats;

  const chat = chats[chatIndex];

  return [chat, ...chats.slice(0, chatIndex), ...chats.slice(chatIndex + 1)];
};

export const getServerMessageId = (messageId: string): number | null => {
  if (!messageId.startsWith("server-")) return null;

  const id = Number(messageId.slice("server-".length));

  return Number.isInteger(id) && id > 0 ? id : null;
};

export const getFirstUnreadMessageId = (
  messages: MessengerMessage[],
  lastReadMessageId?: number,
): string | null => {
  if (messages.length === 0) return null;

  if (lastReadMessageId === undefined) return messages[0].id;

  const lastReadIndex = messages.findIndex(
    (message) => getServerMessageId(message.id) === lastReadMessageId,
  );

  if (lastReadIndex < 0) return messages[0].id;

  return messages[lastReadIndex + 1]?.id ?? null;
};

export const advanceReadCursor = (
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

export const applyHistoryToChat = (
  chat: MessengerChat,
  history: ChatHistory,
  currentUserId: number,
): MessengerChat => {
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
};

export const getChatPartnerId = (
  chat: MessengerChat,
  currentUserId: number,
): number | null => {
  const firstMessage = chat.messages[0];

  if (!firstMessage) return null;

  return firstMessage.senderId === currentUserId
    ? firstMessage.recipientId
    : firstMessage.senderId;
};

export const scrollChatToBottom = (
  bodyRef: RefObject<HTMLDivElement | null>,
  lastScrollTopRef: RefObject<number>,
) => {
  window.requestAnimationFrame(() => {
    const body = bodyRef.current;

    if (!body) return;

    body.scrollTop = body.scrollHeight;
    lastScrollTopRef.current = body.scrollTop;
  });
};

/**
 * Фоновые сбои не показываем пользователю, но оставляем след в dev-консоли.
 * В production такие ошибки не засоряют лог.
 */
export const logBackgroundError = (message: string, error: unknown) => {
  if (!import.meta.env.DEV) return;

  console.warn(message, error);
};
