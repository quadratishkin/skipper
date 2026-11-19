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
import { refresh as refreshAuth } from "../api/auth";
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
  const reconnectTimeoutRef = useRef<number | null>(null);
  const reconnectAttemptRef = useRef(0);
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

  const scheduleReconnect = useCallback(
    function scheduleReconnect(closeCode?: number) {
      if (!isAuthenticated || reconnectTimeoutRef.current !== null) return;

      const attempt = reconnectAttemptRef.current;
      const delay =
        Math.min(30_000, 1_000 * 2 ** Math.min(attempt, 5)) +
        Math.floor(Math.random() * 500);

      reconnectAttemptRef.current = attempt + 1;
      reconnectTimeoutRef.current = window.setTimeout(() => {
        reconnectTimeoutRef.current = null;

        if (!isAuthenticated) return;

        const reconnect = async () => {
          if (closeCode === 4001) {
            try {
              await refreshAuth(true);
            } catch {
              return;
            }
          }

          const nextTicket = await refreshTicket();

          if (!nextTicket) {
            scheduleReconnect();
          }
        };

        void reconnect();
      }, delay);
    },
    [isAuthenticated, refreshTicket],
  );

  useEffect(() => {
    return () => {
      if (reconnectTimeoutRef.current !== null) {
        window.clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (isAuthLoading) return;

    if (!isAuthenticated || userId === null) {
      requestIdRef.current += 1;
      initialRequestUserIdRef.current = null;
      reconnectAttemptRef.current = 0;

      if (reconnectTimeoutRef.current !== null) {
        window.clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }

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
    const terminalCloseCodes = new Set([1000, 1008, 1009, 4003]);

    const handleOpen = () => {
      reconnectAttemptRef.current = 0;
      setIsConnected(true);
    };
    const handleClose = (event: Event) => {
      const closeEvent = event as CloseEvent;

      setIsConnected(false);

      if (!terminalCloseCodes.has(closeEvent.code)) {
        scheduleReconnect(closeEvent.code);
      }
    };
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
  }, [isAuthenticated, scheduleReconnect, subscribe, ticket]);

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
