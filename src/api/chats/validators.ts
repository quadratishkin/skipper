import { isConsultationOffer } from "../consultationOffers";
import type {
  ChatAttachment,
  ChatConsultationProposalMessage,
  ChatEntityId,
  ChatHistory,
  ChatListItem,
  ChatMessage,
  ChatParticipant,
  ChatReadCursor,
  ChatReadState,
  ChatsResponse,
  ChatTextMessage,
  ChatWebSocketTicket,
  MarkChatReadResponse,
  OpenChatResponse,
} from "./types";

export const isEntityId = (value: unknown): value is ChatEntityId =>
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

const isChatAttachment = (value: unknown): value is ChatAttachment => {
  if (typeof value !== "object" || value === null) return false;

  const attachment = value as Partial<ChatAttachment>;

  return (
    isEntityId(attachment.id) &&
    typeof attachment.filename === "string" &&
    typeof attachment.content_type === "string" &&
    typeof attachment.size_bytes === "number" &&
    Number.isInteger(attachment.size_bytes) &&
    attachment.size_bytes > 0 &&
    attachment.size_bytes <= 5 * 1024 * 1024
  );
};

export const isChatTextMessage = (value: unknown): value is ChatTextMessage => {
  if (typeof value !== "object" || value === null) return false;

  const message = value as Partial<ChatTextMessage>;

  return (
    isEntityId(message.id) &&
    isEntityId(message.chat_id) &&
    isEntityId(message.sender_id) &&
    message.type === "text" &&
    typeof message.text === "string" &&
    (message.attachments === undefined ||
      (Array.isArray(message.attachments) &&
        message.attachments.length <= 1 &&
        message.attachments.every(isChatAttachment))) &&
    isDateTime(message.created_at)
  );
};

export const isChatConsultationProposalMessage = (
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

export const isChatMessage = (value: unknown): value is ChatMessage =>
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

export const isChatsResponse = (value: unknown): value is ChatsResponse => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<ChatsResponse>;

  return Array.isArray(data.items) && data.items.every(isChatListItem);
};

export const isOpenChatResponse = (
  value: unknown,
): value is OpenChatResponse => {
  if (typeof value !== "object" || value === null) return false;

  return isEntityId((value as Partial<OpenChatResponse>).id);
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

export const isChatHistory = (value: unknown): value is ChatHistory => {
  if (typeof value !== "object" || value === null) return false;

  const history = value as Partial<ChatHistory>;

  return (
    Array.isArray(history.messages) &&
    history.messages.every(isChatMessage) &&
    isChatReadState(history.read_state) &&
    isUnreadCount(history.unread_count)
  );
};

export const isMarkChatReadResponse = (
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

export const isChatWebSocketTicket = (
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
