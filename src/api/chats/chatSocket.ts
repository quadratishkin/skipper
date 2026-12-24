import type { ChatMessage } from "./types";
import { createMockChatWebSocket } from "../../mocks/chatWebSocket";
import { USE_MOCKS } from "../../mocks/config";
import type { AppNotification } from "../../types/notification";
import type { ConsultationOffer } from "../consultations";
import { API_URL } from "../core";
import type { DisputeStatus, DisputeTargetType } from "../moderation";

export type ChatServerEvent =
  | {
      event: "message.created";
      data: {
        chat_id: number;
        message: ChatMessage;
      };
    }
  | {
      event: "chat.read";
      data: {
        chat_id: number;
        reader_id?: number;
        last_read_message_id?: number;
      };
    }
  | {
      event: "proposal.updated";
      data: {
        chat_id: number;
        offer?: ConsultationOffer;
      };
    }
  | {
      event: "notification.created" | "notification.updated";
      data: {
        notification: AppNotification;
        unread_count: number;
      };
    }
  | {
      event: "notification.deleted";
      data: {
        notification_id: number;
        unread_count: number;
      };
    }
  | {
      event: "dispute.updated";
      data: {
        dispute_id: number;
        target_type: DisputeTargetType;
        target_id: number;
        status: DisputeStatus;
      };
    }
  | {
      event: "command.succeeded";
      request_id: string | null;
      data: unknown;
    }
  | {
      event: "command.failed";
      request_id: string | null;
      error: {
        code: string;
        message: string;
      };
    };

export type MessageSendResponse = {
  chat_id: number;
  result: "created" | "existing";
  message: ChatMessage;
};

export type ChatReadResponse = {
  chat_id: number;
  reader_id: number;
  last_read_message_id: number;
  unread_count: number;
};

export type ChatSocket = EventTarget & {
  readyState: number;
  send: (data: string) => void;
  close: (code?: number, reason?: string) => void;
};

const buildChatWebSocketUrl = (ticket: string): string => {
  const apiUrl = new URL(API_URL, window.location.origin);
  apiUrl.protocol = apiUrl.protocol === "https:" ? "wss:" : "ws:";
  apiUrl.pathname = `${apiUrl.pathname.replace(/\/$/, "")}/ws`;
  apiUrl.search = new URLSearchParams({ ticket }).toString();

  return apiUrl.toString();
};

export const createChatSocket = (ticket: string): ChatSocket => {
  if (USE_MOCKS) return createMockChatWebSocket();

  return new WebSocket(buildChatWebSocketUrl(ticket));
};
