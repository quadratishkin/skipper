import { act, renderHook } from "@testing-library/react";
import { toast } from "sonner";
import { describe, expect, it, vi } from "vitest";

import type { ConsultationOfferDraft, MessengerChat } from "./types";
import { useMessengerOffers } from "./useMessengerOffers";

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const createChat = (overrides: Partial<MessengerChat> = {}): MessengerChat => ({
  id: "chat-1",
  serverChatId: 101,
  peerId: 2,
  name: "Анна Смирнова",
  lastMessage: "",
  unreadCount: 0,
  messages: [
    {
      id: "server-1",
      senderId: 2,
      recipientId: 42,
      type: "text",
      text: "Здравствуйте",
      time: "10:00",
      createdAt: "2026-01-01T10:00:00.000Z",
    },
  ],
  messagesLoaded: true,
  ...overrides,
});

const validDraft: ConsultationOfferDraft = {
  title: "Консультация по Go",
  description: "Разберём горутины и каналы.",
  startsAt: "",
  durationMinutes: "60",
  price: "1500",
  consultationType: "single",
  sessionsCount: "1",
};

const applyUpdates = (
  chat: MessengerChat,
  calls: Array<[(chat: MessengerChat) => MessengerChat, boolean?]>,
) => calls.reduce((current, [updater]) => updater(current), chat);

describe("useMessengerOffers", () => {
  it("создаёт предложение в демо-режиме и добавляет его в чат", async () => {
    const chat = createChat();
    const updateActiveChat =
      vi.fn<
        (
          updater: (chat: MessengerChat) => MessengerChat,
          moveToTop?: boolean,
        ) => void
      >();

    const { result } = renderHook(() =>
      useMessengerOffers({
        currentUserId: 42,
        isDemoMessenger: true,
        activeChat: chat,
        draftChat: null,
        draftMentor: null,
        chatBodyRef: { current: null },
        lastScrollTopRef: { current: 0 },
        updateActiveChat,
        reloadChats: vi.fn().mockResolvedValue(undefined),
        reloadActiveHistory: vi.fn().mockResolvedValue(undefined),
      }),
    );

    let isSuccess = false;

    await act(async () => {
      isSuccess = await result.current.handleOfferSubmit(validDraft);
    });

    expect(isSuccess).toBe(true);
    expect(toast.success).toHaveBeenCalledWith(
      "Предложение отправлено (демо-режим)",
    );

    const finalChat = applyUpdates(chat, updateActiveChat.mock.calls);
    expect(finalChat.messages).toHaveLength(2);
    expect(finalChat.messages[1]).toMatchObject({
      type: "consultation_proposal",
      offer: {
        title: "Консультация по Go",
        price: 150000,
        durationMinutes: 60,
      },
    });
    expect(finalChat.lastMessage).toBe(
      "Предложение консультации: Консультация по Go",
    );
  });

  it("не создаёт предложение с датой в прошлом", async () => {
    const updateActiveChat = vi.fn();

    const { result } = renderHook(() =>
      useMessengerOffers({
        currentUserId: 42,
        isDemoMessenger: true,
        activeChat: createChat(),
        draftChat: null,
        draftMentor: null,
        chatBodyRef: { current: null },
        lastScrollTopRef: { current: 0 },
        updateActiveChat,
        reloadChats: vi.fn().mockResolvedValue(undefined),
        reloadActiveHistory: vi.fn().mockResolvedValue(undefined),
      }),
    );

    let isSuccess = true;

    await act(async () => {
      isSuccess = await result.current.handleOfferSubmit({
        ...validDraft,
        startsAt: "2000-01-01T10:00",
      });
    });

    expect(isSuccess).toBe(false);
    expect(updateActiveChat).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith(
      "Проверьте дату, длительность, число встреч и стоимость консультации.",
    );
  });
});
