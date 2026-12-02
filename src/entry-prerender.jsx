// Build-time only: renders a public page to HTML so crawlers and link
// previews see real content. scripts/prerender.mjs calls render(); the browser
// never loads this file. It mirrors the provider tree in main.jsx, minus the
// browser-only trackers, so the markup matches what React draws on load.
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import { AuthProvider } from "./auth/AuthContext";
import { NotificationsProvider } from "./contexts/NotificationsContext";
import { MessagesProvider } from "./contexts/MessagesContext";
import { LoungeProvider } from "./contexts/LoungeContext";
import { StaffChatProvider } from "./contexts/StaffChatContext";
import App from "./App.jsx";

// The same API base the browser build uses.
export const API = import.meta.env.VITE_API;

export function render(url) {
  return renderToString(
    <StaticRouter location={url}>
      <AuthProvider>
        <NotificationsProvider>
          <MessagesProvider>
            <LoungeProvider>
              <StaffChatProvider><App /></StaffChatProvider>
            </LoungeProvider>
          </MessagesProvider>
        </NotificationsProvider>
      </AuthProvider>
    </StaticRouter>
  );
}
