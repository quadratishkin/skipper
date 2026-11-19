import { createContext } from "react";

import type { ChatWebSocketTicket } from "../api/chats";
import type { ChatServerEvent } from "../api/chatSocket";

export type ChatServerEventListener = (event: ChatServerEvent) => void;

export type ChatWebSocketContextValue = {
  ticket: ChatWebSocketTicket | null;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  lastEvent: ChatServerEvent | null;
  refreshTicket: () => Promise<ChatWebSocketTicket | null>;
  subscribe: (listener: ChatServerEventListener) => () => void;
};

export const ChatWebSocketContext =
  createContext<ChatWebSocketContextValue | null>(null);
