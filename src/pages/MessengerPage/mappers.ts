import type { MessengerChat, MessengerMessage } from "./types";
import type {
  ChatHistory,
  ChatListItem,
  ChatMessage as ApiChatMessage,
} from "../../api/chats";
import { formatTime } from "../../utils/formatters";

const getChatName = (chat: ChatListItem): string =>
  [chat.participant.name, chat.participant.last_name]
    .filter(Boolean)
    .join(" ")
    .trim() || "Пользователь Skipper";

const getMessagePreview = (message?: ApiChatMessage): string => {
  if (!message) return "";

  return message.type === "text"
    ? message.text
    : `Предложение консультации: ${message.offer.title}`;
};

export const mapApiChatListItem = (chat: ChatListItem): MessengerChat => ({
  id: String(chat.id),
  serverChatId: chat.id,
  peerId: chat.participant.id,
  name: getChatName(chat),
  lastMessage: getMessagePreview(chat.last_message),
  messages: [],
  messagesLoaded: false,
});

export const mapApiMessage = (
  message: ApiChatMessage,
  currentUserId: number,
  peerId?: number,
): MessengerMessage => {
  const recipientId =
    message.sender_id === currentUserId
      ? (peerId ?? currentUserId)
      : currentUserId;

  if (message.type === "text") {
    return {
      id: `server-${message.id}`,
      senderId: message.sender_id,
      recipientId,
      type: "text",
      text: message.text,
      time: formatTime(message.created_at),
    };
  }

  return {
    id: `server-${message.id}`,
    senderId: message.sender_id,
    recipientId,
    type: "consultation_proposal",
    time: formatTime(message.created_at),
    offer: {
      id: String(message.offer.id),
      title: message.offer.title,
      description: message.offer.description,
      startsAt: message.offer.starts_at,
      durationMinutes: message.offer.duration_minutes,
      price: 0,
      isMultiSession: false,
      sessionsCount: 1,
      status: message.offer.status,
      createdAt: message.offer.created_at,
    },
  };
};

export const mapApiHistory = (
  history: ChatHistory,
  currentUserId: number,
  peerId?: number,
): MessengerMessage[] =>
  history.messages.map((message) =>
    mapApiMessage(message, currentUserId, peerId),
  );
