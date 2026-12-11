import { act, renderHook } from "@testing-library/react";
import type { SubmitEvent } from "react";
import { describe, expect, it, vi } from "vitest";

import type { MessengerChat } from "./types";
import { useMessengerMessages } from "./useMessengerMessages";
import type { ChatWebSocketContextValue } from "../../context/chatWebSocketContext";

const createChat = (overrides: Partial<MessengerChat> = {}): MessengerChat => ({
  id: "chat-1",
  serverChatId: 101,
  peerId: 2,
  name: "Анна Смирнова",
  lastMessage: "",
  unreadCount: 0,
  messages: [],
  messagesLoaded: true,
  ...overrides,
});

const applyUpdates = (
  chat: MessengerChat,
  calls: Array<[(chat: MessengerChat) => MessengerChat, boolean?]>,
) => calls.reduce((current, [updater]) => updater(current), chat);

const submitEvent = () =>
  ({
    preventDefault: vi.fn(),
  }) as unknown as SubmitEvent<HTMLFormElement>;

describe("useMessengerMessages", () => {
  it("отправляет сообщение в демо-чате и заменяет временное сообщение", async () => {
    const chat = createChat();
    const updateActiveChat =
      vi.fn<
        (
          updater: (chat: MessengerChat) => MessengerChat,
          moveToTop?: boolean,
        ) => void
      >();
    const setMessage = vi.fn();

    const { result } = renderHook(() =>
      useMessengerMessages({
        currentUserId: 42,
        isDemoMessenger: true,
        isConnected: false,
        isMentee: false,
        isNewDraftChat: false,
        activeChat: chat,
        draftChat: null,
        draftMentor: null,
        message: "Привет!",
        setMessage,
        activeChatRef: { current: chat },
        chatBodyRef: { current: null },
        lastScrollTopRef: { current: 0 },
        updateActiveChat,
        sendCommand:
          vi.fn() as unknown as ChatWebSocketContextValue["sendCommand"],
      }),
    );

    await act(async () => {
      await result.current.handleSendMessage(submitEvent());
    });

    expect(setMessage).toHaveBeenCalledWith("");
    expect(updateActiveChat).toHaveBeenCalled();

    const finalChat = applyUpdates(chat, updateActiveChat.mock.calls);
    expect(finalChat.messages).toHaveLength(1);
    expect(finalChat.messages[0]).toMatchObject({
      type: "text",
      text: "Привет!",
      deliveryStatus: "sent",
    });
    expect(finalChat.lastMessage).toBe("Привет!");
  });

  it("отправляет сообщение через WebSocket и подставляет серверный id", async () => {
    const chat = createChat();
    const updateActiveChat =
      vi.fn<
        (
          updater: (chat: MessengerChat) => MessengerChat,
          moveToTop?: boolean,
        ) => void
      >();
    const sendCommand = vi.fn().mockResolvedValue({
      message: {
        id: 9001,
        chat_id: 101,
        sender_id: 42,
        type: "text",
        text: "Привет!",
        created_at: "2026-01-01T10:00:00.000Z",
      },
    });

    const { result } = renderHook(() =>
      useMessengerMessages({
        currentUserId: 42,
        isDemoMessenger: false,
        isConnected: true,
        isMentee: false,
        isNewDraftChat: false,
        activeChat: chat,
        draftChat: null,
        draftMentor: null,
        message: "Привет!",
        setMessage: vi.fn(),
        activeChatRef: { current: chat },
        chatBodyRef: { current: null },
        lastScrollTopRef: { current: 0 },
        updateActiveChat,
        sendCommand:
          sendCommand as unknown as ChatWebSocketContextValue["sendCommand"],
      }),
    );

    await act(async () => {
      await result.current.handleSendMessage(submitEvent());
    });

    expect(sendCommand).toHaveBeenCalledWith(
      "message.send",
      expect.objectContaining({
        chat_id: 101,
        text: "Привет!",
        client_message_id: expect.any(String),
      }),
    );

    const finalChat = applyUpdates(chat, updateActiveChat.mock.calls);
    expect(finalChat.messages.map((message) => message.id)).toEqual([
      "server-9001",
    ]);
    expect(finalChat.lastMessage).toBe("Привет!");
  });

  it("не отправляет пустое сообщение", async () => {
    const updateActiveChat = vi.fn();

    const { result } = renderHook(() =>
      useMessengerMessages({
        currentUserId: 42,
        isDemoMessenger: true,
        isConnected: false,
        isMentee: false,
        isNewDraftChat: false,
        activeChat: createChat(),
        draftChat: null,
        draftMentor: null,
        message: "   ",
        setMessage: vi.fn(),
        activeChatRef: { current: null },
        chatBodyRef: { current: null },
        lastScrollTopRef: { current: 0 },
        updateActiveChat,
        sendCommand:
          vi.fn() as unknown as ChatWebSocketContextValue["sendCommand"],
      }),
    );

    await act(async () => {
      await result.current.handleSendMessage(submitEvent());
    });

    expect(updateActiveChat).not.toHaveBeenCalled();
  });
});
