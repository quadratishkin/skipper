import { MOCK_CURRENT_USER_ID } from "./config";
import { deleteMockNotification, patchMockNotification } from "./notifications";
import type { ChatTextMessage } from "../api/chats";
import type {
  ChatReadResponse,
  ChatServerEvent,
  MessageSendResponse,
} from "../api/chatSocket";
const mockSockets = new Set<MockChatWebSocket>();
let nextMessageId = 9000;

export class MockChatWebSocket extends EventTarget {
  readyState = 0;

  private pendingEvents: ChatServerEvent[] = [];

  constructor() {
    super();
    mockSockets.add(this);

    window.setTimeout(() => {
      if (this.readyState !== 0) return;

      this.readyState = 1;
      this.dispatchEvent(new Event("open"));

      const events = this.pendingEvents;
      this.pendingEvents = [];
      events.forEach((event) => this.receive(event));
    }, 50);
  }

  send(rawData: string) {
    if (this.readyState !== 1) return;

    let command: {
      event?: unknown;
      request_id?: unknown;
      data?: unknown;
    };

    try {
      command = JSON.parse(rawData) as typeof command;
    } catch {
      this.receive({
        event: "command.failed",
        request_id: null,
        error: {
          code: "invalid_request",
          message: "Некорректный формат команды",
        },
      });
      return;
    }

    const requestId =
      typeof command.request_id === "string" ? command.request_id : null;
    const data =
      typeof command.data === "object" && command.data !== null
        ? (command.data as Record<string, unknown>)
        : null;

    const fail = (code: string, message: string) => {
      this.receive({
        event: "command.failed",
        request_id: requestId,
        error: { code, message },
      });
    };

    if (command.event === "message.send") {
      const chatId = data?.chat_id;
      const text = typeof data?.text === "string" ? data.text.trim() : "";

      if (
        typeof chatId !== "number" ||
        !Number.isInteger(chatId) ||
        chatId <= 0 ||
        !text
      ) {
        fail("validation_error", "Некорректные данные сообщения");
        return;
      }

      const message: ChatTextMessage = {
        id: nextMessageId++,
        chat_id: chatId,
        sender_id: MOCK_CURRENT_USER_ID,
        type: "text",
        text,
        created_at: new Date().toISOString(),
      };
      const response: MessageSendResponse = {
        chat_id: chatId,
        result: "created",
        message,
      };

      this.receive({
        event: "command.succeeded",
        request_id: requestId,
        data: response,
      });
      emitMockChatEvent({
        event: "message.created",
        data: { chat_id: chatId, message },
      });
      return;
    }

    if (command.event === "chat.read") {
      const chatId = data?.chat_id;
      const lastReadMessageId = data?.last_read_message_id;

      if (
        typeof chatId !== "number" ||
        !Number.isInteger(chatId) ||
        chatId <= 0 ||
        typeof lastReadMessageId !== "number" ||
        !Number.isInteger(lastReadMessageId)
      ) {
        fail("validation_error", "Некорректная отметка прочтения");
        return;
      }

      const response: ChatReadResponse = {
        chat_id: chatId,
        reader_id: MOCK_CURRENT_USER_ID,
        last_read_message_id: lastReadMessageId,
        unread_count: 0,
      };

      this.receive({
        event: "command.succeeded",
        request_id: requestId,
        data: response,
      });
      emitMockChatEvent({
        event: "chat.read",
        data: {
          chat_id: chatId,
          reader_id: MOCK_CURRENT_USER_ID,
          last_read_message_id: lastReadMessageId,
        },
      });
      return;
    }

    if (command.event === "notification.read") {
      const notificationId = data?.notification_id;
      const isRead = data?.is_read;

      if (
        typeof notificationId !== "number" ||
        !Number.isInteger(notificationId) ||
        notificationId <= 0 ||
        typeof isRead !== "boolean"
      ) {
        fail("validation_error", "Некорректные данные уведомления");
        return;
      }

      const result = patchMockNotification(notificationId, isRead);

      if (!result) {
        fail("notification_not_found", "Уведомление не найдено.");
        return;
      }

      this.receive({
        event: "command.succeeded",
        request_id: requestId,
        data: result,
      });
      emitMockChatEvent({
        event: "notification.updated",
        data: result,
      });
      return;
    }

    if (command.event === "notification.delete") {
      const notificationId = data?.notification_id;

      if (
        typeof notificationId !== "number" ||
        !Number.isInteger(notificationId) ||
        notificationId <= 0
      ) {
        fail("validation_error", "Некорректный ID уведомления");
        return;
      }

      const result = deleteMockNotification(notificationId);

      if (!result) {
        fail("notification_not_found", "Уведомление не найдено.");
        return;
      }

      this.receive({
        event: "command.succeeded",
        request_id: requestId,
        data: result,
      });
      emitMockChatEvent({
        event: "notification.deleted",
        data: result,
      });
      return;
    }

    fail("invalid_request", "Неизвестная команда");
  }

  close(code = 1000, reason = "") {
    if (this.readyState === 3) return;

    this.readyState = 3;
    this.pendingEvents = [];
    mockSockets.delete(this);
    this.dispatchEvent(
      new CloseEvent("close", { code, reason, wasClean: true }),
    );
  }

  receive(event: ChatServerEvent) {
    if (this.readyState === 3) return;

    if (this.readyState === 0) {
      this.pendingEvents.push(event);
      return;
    }

    this.dispatchEvent(
      new MessageEvent("message", {
        data: JSON.stringify(event),
      }),
    );
  }
}

export const createMockChatWebSocket = (): MockChatWebSocket =>
  new MockChatWebSocket();

export const emitMockChatEvent = (event: ChatServerEvent) => {
  mockSockets.forEach((socket) => socket.receive(event));
};

export type MockChatMessageInput = {
  chatId: number;
  senderId: number;
  text: string;
  messageId?: number;
  createdAt?: string;
};

export const emitMockChatMessage = ({
  chatId,
  senderId,
  text,
  messageId = nextMessageId++,
  createdAt = new Date().toISOString(),
}: MockChatMessageInput): ChatTextMessage => {
  const message: ChatTextMessage = {
    id: messageId,
    chat_id: chatId,
    sender_id: senderId,
    type: "text",
    text,
    created_at: createdAt,
  };

  emitMockChatEvent({
    event: "message.created",
    data: {
      chat_id: chatId,
      message,
    },
  });

  return message;
};

export type MockChatReadInput = {
  chatId: number;
  readerId: number;
  lastReadMessageId: number;
};

export const emitMockChatRead = ({
  chatId,
  readerId,
  lastReadMessageId,
}: MockChatReadInput) => {
  emitMockChatEvent({
    event: "chat.read",
    data: {
      chat_id: chatId,
      reader_id: readerId,
      last_read_message_id: lastReadMessageId,
    },
  });
};

type WindowWithMockChat = Window & {
  __skipperMockChat?: {
    emitMessage: (input: MockChatMessageInput) => ChatTextMessage;
    emitRead: (input: MockChatReadInput) => void;
    emitEvent: (event: ChatServerEvent) => void;
  };
};

if (import.meta.env.DEV) {
  (window as WindowWithMockChat).__skipperMockChat = {
    emitMessage: emitMockChatMessage,
    emitRead: emitMockChatRead,
    emitEvent: emitMockChatEvent,
  };
}
