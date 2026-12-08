import type { RefObject, SubmitEvent } from "react";
import { toast } from "sonner";

import { mapApiMessage, mergeMessages } from "./mappers";
import type {
  MessengerChat,
  MessengerDraftMentor,
  MessengerMessage,
} from "./types";
import {
  createMessage,
  getChatPartnerId,
  getMessagePreview,
  isNonRetriableChatCommandError,
  scrollChatToBottom,
} from "./utils";
import { trackGoal } from "../../analytics/metrika";
import {
  createChatMessage,
  getCreateChatMessageErrorMessage,
} from "../../api/chats";
import type { MessageSendResponse } from "../../api/chatSocket";
import type { ChatWebSocketContextValue } from "../../context/chatWebSocketContext";
import { formatTime } from "../../utils/formatters";

type UseMessengerMessagesArgs = {
  currentUserId: number;
  isDemoMessenger: boolean;
  isConnected: boolean;
  isMentee: boolean;
  isNewDraftChat: boolean;
  activeChat: MessengerChat | null;
  draftChat: MessengerChat | null;
  draftMentor: MessengerDraftMentor | null;
  message: string;
  setMessage: (value: string) => void;
  activeChatRef: RefObject<MessengerChat | null>;
  chatBodyRef: RefObject<HTMLDivElement | null>;
  lastScrollTopRef: RefObject<number>;
  updateActiveChat: (
    updater: (chat: MessengerChat) => MessengerChat,
    moveToTop?: boolean,
  ) => void;
  sendCommand: ChatWebSocketContextValue["sendCommand"];
};

export const useMessengerMessages = ({
  currentUserId,
  isDemoMessenger,
  isConnected,
  isMentee,
  isNewDraftChat,
  activeChat,
  draftChat,
  draftMentor,
  message,
  setMessage,
  activeChatRef,
  chatBodyRef,
  lastScrollTopRef,
  updateActiveChat,
  sendCommand,
}: UseMessengerMessagesArgs) => {
  const handleSendMessage = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const text = message.trim();

    if (!text || !activeChat) return;

    const isDraftChat = draftChat?.id === activeChat.id;
    const recipientId = isDraftChat
      ? (draftMentor?.id ?? null)
      : (activeChat.peerId ?? getChatPartnerId(activeChat, currentUserId));

    if (recipientId === null) return;

    const isFirstDirectMessage =
      isMentee &&
      isNewDraftChat &&
      Boolean(draftMentor) &&
      activeChat.messages.length === 0;

    const trackChatStarted = () => {
      if (!isFirstDirectMessage) return;

      trackGoal("chat_started", {
        role: "mentee",
        mentor_id: recipientId,
      });
    };

    const clientMessageId = crypto.randomUUID();
    const pendingMessageId = `pending-${clientMessageId}`;
    const pendingMessage: MessengerMessage = {
      id: pendingMessageId,
      senderId: currentUserId,
      recipientId,
      type: "text",
      text,
      time: formatTime(new Date()),
      createdAt: new Date().toISOString(),
      clientMessageId,
      deliveryStatus: "sending",
    };
    const previousLastMessage = activeChat.lastMessage;

    const replacePendingMessage = (nextMessage: MessengerMessage) => {
      updateActiveChat(
        (chat) => ({
          ...chat,
          lastMessage: getMessagePreview(nextMessage),
          messages: mergeMessages(
            chat.messages.filter(
              ({ id }) => id !== pendingMessageId && id !== nextMessage.id,
            ),
            [nextMessage],
          ),
        }),
        true,
      );
    };

    const failPendingMessage = (error: unknown) => {
      updateActiveChat((chat) => ({
        ...chat,
        lastMessage: previousLastMessage,
        messages: chat.messages.filter(({ id }) => id !== pendingMessageId),
      }));

      if (activeChatRef.current?.id === activeChat.id) {
        setMessage(text);
      }

      toast.error(getCreateChatMessageErrorMessage(error));
    };

    updateActiveChat(
      (chat) => ({
        ...chat,
        lastMessage: text,
        messages: mergeMessages(chat.messages, [pendingMessage]),
      }),
      true,
    );
    setMessage("");
    scrollChatToBottom(chatBodyRef, lastScrollTopRef);

    if (isConnected && activeChat.serverChatId) {
      try {
        const response = await sendCommand<MessageSendResponse>(
          "message.send",
          {
            chat_id: activeChat.serverChatId,
            client_message_id: clientMessageId,
            text,
          },
        );
        const nextMessage = mapApiMessage(
          response.message,
          currentUserId,
          activeChat.peerId,
        );

        replacePendingMessage(nextMessage);
        trackChatStarted();
        return;
      } catch (error) {
        if (isNonRetriableChatCommandError(error)) {
          failPendingMessage(error);
          return;
        }

        // Сетевая ошибка или таймаут — повторяем через REST.
      }
    }

    if (!isDemoMessenger && activeChat.serverChatId) {
      try {
        const sentMessage = await createChatMessage(
          activeChat.serverChatId,
          text,
          clientMessageId,
        );
        const nextMessage = mapApiMessage(
          sentMessage,
          currentUserId,
          activeChat.peerId,
        );

        replacePendingMessage(nextMessage);
        trackChatStarted();
      } catch (error) {
        failPendingMessage(error);
      }

      return;
    }

    const localMessage = createMessage(text, currentUserId, recipientId);
    replacePendingMessage(localMessage);
    trackChatStarted();
  };

  return { handleSendMessage };
};
