import { createContext } from "react";

import type { ChatWebSocketTicket } from "../api/chats";
import type { ChatServerEvent } from "../api/chatSocket";

export type ChatServerEventListener = (event: ChatServerEvent) => void;

export type ChatWebSocketContextValue = {
  ticket: ChatWebSocketTicket | null;
  isConnected: boolean;
  connectionVersion: number;
  isLoading: boolean;
  error: string | null;
  lastEvent: ChatServerEvent | null;
  refreshTicket: () => Promise<ChatWebSocketTicket | null>;
  sendCommand: <T = unknown>(
    event: string,
    data: Record<string, unknown>,
  ) => Promise<T>;
  subscribe: (listener: ChatServerEventListener) => () => void;
};

export const ChatWebSocketContext =
  createContext<ChatWebSocketContextValue | null>(null);
