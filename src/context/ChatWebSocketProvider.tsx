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
import { ApiError } from "../api/ApiError";
import { refresh as refreshAuth } from "../api/auth";
import {
  createChatWebSocketTicket,
  getChatWebSocketTicketErrorMessage,
  type ChatWebSocketTicket,
} from "../api/chats";
import {
  createChatSocket,
  type ChatServerEvent,
  type ChatSocket,
} from "../api/chatSocket";
import { useAuth } from "../hooks/useAuth";

type TicketState = {
  userId: number;
  ticket: ChatWebSocketTicket;
};

type TicketErrorState = {
  userId: number;
  message: string;
};

type PendingCommand = {
  resolve: (value: unknown) => void;
  reject: (error: Error) => void;
  timeoutId: number;
};

export const ChatWebSocketProvider = ({ children }: PropsWithChildren) => {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [ticketState, setTicketState] = useState<TicketState | null>(null);
  const [errorState, setErrorState] = useState<TicketErrorState | null>(null);
  const [loadingUserId, setLoadingUserId] = useState<number | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionVersion, setConnectionVersion] = useState(0);
  const [lastEvent, setLastEvent] = useState<ChatServerEvent | null>(null);
  const requestIdRef = useRef(0);
  const initialRequestUserIdRef = useRef<number | null>(null);
  const listenersRef = useRef(new Set<ChatServerEventListener>());
  const reconnectTimeoutRef = useRef<number | null>(null);
  const reconnectAttemptRef = useRef(0);
  const socketRef = useRef<ChatSocket | null>(null);
  const pendingCommandsRef = useRef(new Map<string, PendingCommand>());
  const usedTicketRef = useRef<string | null>(null);
  const refreshingTicketRef = useRef<string | null>(null);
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

  const rejectPendingCommands = useCallback((error: Error) => {
    pendingCommandsRef.current.forEach((pendingCommand) => {
      window.clearTimeout(pendingCommand.timeoutId);
      pendingCommand.reject(error);
    });
    pendingCommandsRef.current.clear();
  }, []);

  const sendCommand = useCallback(
    <T = unknown,>(
      event: string,
      data: Record<string, unknown>,
    ): Promise<T> => {
      const socket = socketRef.current;

      if (!socket || socket.readyState !== 1) {
        return Promise.reject(new Error("WebSocket-соединение не установлено"));
      }

      const requestId = crypto.randomUUID();

      return new Promise<T>((resolve, reject) => {
        const timeoutId = window.setTimeout(() => {
          pendingCommandsRef.current.delete(requestId);
          reject(new Error("Превышено время ожидания ответа сервера"));
        }, 10_000);

        pendingCommandsRef.current.set(requestId, {
          resolve: (value) => resolve(value as T),
          reject,
          timeoutId,
        });

        try {
          socket.send(
            JSON.stringify({
              event,
              request_id: requestId,
              data,
            }),
          );
        } catch (error) {
          window.clearTimeout(timeoutId);
          pendingCommandsRef.current.delete(requestId);
          reject(
            error instanceof Error
              ? error
              : new Error("Не удалось отправить команду"),
          );
        }
      });
    },
    [],
  );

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
              // Не удалось обновить токен — переподключимся позже.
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

    // Билет одноразовый. В StrictMode эффект запускается дважды с тем же
    // билетом, поэтому повторно его не используем и запрашиваем новый.
    if (usedTicketRef.current === ticket.ticket) {
      if (refreshingTicketRef.current === ticket.ticket) return;

      refreshingTicketRef.current = ticket.ticket;

      void refreshTicket().then((nextTicket) => {
        refreshingTicketRef.current = null;

        if (!nextTicket) {
          scheduleReconnect();
          return;
        }

        // В моках билет всегда один и тот же — разрешаем его повторно,
        // чтобы не уйти в бесконечный цикл обновления билета.
        if (nextTicket.ticket === ticket.ticket) {
          usedTicketRef.current = null;
        }
      });
      return;
    }

    usedTicketRef.current = ticket.ticket;

    const socket = createChatSocket(ticket.ticket);
    const terminalCloseCodes = new Set([1000, 1008, 1009, 4003]);

    socketRef.current = socket;

    const handleOpen = () => {
      reconnectAttemptRef.current = 0;
      setIsConnected(true);
      setConnectionVersion((current) => current + 1);
    };
    const handleClose = (event: Event) => {
      const closeEvent = event as CloseEvent;

      setIsConnected(false);
      rejectPendingCommands(new Error("WebSocket-соединение закрыто"));

      if (!terminalCloseCodes.has(closeEvent.code)) {
        scheduleReconnect(closeEvent.code);
      }
    };
    const handleMessage = (event: Event) => {
      try {
        const nextEvent = JSON.parse(
          String((event as MessageEvent).data),
        ) as ChatServerEvent;

        if (
          nextEvent.event === "command.succeeded" ||
          nextEvent.event === "command.failed"
        ) {
          if (nextEvent.request_id === null) return;

          const pendingCommand = pendingCommandsRef.current.get(
            nextEvent.request_id,
          );

          if (!pendingCommand) return;

          window.clearTimeout(pendingCommand.timeoutId);
          pendingCommandsRef.current.delete(nextEvent.request_id);

          if (nextEvent.event === "command.succeeded") {
            pendingCommand.resolve(nextEvent.data);
          } else {
            pendingCommand.reject(
              new ApiError(nextEvent.error.code, nextEvent.error.message),
            );
          }

          return;
        }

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
      rejectPendingCommands(new Error("WebSocket-соединение закрыто"));
      socket.close(1000, "provider cleanup");

      if (socketRef.current === socket) {
        socketRef.current = null;
      }
    };
  }, [
    isAuthenticated,
    refreshTicket,
    rejectPendingCommands,
    scheduleReconnect,
    subscribe,
    ticket,
  ]);

  const value = useMemo(
    () => ({
      ticket,
      isConnected,
      connectionVersion,
      isLoading,
      error,
      lastEvent,
      refreshTicket,
      sendCommand,
      subscribe,
    }),
    [
      connectionVersion,
      error,
      isConnected,
      isLoading,
      lastEvent,
      refreshTicket,
      sendCommand,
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
