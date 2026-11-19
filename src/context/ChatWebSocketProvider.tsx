import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";

import { ChatWebSocketContext } from "./chatWebSocketContext";
import type { ChatServerEventListener } from "./chatWebSocketContext";
import {
  createChatWebSocketTicket,
  getChatWebSocketTicketErrorMessage,
  type ChatWebSocketTicket,
} from "../api/chats";
import { createChatSocket, type ChatServerEvent } from "../api/chatSocket";
import { useAuth } from "../hooks/useAuth";

type TicketState = {
  userId: number;
  ticket: ChatWebSocketTicket;
};

type TicketErrorState = {
  userId: number;
  message: string;
};

export const ChatWebSocketProvider = ({ children }: PropsWithChildren) => {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [ticketState, setTicketState] = useState<TicketState | null>(null);
  const [errorState, setErrorState] = useState<TicketErrorState | null>(null);
  const [loadingUserId, setLoadingUserId] = useState<number | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState<ChatServerEvent | null>(null);
  const requestIdRef = useRef(0);
  const initialRequestUserIdRef = useRef<number | null>(null);
  const listenersRef = useRef(new Set<ChatServerEventListener>());
  const userId = user?.id ?? null;

  const refreshTicket = useCallback(async () => {
    if (!isAuthenticated || userId === null) return null;

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setLoadingUserId(userId);
    setErrorState(null);

    try {
      const nextTicket = await createChatWebSocketTicket();

      if (requestIdRef.current === requestId) {
        setTicketState({ userId, ticket: nextTicket });
      }

      return nextTicket;
    } catch (requestError) {
      if (requestIdRef.current === requestId) {
        setErrorState({
          userId,
          message: getChatWebSocketTicketErrorMessage(requestError),
        });
      }

      return null;
    } finally {
      if (requestIdRef.current === requestId) {
        setLoadingUserId((currentUserId) =>
          currentUserId === userId ? null : currentUserId,
        );
      }
    }
  }, [isAuthenticated, userId]);

  const subscribe = useCallback((listener: ChatServerEventListener) => {
    listenersRef.current.add(listener);

    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  useEffect(() => {
    if (isAuthLoading) return;

    if (!isAuthenticated || userId === null) {
      requestIdRef.current += 1;
      initialRequestUserIdRef.current = null;
      return;
    }

    if (initialRequestUserIdRef.current === userId) return;

    initialRequestUserIdRef.current = userId;
    void refreshTicket();
  }, [isAuthLoading, isAuthenticated, refreshTicket, userId]);

  const isCurrentUser =
    isAuthenticated && userId !== null && ticketState?.userId === userId;
  const ticket =
    isCurrentUser && ticketState !== null ? ticketState.ticket : null;
  const error =
    isAuthenticated && userId !== null && errorState?.userId === userId
      ? errorState.message
      : null;
  const isLoading = isAuthenticated && loadingUserId === userId;

  useEffect(() => {
    if (!isAuthenticated || !ticket) return;

    const socket = createChatSocket(ticket.ticket);

    const handleOpen = () => setIsConnected(true);
    const handleClose = () => setIsConnected(false);
    const handleMessage = (event: Event) => {
      try {
        const nextEvent = JSON.parse(
          String((event as MessageEvent).data),
        ) as ChatServerEvent;

        setLastEvent(nextEvent);
        listenersRef.current.forEach((listener) => listener(nextEvent));
      } catch {
        // Некорректный кадр игнорируем, соединение продолжаем.
      }
    };

    socket.addEventListener("open", handleOpen);
    socket.addEventListener("close", handleClose);
    socket.addEventListener("message", handleMessage);

    return () => {
      socket.removeEventListener("open", handleOpen);
      socket.removeEventListener("close", handleClose);
      socket.removeEventListener("message", handleMessage);
      socket.close(1000, "provider cleanup");
    };
  }, [isAuthenticated, subscribe, ticket]);

  const value = useMemo(
    () => ({
      ticket,
      isConnected,
      isLoading,
      error,
      lastEvent,
      refreshTicket,
      subscribe,
    }),
    [
      error,
      isConnected,
      isLoading,
      lastEvent,
      refreshTicket,
      subscribe,
      ticket,
    ],
  );

  return (
    <ChatWebSocketContext.Provider value={value}>
      {children}
    </ChatWebSocketContext.Provider>
  );
};
