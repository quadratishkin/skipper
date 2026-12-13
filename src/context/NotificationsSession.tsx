import type { PropsWithChildren } from "react";

import { NotificationsProvider } from "./NotificationsProvider";
import { useAuth } from "../hooks/useAuth";

export const NotificationsSession = ({ children }: PropsWithChildren) => {
  const { user, isAuthenticated } = useAuth();
  const sessionKey =
    isAuthenticated && user ? `user-${user.id}` : "unauthenticated";

  return (
    <NotificationsProvider key={sessionKey}>{children}</NotificationsProvider>
  );
};
