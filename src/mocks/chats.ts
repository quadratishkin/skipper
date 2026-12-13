import { MOCK_CURRENT_USER_ID } from "./config";
import type {
  ChatAttachment,
  ChatHistory,
  ChatListItem,
  ChatTextMessage,
  ChatWebSocketTicket,
  MarkChatReadResponse,
  OpenChatResponse,
} from "../api/chats";

const minutesAgo = (minutes: number): string =>
  new Date(Date.now() - minutes * 60_000).toISOString();

const createTextMessage = (
  id: number,
  chatId: number,
  senderId: number,
  text: string,
  createdAt: string,
): ChatTextMessage => ({
  id,
  chat_id: chatId,
  sender_id: senderId,
  type: "text",
  text,
  created_at: createdAt,
});

const CHAT_101_MESSAGES: ChatTextMessage[] = [
  createTextMessage(
    501,
    101,
    2,
    "Здравствуйте! Можно записаться на консультацию?",
    minutesAgo(70),
  ),
  createTextMessage(
    502,
    101,
    MOCK_CURRENT_USER_ID,
    "Да, конечно. Расскажите, какой вопрос хотите разобрать?",
    minutesAgo(65),
  ),
  createTextMessage(
    503,
    101,
    2,
    "Хочу подготовиться к собеседованию на продуктового аналитика.",
    minutesAgo(60),
  ),
  createTextMessage(
    504,
    101,
    MOCK_CURRENT_USER_ID,
    "Отлично, давайте созвонимся и составим план подготовки.",
    minutesAgo(2),
  ),
];

const CHAT_102_MESSAGES: ChatTextMessage[] = [
  createTextMessage(
    601,
    102,
    3,
    "Добрый день! Разбираете задачи по конкурентности в Go?",
    minutesAgo(24 * 60 + 30),
  ),
  createTextMessage(
    602,
    102,
    MOCK_CURRENT_USER_ID,
    "Да, можем разобрать горутины, каналы и контекст на практике.",
    minutesAgo(24 * 60 + 25),
  ),
  createTextMessage(
    603,
    102,
    3,
    "Можно перенести консультацию на час позже?",
    minutesAgo(24 * 60),
  ),
];

const CHAT_103_MESSAGES: ChatTextMessage[] = [];

const CHAT_201_MESSAGES: ChatTextMessage[] = [
  createTextMessage(
    701,
    201,
    15,
    "Здравствуйте! Менти не вышла на консультацию, хотя встреча была запланирована.",
    minutesAgo(50),
  ),
  createTextMessage(
    702,
    201,
    MOCK_CURRENT_USER_ID,
    "Добрый день. Разбираемся в ситуации, уточню детали у менти.",
    minutesAgo(45),
  ),
];

const CHAT_202_MESSAGES: ChatTextMessage[] = [
  createTextMessage(
    711,
    202,
    2,
    "Ментор не подключился к консультации, но отметил встречу проведённой.",
    minutesAgo(48),
  ),
  createTextMessage(
    712,
    202,
    MOCK_CURRENT_USER_ID,
    "Здравствуйте! Проверю переписку и вернусь с ответом.",
    minutesAgo(44),
  ),
];

const mockHistories: Record<number, ChatHistory> = {
  101: {
    messages: CHAT_101_MESSAGES,
    read_state: {
      self: { last_read_message_id: 503 },
      peer: { last_read_message_id: 504 },
    },
    unread_count: 1,
  },
  102: {
    messages: CHAT_102_MESSAGES,
    read_state: {
      self: { last_read_message_id: 602 },
      peer: { last_read_message_id: 603 },
    },
    unread_count: 1,
  },
  103: {
    messages: CHAT_103_MESSAGES,
    read_state: {
      self: { last_read_message_id: null },
      peer: { last_read_message_id: null },
    },
    unread_count: 0,
  },
  201: {
    messages: CHAT_201_MESSAGES,
    read_state: {
      self: { last_read_message_id: 702 },
      peer: { last_read_message_id: 702 },
    },
    unread_count: 0,
  },
  202: {
    messages: CHAT_202_MESSAGES,
    read_state: {
      self: { last_read_message_id: 712 },
      peer: { last_read_message_id: 712 },
    },
    unread_count: 0,
  },
};

const mockChats: ChatListItem[] = [
  {
    id: 101,
    created_at: minutesAgo(80),
    participant: {
      id: 2,
      name: "Анна",
      last_name: "Смирнова",
      avatar_url: null,
    },
    last_message: CHAT_101_MESSAGES[CHAT_101_MESSAGES.length - 1],
    unread_count: 1,
  },
  {
    id: 102,
    created_at: minutesAgo(25 * 60),
    participant: {
      id: 3,
      name: "Михаил",
      last_name: "Орлов",
      avatar_url: null,
    },
    last_message: CHAT_102_MESSAGES[CHAT_102_MESSAGES.length - 1],
    unread_count: 1,
  },
  {
    id: 103,
    created_at: minutesAgo(10),
    participant: {
      id: 4,
      name: "Екатерина",
      last_name: "Волкова",
      avatar_url: null,
    },
    unread_count: 0,
  },
];

const cloneHistory = (history: ChatHistory): ChatHistory => ({
  ...history,
  messages: history.messages.map((message) => ({ ...message })),
  read_state: {
    self: { ...history.read_state.self },
    peer: { ...history.read_state.peer },
  },
});

const getNextMessageId = (history: ChatHistory): number =>
  history.messages.reduce((max, message) => Math.max(max, message.id), 0) + 1;

export const getMockChats = (): ChatListItem[] =>
  mockChats.map((chat) => ({
    ...chat,
    participant: { ...chat.participant },
    last_message: chat.last_message ? { ...chat.last_message } : undefined,
  }));

export const getMockChatMessages = (chatId: number): ChatHistory | null => {
  const history = mockHistories[chatId];

  return history ? cloneHistory(history) : null;
};

export const openMockChat = (mentorId: number): OpenChatResponse => {
  const existing = mockChats.find((chat) => chat.participant.id === mentorId);

  if (existing) return { id: existing.id };

  const id = mockChats.reduce((max, chat) => Math.max(max, chat.id), 0) + 1;

  return { id };
};

export const sendMockChatMessage = (
  chatId: number,
  text: string,
  _clientMessageId: string,
  attachment?: ChatAttachment,
): ChatTextMessage | null => {
  const history = mockHistories[chatId];

  if (!history) return null;

  const nextMessage: ChatTextMessage = {
    ...createTextMessage(
      getNextMessageId(history),
      chatId,
      MOCK_CURRENT_USER_ID,
      text,
      new Date().toISOString(),
    ),
    ...(attachment ? { attachments: [attachment] } : {}),
  };

  history.messages = [...history.messages, nextMessage];

  const chat = mockChats.find((item) => item.id === chatId);

  if (chat) {
    chat.last_message = nextMessage;
  }

  return { ...nextMessage };
};

export const markMockChatRead = (
  chatId: number,
  lastReadMessageId: number,
): MarkChatReadResponse | null => {
  const history = mockHistories[chatId];

  if (!history) return null;

  history.read_state.self.last_read_message_id = lastReadMessageId;
  history.unread_count = 0;

  const chat = mockChats.find((item) => item.id === chatId);

  if (chat) {
    chat.unread_count = 0;
  }

  return {
    chat_id: chatId,
    reader_id: MOCK_CURRENT_USER_ID,
    last_read_message_id: lastReadMessageId,
    unread_count: 0,
  };
};

export const getMockChatWebSocketTicket = (): ChatWebSocketTicket => ({
  ticket: "a".repeat(43),
  expires_in: 30,
});
