import { CHAT_MESSAGE_MAX_LENGTH } from "../../constants/values";
import {
  getMockChatMessages,
  getMockChats,
  getMockChatWebSocketTicket,
  markMockChatRead,
  openMockChat,
  sendMockChatMessage,
  USE_MOCKS,
} from "../../mocks";
import { requestJson } from "../client";
import { ApiError, getApiErrorMessage } from "../core";
import { isFileDownloadResponse } from "../files";
import type {
  ChatAttachment,
  ChatEntityId,
  ChatHistory,
  ChatListItem,
  ChatTextMessage,
  ChatWebSocketTicket,
  CreateChatMessageRequest,
  MarkChatReadRequest,
  MarkChatReadResponse,
  OpenChatRequest,
  OpenChatResponse,
} from "./types";
import {
  isChatHistory,
  isChatsResponse,
  isChatTextMessage,
  isChatWebSocketTicket,
  isMarkChatReadResponse,
  isOpenChatResponse,
} from "./validators";

export * from "./types";
export * from "./chatSocket";

export const getChats = async (): Promise<ChatListItem[]> => {
  if (USE_MOCKS) return getMockChats();

  const data = await requestJson("/chats", isChatsResponse, {
    method: "GET",
  });

  return data.items;
};

export const getChatMessages = async (
  chatId: ChatEntityId,
): Promise<ChatHistory> => {
  if (USE_MOCKS) {
    const history = getMockChatMessages(chatId);

    if (!history) {
      throw new ApiError("chat_not_found", "Диалог не найден.");
    }

    return history;
  }

  return requestJson(`/chats/${chatId}/messages`, isChatHistory, {
    method: "GET",
  });
};

const createDownloadLink = (url: string, filename: string) => {
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
};

export const downloadChatAttachment = async (
  chatId: ChatEntityId,
  attachment: ChatAttachment,
): Promise<void> => {
  if (attachment.download_url) {
    createDownloadLink(attachment.download_url, attachment.filename);
    return;
  }

  const data = await requestJson(
    `/chats/${chatId}/attachments/${attachment.id}`,
    isFileDownloadResponse,
    { method: "GET", cache: "no-store" },
  );

  createDownloadLink(data.download_url, attachment.filename);
};

export const openChat = async (
  recipientId: ChatEntityId,
): Promise<OpenChatResponse> => {
  if (USE_MOCKS) return openMockChat(recipientId);

  return requestJson("/chats", isOpenChatResponse, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      recipient_id: recipientId,
    } satisfies OpenChatRequest),
  });
};

export const createChatMessage = async (
  chatId: ChatEntityId,
  text: string,
  clientMessageId: string = crypto.randomUUID(),
  file?: File,
): Promise<ChatTextMessage> => {
  const normalizedText = text.trim();

  if (!normalizedText) {
    throw new ApiError("validation_error", "Сообщение не может быть пустым.");
  }

  if (normalizedText.length > CHAT_MESSAGE_MAX_LENGTH) {
    throw new ApiError(
      "validation_error",
      `Сообщение не должно превышать ${CHAT_MESSAGE_MAX_LENGTH} символов.`,
    );
  }

  if (USE_MOCKS) {
    const attachment: ChatAttachment | undefined = file
      ? {
          id: Date.now(),
          filename: file.name,
          content_type: file.type || "application/octet-stream",
          size_bytes: file.size,
          download_url:
            typeof URL.createObjectURL === "function"
              ? URL.createObjectURL(file)
              : undefined,
        }
      : undefined;
    const message = sendMockChatMessage(
      chatId,
      normalizedText,
      clientMessageId,
      attachment,
    );

    if (!message) {
      throw new ApiError("chat_not_found", "Диалог не найден.");
    }

    return message;
  }

  if (file) {
    const formData = new FormData();

    formData.append("text", normalizedText);
    formData.append("client_message_id", clientMessageId);
    formData.append("file", file);

    return requestJson(`/chats/${chatId}/messages`, isChatTextMessage, {
      method: "POST",
      body: formData,
    });
  }

  return requestJson(`/chats/${chatId}/messages`, isChatTextMessage, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: normalizedText,
      client_message_id: clientMessageId,
    } satisfies CreateChatMessageRequest),
  });
};

export const markChatRead = async (
  chatId: ChatEntityId,
  lastReadMessageId: ChatEntityId,
): Promise<MarkChatReadResponse> => {
  if (USE_MOCKS) {
    const result = markMockChatRead(chatId, lastReadMessageId);

    if (!result) {
      throw new ApiError("chat_not_found", "Диалог не найден.");
    }

    return result;
  }

  return requestJson(`/chats/${chatId}/read`, isMarkChatReadResponse, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      last_read_message_id: lastReadMessageId,
    } satisfies MarkChatReadRequest),
  });
};

export const createChatWebSocketTicket =
  async (): Promise<ChatWebSocketTicket> => {
    if (USE_MOCKS) return getMockChatWebSocketTicket();

    return requestJson("/auth/ws-ticket", isChatWebSocketTicket, {
      method: "POST",
    });
  };

export const getChatsErrorMessage = (error: unknown): string =>
  getApiErrorMessage(error, "Не удалось загрузить чаты");

export const getChatMessagesErrorMessage = (error: unknown): string => {
  if (
    error instanceof ApiError &&
    (error.code === "chat_not_found" || error.code === "not_found")
  ) {
    return "Диалог не найден.";
  }

  return getApiErrorMessage(error, "Не удалось загрузить сообщения");
};

export const getOpenChatErrorMessage = (error: unknown): string =>
  getApiErrorMessage(error, "Не удалось открыть диалог");

export const getCreateChatMessageErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError && error.code === "conflict") {
    return "Сообщение с таким идентификатором уже было отправлено.";
  }

  return getApiErrorMessage(error, "Не удалось отправить сообщение");
};

export const getMarkChatReadErrorMessage = (error: unknown): string =>
  getApiErrorMessage(error, "Не удалось отметить сообщения прочитанными");

export const getChatWebSocketTicketErrorMessage = (error: unknown): string =>
  getApiErrorMessage(error, "Не удалось подключиться к чату");
