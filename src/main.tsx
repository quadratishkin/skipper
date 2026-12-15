import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";

import { App } from "./App";
import "./global-styles";
import { AuthProvider } from "./context/AuthProvider";
import { ChatWebSocketSession } from "./context/ChatWebSocketSession";
import { NotificationsSession } from "./context/NotificationsSession";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ChatWebSocketSession>
          <NotificationsSession>
            <App />
          </NotificationsSession>
        </ChatWebSocketSession>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
