import type { ReviewAuthor } from "../../types/review";
import type { ConsultationOffer } from "../consultationOffers";

/*
 * Все даты в ответах API приходят в UTC (ISO 8601, обычно с суффиксом Z).
 * Для отображения используем Date + Intl — браузер сам переведёт время
 * в часовой пояс пользователя. Для отправки дат на бэкенд используем
 * toUtcIsoString из utils/formatters.
 */

export type ChatEntityId = number;

export type OpenChatResponse = {
  id: ChatEntityId;
};

export type ChatParticipant = ReviewAuthor;

export type ChatTextMessage = {
  id: ChatEntityId;
  chat_id: ChatEntityId;
  sender_id: ChatEntityId;
  type: "text";
  text: string;
  attachments?: ChatAttachment[];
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

export type ChatAttachment = {
  id: ChatEntityId;
  filename: string;
  content_type: string;
  size_bytes: number;
  /** Только для моков: data-url или object-url вместо запроса файла. */
  download_url?: string;
};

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
  recipient_id: ChatEntityId;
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

export type ChatsResponse = {
  items: ChatListItem[];
};
