import { useCallback, useEffect, useRef, useState } from "react";

import { useAuth } from "./useAuth";
import { useChatWebSocket } from "./useChatWebSocket";
import { getChats } from "../api/chats";

const REFRESH_DELAY_MS = 400;

export const useUnreadChatsCount = (): number => {
  const { user, isAuthenticated } = useAuth();
  const { connectionVersion, subscribe } = useChatWebSocket();
  const [count, setCount] = useState(0);
  const refreshTimeoutRef = useRef<number | null>(null);
  const requestIdRef = useRef(0);

  const refresh = useCallback(async () => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    try {
      const items = await getChats();

      if (requestIdRef.current !== requestId) return;

      setCount(items.filter((chat) => chat.unread_count > 0).length);
    } catch {
      // Счётчик не критичен для работы страницы; обновим при следующем событии.
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const timeoutId = window.setTimeout(() => {
      void refresh();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [connectionVersion, isAuthenticated, refresh, user]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const unsubscribe = subscribe((event) => {
      if (event.event !== "message.created" && event.event !== "chat.read") {
        return;
      }

      if (refreshTimeoutRef.current !== null) {
        window.clearTimeout(refreshTimeoutRef.current);
      }

      refreshTimeoutRef.current = window.setTimeout(() => {
        refreshTimeoutRef.current = null;
        void refresh();
      }, REFRESH_DELAY_MS);
    });

    return () => {
      unsubscribe();

      if (refreshTimeoutRef.current !== null) {
        window.clearTimeout(refreshTimeoutRef.current);
        refreshTimeoutRef.current = null;
      }
    };
  }, [isAuthenticated, refresh, subscribe]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const handleFocus = () => {
      void refresh();
    };

    window.addEventListener("focus", handleFocus);

    return () => window.removeEventListener("focus", handleFocus);
  }, [isAuthenticated, refresh]);

  return isAuthenticated ? count : 0;
};
