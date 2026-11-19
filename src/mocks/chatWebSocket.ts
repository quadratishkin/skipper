import type { ChatTextMessage } from "../api/chats";
import type { ChatServerEvent } from "../api/chatSocket";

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

  send(_data: string) {
    // Отправка команд появится вместе с реальным клиентом чата.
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
    event: "conversation.read",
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
