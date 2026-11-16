import { ApiError } from "./ApiError";
import { getApiErrorMessage } from "./apiErrorMessage";
import { authFetch } from "./auth";
import { INVALID_RESPONSE_MESSAGE } from "./consts";
import {
  isConsultationOffer,
  type ConsultationOffer,
} from "./consultationOffers";
import { validateResponse } from "./validateResponse";
import {
  getMockChatMessages,
  getMockChats,
  getMockChatWebSocketTicket,
  markMockChatRead,
  openMockChat,
  sendMockChatMessage,
  USE_MOCKS,
} from "../mocks";
import type { ReviewAuthor } from "../types/review";

/*
 * Все даты в ответах API приходят в UTC (ISO 8601, обычно с суффиксом Z).
 * Для отображения используем Date + Intl — браузер сам переведёт время
 * в часовой пояс пользователя. Для отправки дат на бэкенд используем
 * toUtcIsoString из utils/formatters.
 */

export type ChatEntityId = number;

export type Chat = {
  id: ChatEntityId;
  mentee_id: ChatEntityId;
  mentor_id: ChatEntityId;
  created_at: string;
};

export type ChatParticipant = ReviewAuthor;

export type ChatTextMessage = {
  id: ChatEntityId;
  chat_id: ChatEntityId;
  sender_id: ChatEntityId;
  type: "text";
  text: string;
  created_at: string;
};

export type ChatConsultationProposalMessage = {
  id: ChatEntityId;
  chat_id: ChatEntityId;
  sender_id: ChatEntityId;
  type: "consultation_proposal";
  offer: ConsultationOffer;
  created_at: string;
};

export type ChatMessage = ChatTextMessage | ChatConsultationProposalMessage;

export type ChatListItem = {
  id: ChatEntityId;
  created_at: string;
  participant: ChatParticipant;
  last_message?: ChatMessage;
  unread_count: number;
};

export type ChatReadCursor = {
  last_read_message_id: ChatEntityId | null;
};

export type ChatReadState = {
  self: ChatReadCursor;
  peer: ChatReadCursor;
};

export type ChatHistory = {
  messages: ChatMessage[];
  read_state: ChatReadState;
  unread_count: number;
};

export type OpenChatRequest = {
  mentor_id: ChatEntityId;
};

export type CreateChatMessageRequest = {
  text: string;
  client_message_id: string;
};

export type MarkChatReadRequest = {
  last_read_message_id: ChatEntityId;
};

export type MarkChatReadResponse = {
  chat_id: ChatEntityId;
  reader_id: ChatEntityId;
  last_read_message_id: ChatEntityId;
  unread_count: number;
};

export type ChatWebSocketTicket = {
  ticket: string;
  expires_in: number;
};

type ChatsResponse = {
  items: ChatListItem[];
};

const isEntityId = (value: unknown): value is ChatEntityId =>
  typeof value === "number" && Number.isInteger(value) && value > 0;

const isUnreadCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0;

const isDateTime = (value: unknown): value is string =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));

const isChatParticipant = (value: unknown): value is ChatParticipant => {
  if (typeof value !== "object" || value === null) return false;

  const participant = value as Partial<ChatParticipant>;

  return (
    isEntityId(participant.id) &&
    typeof participant.name === "string" &&
    typeof participant.last_name === "string" &&
    (participant.avatar_url === null ||
      typeof participant.avatar_url === "string")
  );
};

const isChatTextMessage = (value: unknown): value is ChatTextMessage => {
  if (typeof value !== "object" || value === null) return false;

  const message = value as Partial<ChatTextMessage>;

  return (
    isEntityId(message.id) &&
    isEntityId(message.chat_id) &&
    isEntityId(message.sender_id) &&
    message.type === "text" &&
    typeof message.text === "string" &&
    isDateTime(message.created_at)
  );
};

const isChatConsultationProposalMessage = (
  value: unknown,
): value is ChatConsultationProposalMessage => {
  if (typeof value !== "object" || value === null) return false;

  const message = value as Partial<ChatConsultationProposalMessage>;

  return (
    isEntityId(message.id) &&
    isEntityId(message.chat_id) &&
    isEntityId(message.sender_id) &&
    message.type === "consultation_proposal" &&
    isConsultationOffer(message.offer) &&
    isDateTime(message.created_at)
  );
};

const isChatMessage = (value: unknown): value is ChatMessage =>
  isChatTextMessage(value) || isChatConsultationProposalMessage(value);

const isChatListItem = (value: unknown): value is ChatListItem => {
  if (typeof value !== "object" || value === null) return false;

  const chat = value as Partial<ChatListItem>;

  return (
    isEntityId(chat.id) &&
    isDateTime(chat.created_at) &&
    isChatParticipant(chat.participant) &&
    (chat.last_message === undefined || isChatMessage(chat.last_message)) &&
    isUnreadCount(chat.unread_count)
  );
};

const isChatsResponse = (value: unknown): value is ChatsResponse => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<ChatsResponse>;

  return Array.isArray(data.items) && data.items.every(isChatListItem);
};

const isChat = (value: unknown): value is Chat => {
  if (typeof value !== "object" || value === null) return false;

  const chat = value as Partial<Chat>;

  return (
    isEntityId(chat.id) &&
    isEntityId(chat.mentee_id) &&
    isEntityId(chat.mentor_id) &&
    isDateTime(chat.created_at)
  );
};

const isChatReadCursor = (value: unknown): value is ChatReadCursor => {
  if (typeof value !== "object" || value === null) return false;

  const cursor = value as Partial<ChatReadCursor>;

  return (
    cursor.last_read_message_id === null ||
    isEntityId(cursor.last_read_message_id)
  );
};

