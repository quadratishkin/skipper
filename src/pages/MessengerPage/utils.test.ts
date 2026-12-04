import { describe, expect, it } from "vitest";

import type { MessengerChat, MessengerMessage } from "./types";
import {
  advanceReadCursor,
  applyHistoryToChat,
  getChatPartnerId,
  getFirstUnreadMessageId,
  getMessagePreview,
  getServerMessageId,
  isNonRetriableChatCommandError,
  moveChatToTop,
} from "./utils";
import { ApiError } from "../../api/ApiError";
import type { ChatHistory } from "../../api/chats/types";

const createTextMessage = (
  id: string,
  senderId = 2,
  recipientId = 42,
): MessengerMessage => ({
  id,
  senderId,
  recipientId,
  type: "text",
  text: `Текст ${id}`,
  time: "10:00",
  createdAt: "2026-01-01T10:00:00.000Z",
});

const createChat = (overrides: Partial<MessengerChat> = {}): MessengerChat => ({
  id: "chat-1",
  serverChatId: 101,
  peerId: 2,
  name: "Анна Смирнова",
  lastMessage: "",
  unreadCount: 0,
  messages: [],
  ...overrides,
});

const createHistory = (): ChatHistory => ({
  messages: [
    {
      id: 501,
      chat_id: 101,
      sender_id: 2,
      type: "text",
      text: "Первое сообщение",
      created_at: "2026-01-01T10:00:00.000Z",
    },
    {
      id: 502,
      chat_id: 101,
      sender_id: 42,
      type: "text",
      text: "Второе сообщение",
      created_at: "2026-01-01T10:01:00.000Z",
    },
  ],
  read_state: {
    self: { last_read_message_id: 501 },
    peer: { last_read_message_id: null },
  },
  unread_count: 1,
});

describe("getServerMessageId", () => {
  it("извлекает id из серверного сообщения", () => {
    expect(getServerMessageId("server-42")).toBe(42);
  });

  it("возвращает null для локального или некорректного id", () => {
    expect(getServerMessageId("pending-42")).toBeNull();
    expect(getServerMessageId("server-0")).toBeNull();
    expect(getServerMessageId("server-abc")).toBeNull();
  });
});

describe("getFirstUnreadMessageId", () => {
  const messages = [
    createTextMessage("server-501"),
    createTextMessage("server-502"),
    createTextMessage("server-503"),
  ];

  it("возвращает первое сообщение, если курсор неизвестен", () => {
    expect(getFirstUnreadMessageId(messages)).toBe("server-501");
  });

  it("возвращает сообщение после прочитанного", () => {
    expect(getFirstUnreadMessageId(messages, 501)).toBe("server-502");
  });

  it("возвращает null, если непрочитанных сообщений нет", () => {
    expect(getFirstUnreadMessageId(messages, 503)).toBeNull();
  });

  it("возвращает первое сообщение, если курсор не найден", () => {
    expect(getFirstUnreadMessageId(messages, 999)).toBe("server-501");
  });
});

describe("advanceReadCursor", () => {
  const messages = [
    createTextMessage("server-501"),
    createTextMessage("server-502"),
  ];

  it("сдвигает курсор только вперёд", () => {
    expect(advanceReadCursor(messages, 501, 502)).toBe(502);
    expect(advanceReadCursor(messages, 502, 501)).toBe(502);
  });

  it("устанавливает курсор, если он ещё не задан", () => {
    expect(advanceReadCursor(messages, undefined, 501)).toBe(501);
  });

  it("оставляет курсор без изменений при отсутствии нового значения", () => {
    expect(advanceReadCursor(messages, 501, undefined)).toBe(501);
  });
});

describe("applyHistoryToChat", () => {
  it("сливает историю с локальными сообщениями и обновляет курсоры", () => {
    const chat = createChat({
      messages: [createTextMessage("pending-1")],
      unreadCount: 3,
    });

    const nextChat = applyHistoryToChat(chat, createHistory(), 42);

    expect(nextChat.messages.map((message) => message.id)).toEqual([
      "pending-1",
      "server-501",
      "server-502",
    ]);
    expect(nextChat.messagesLoaded).toBe(true);
    expect(nextChat.unreadCount).toBe(1);
    expect(nextChat.selfLastReadMessageId).toBe(501);
    expect(nextChat.peerLastReadMessageId).toBeUndefined();
  });
});

describe("getChatPartnerId", () => {
  it("возвращает получателя для собственного первого сообщения", () => {
    expect(
      getChatPartnerId(
        createChat({ messages: [createTextMessage("server-1", 42, 2)] }),
        42,
      ),
    ).toBe(2);
  });

  it("возвращает отправителя для входящего первого сообщения", () => {
    expect(
      getChatPartnerId(
        createChat({ messages: [createTextMessage("server-1", 2, 42)] }),
        42,
      ),
    ).toBe(2);
  });

  it("возвращает null для чата без сообщений", () => {
    expect(getChatPartnerId(createChat(), 42)).toBeNull();
  });
});

describe("moveChatToTop", () => {
  it("переносит выбранный чат в начало списка", () => {
    const chats = [
      createChat({ id: "1" }),
      createChat({ id: "2" }),
      createChat({ id: "3" }),
    ];

    expect(moveChatToTop(chats, "2").map((chat) => chat.id)).toEqual([
      "2",
      "1",
      "3",
    ]);
    expect(moveChatToTop(chats, "1")).toBe(chats);
  });
});

describe("getMessagePreview", () => {
  it("возвращает текст обычного сообщения", () => {
    expect(getMessagePreview(createTextMessage("server-1"))).toBe(
      "Текст server-1",
    );
  });

  it("возвращает заголовок предложения консультации", () => {
    const message: MessengerMessage = {
      id: "server-2",
      senderId: 42,
      recipientId: 2,
      type: "consultation_proposal",
      time: "10:00",
      createdAt: "2026-01-01T10:00:00.000Z",
      offer: {
        id: "1",
        title: "Консультация по Go",
        description: "Описание",
        startsAt: null,
        durationMinutes: 60,
        price: 500000,
        consultationType: "single",
        sessionsCount: 1,
        status: "pending",
        createdAt: "2026-01-01T10:00:00.000Z",
      },
    };

    expect(getMessagePreview(message)).toBe(
      "Предложение консультации: Консультация по Go",
    );
  });
});

describe("isNonRetriableChatCommandError", () => {
  it("распознаёт ошибку команды, которую нельзя повторять", () => {
    expect(
      isNonRetriableChatCommandError(
        new ApiError("chat_not_found", "Чат не найден"),
      ),
    ).toBe(true);
  });

  it("не считает сетевую ошибку неисправимой", () => {
    expect(
      isNonRetriableChatCommandError(new ApiError("internal_error", "Сбой")),
    ).toBe(false);
    expect(isNonRetriableChatCommandError(new Error("Сеть"))).toBe(false);
  });
});
