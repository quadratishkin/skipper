import type { PropsWithChildren } from "react";

import { ChatWebSocketProvider } from "./ChatWebSocketProvider";
import { useAuth } from "../hooks/useAuth";

export const ChatWebSocketSession = ({ children }: PropsWithChildren) => {
  const { user, isAuthenticated } = useAuth();
  const sessionKey =
    isAuthenticated && user ? `user-${user.id}` : "unauthenticated";

  return (
    <ChatWebSocketProvider key={sessionKey}>{children}</ChatWebSocketProvider>
  );
};
