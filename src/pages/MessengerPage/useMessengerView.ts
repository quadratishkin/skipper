import { useEffect, useLayoutEffect, useRef, useState } from "react";

import type { MessengerChat } from "./types";

type UseMessengerViewArgs = {
  activeChat: MessengerChat | null;
  activeChatId: string;
  historyLoadingChatId: string | null;
  message: string;
};

export const useMessengerView = ({
  activeChat,
  activeChatId,
  historyLoadingChatId,
  message,
}: UseMessengerViewArgs) => {
  const [hiddenPinnedChatIds, setHiddenPinnedChatIds] = useState<string[]>([]);
  const [isScrollbarVisible, setIsScrollbarVisible] = useState(false);
  const [highlightedMessageId, setHighlightedMessageId] = useState<
    string | null
  >(null);

  const messageRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const chatBodyRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const highlightTimeoutRef = useRef<number | null>(null);
  const scrollbarTimeoutRef = useRef<number | null>(null);
  const lastScrollTopRef = useRef(0);
  const lastActiveChatIdRef = useRef<string | null>(null);
  const scrolledChatIdRef = useRef<string | null>(null);

  const pinnedMessage =
    activeChat?.messages.find(({ id }) => id === activeChat.pinnedMessage) ??
    null;

  const handleHidePinned = () => {
    if (!activeChat) return;

    setHiddenPinnedChatIds((prev) => [...prev, activeChat.id]);
  };

  const handleJumpToPinned = () => {
    const messageId = activeChat?.pinnedMessage;

    if (!messageId) return;

    const element = messageRefs.current[messageId];

    if (!element) return;

    element.scrollIntoView({ behavior: "smooth", block: "center" });
    setHighlightedMessageId(messageId);

    if (highlightTimeoutRef.current !== null) {
      window.clearTimeout(highlightTimeoutRef.current);
    }

    highlightTimeoutRef.current = window.setTimeout(() => {
      setHighlightedMessageId(null);
      highlightTimeoutRef.current = null;
    }, 3000);
  };

  const handleChatScroll = (scrollTop: number) => {
    if (scrollTop === lastScrollTopRef.current) return;

    lastScrollTopRef.current = scrollTop;
    setIsScrollbarVisible(true);

    if (scrollbarTimeoutRef.current !== null) {
      window.clearTimeout(scrollbarTimeoutRef.current);
    }

    scrollbarTimeoutRef.current = window.setTimeout(() => {
      setIsScrollbarVisible(false);
      scrollbarTimeoutRef.current = null;
    }, 2000);
  };

  useEffect(() => {
    lastScrollTopRef.current = -1;
  }, [activeChatId]);

  useLayoutEffect(() => {
    const currentChatId = activeChat?.id ?? null;

    if (lastActiveChatIdRef.current !== currentChatId) {
      lastActiveChatIdRef.current = currentChatId;
      scrolledChatIdRef.current = null;
    }

    if (
      !activeChat ||
      historyLoadingChatId === activeChat.id ||
      (activeChat.messagesLoaded === false &&
        activeChat.messages.length === 0) ||
      scrolledChatIdRef.current === activeChat.id
    ) {
      return;
    }

    const body = chatBodyRef.current;

    if (!body) return;

    const lastReadMessage =
      activeChat.selfLastReadMessageId != null
        ? messageRefs.current[`server-${activeChat.selfLastReadMessageId}`]
        : null;

    if (lastReadMessage) {
      const bodyRect = body.getBoundingClientRect();
      const messageRect = lastReadMessage.getBoundingClientRect();
      const messageTop = messageRect.top - bodyRect.top + body.scrollTop;
      const messageCenter = messageTop + messageRect.height / 2;

      body.scrollTop = Math.max(0, messageCenter - body.clientHeight / 2);
    } else {
      body.scrollTop = body.scrollHeight;
    }

    lastScrollTopRef.current = body.scrollTop;
    scrolledChatIdRef.current = activeChat.id;
  }, [
    activeChat,
    activeChat?.id,
    activeChat?.messages.length,
    activeChat?.messagesLoaded,
    historyLoadingChatId,
  ]);

  useLayoutEffect(() => {
    const composer = composerRef.current;

    if (!composer) return;

    const resizeComposer = () => {
      const body = chatBodyRef.current;
      const wasAtBottom = body
        ? body.scrollHeight - body.scrollTop - body.clientHeight <= 2
        : false;

      composer.style.height = "auto";

      const styles = window.getComputedStyle(composer);
      const maxHeight = Number.parseFloat(styles.maxHeight);
      const borders =
        Number.parseFloat(styles.borderTopWidth) +
        Number.parseFloat(styles.borderBottomWidth);
      const contentHeight = composer.scrollHeight + borders;
      const nextHeight = Number.isFinite(maxHeight)
        ? Math.min(contentHeight, maxHeight)
        : contentHeight;

      composer.style.height = `${nextHeight}px`;
      const isScrollable =
        Number.isFinite(maxHeight) && contentHeight > maxHeight;

      composer.style.overflowY = isScrollable ? "auto" : "hidden";

      if (isScrollable) {
        composer.scrollTop = composer.scrollHeight;
      }

      if (body && wasAtBottom) {
        body.scrollTop = body.scrollHeight;
        lastScrollTopRef.current = body.scrollTop;
      }
    };

    resizeComposer();
    window.addEventListener("resize", resizeComposer);

    return () => window.removeEventListener("resize", resizeComposer);
  }, [message, activeChatId]);

  useEffect(
    () => () => {
      if (highlightTimeoutRef.current !== null) {
        window.clearTimeout(highlightTimeoutRef.current);
      }

      if (scrollbarTimeoutRef.current !== null) {
        window.clearTimeout(scrollbarTimeoutRef.current);
      }
    },
    [],
  );

  return {
    chatBodyRef,
    composerRef,
    handleChatScroll,
    handleHidePinned,
    handleJumpToPinned,
    hiddenPinnedChatIds,
    highlightedMessageId,
    isScrollbarVisible,
    lastScrollTopRef,
    messageRefs,
    pinnedMessage,
  };
};