const isChatReadState = (value: unknown): value is ChatReadState => {
  if (typeof value !== "object" || value === null) return false;

  const state = value as Partial<ChatReadState>;

  return isChatReadCursor(state.self) && isChatReadCursor(state.peer);
};

const isChatHistory = (value: unknown): value is ChatHistory => {
  if (typeof value !== "object" || value === null) return false;

  const history = value as Partial<ChatHistory>;

  return (
    Array.isArray(history.messages) &&
    history.messages.every(isChatMessage) &&
    isChatReadState(history.read_state) &&
    isUnreadCount(history.unread_count)
  );
};

const isMarkChatReadResponse = (
  value: unknown,
): value is MarkChatReadResponse => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<MarkChatReadResponse>;

  return (
    isEntityId(data.chat_id) &&
    isEntityId(data.reader_id) &&
    isEntityId(data.last_read_message_id) &&
    isUnreadCount(data.unread_count)
  );
};

const isChatWebSocketTicket = (
  value: unknown,
): value is ChatWebSocketTicket => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<ChatWebSocketTicket>;

  return (
    typeof data.ticket === "string" &&
    /^[A-Za-z0-9_-]{43}$/.test(data.ticket) &&
    typeof data.expires_in === "number" &&
    Number.isInteger(data.expires_in) &&
    data.expires_in >= 1 &&
    data.expires_in <= 30
  );
};

const readChatResponse = async <T>(
  response: Response,
  isValid: (value: unknown) => value is T,
): Promise<T> => {
  await validateResponse(response);

  const data: unknown = await response.json();

  if (!isValid(data)) {
    throw new ApiError("invalid_response", INVALID_RESPONSE_MESSAGE);
  }

  return data;
};

export const getChats = async (): Promise<ChatListItem[]> => {
  if (USE_MOCKS) return getMockChats();

  const response = await authFetch("/chats", { method: "GET" });
  const data = await readChatResponse(response, isChatsResponse);

  return data.items;
};

export const getChatMessages = async (
  chatId: ChatEntityId,
): Promise<ChatHistory> => {
  if (USE_MOCKS) {
    const history = getMockChatMessages(chatId);

    if (!history) {
      throw new ApiError("chat_not_found", "Диалог не найден.");
    }

    return history;
  }

  const response = await authFetch(`/chats/${chatId}/messages`, {
    method: "GET",
  });

  return readChatResponse(response, isChatHistory);
};

export const openChat = async (mentorId: ChatEntityId): Promise<Chat> => {
  if (USE_MOCKS) return openMockChat(mentorId);

  const response = await authFetch("/chats", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mentor_id: mentorId } satisfies OpenChatRequest),
  });

  return readChatResponse(response, isChat);
};

export const createChatMessage = async (
  chatId: ChatEntityId,
  text: string,
  clientMessageId: string = crypto.randomUUID(),
): Promise<ChatTextMessage> => {
  const normalizedText = text.trim();

  if (!normalizedText) {
    throw new ApiError("validation_error", "Сообщение не может быть пустым.");
  }

  if (USE_MOCKS) {
    const message = sendMockChatMessage(
      chatId,
      normalizedText,
      clientMessageId,
    );

    if (!message) {
      throw new ApiError("chat_not_found", "Диалог не найден.");
    }

    return message;
  }

  const response = await authFetch(`/chats/${chatId}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: normalizedText,
      client_message_id: clientMessageId,
    } satisfies CreateChatMessageRequest),
  });

  return readChatResponse(response, isChatTextMessage);
};

export const markChatRead = async (
  chatId: ChatEntityId,
  lastReadMessageId: ChatEntityId,
): Promise<MarkChatReadResponse> => {
  if (USE_MOCKS) {
    const result = markMockChatRead(chatId, lastReadMessageId);

    if (!result) {
      throw new ApiError("chat_not_found", "Диалог не найден.");
    }

    return result;
  }

  const response = await authFetch(`/chats/${chatId}/read`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      last_read_message_id: lastReadMessageId,
    } satisfies MarkChatReadRequest),
  });

  return readChatResponse(response, isMarkChatReadResponse);
};

export const createChatWebSocketTicket =
  async (): Promise<ChatWebSocketTicket> => {
    if (USE_MOCKS) return getMockChatWebSocketTicket();

    const response = await authFetch("/auth/ws-ticket", { method: "POST" });

    return readChatResponse(response, isChatWebSocketTicket);
  };

export const getChatsErrorMessage = (error: unknown): string =>
  getApiErrorMessage(error, "Не удалось загрузить чаты");

export const getChatMessagesErrorMessage = (error: unknown): string => {
  if (
    error instanceof ApiError &&
    (error.code === "chat_not_found" || error.code === "not_found")
  ) {
    return "Диалог не найден.";
  }

  return getApiErrorMessage(error, "Не удалось загрузить сообщения");
};

export const getOpenChatErrorMessage = (error: unknown): string =>
  getApiErrorMessage(error, "Не удалось открыть диалог");

export const getCreateChatMessageErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError && error.code === "conflict") {
    return "Сообщение с таким идентификатором уже было отправлено.";
  }

  return getApiErrorMessage(error, "Не удалось отправить сообщение");
};

export const getMarkChatReadErrorMessage = (error: unknown): string =>
  getApiErrorMessage(error, "Не удалось отметить сообщения прочитанными");

export const getChatWebSocketTicketErrorMessage = (error: unknown): string =>
  getApiErrorMessage(error, "Не удалось подключиться к чату");
