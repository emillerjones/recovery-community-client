# Recovery Community: client

React frontend for Recovery Community, a members-only platform for an established peer-support recovery community moving off Facebook. The community wanted a home it owns, with membership admission, moderation and privacy it controls.

**Status:** preparing for a private beta. The platform runs end to end and is being hardened before the community moves over. The server repo's [security overview](https://github.com/emillerjones/recovery-community-server/blob/main/SECURITY_OVERVIEW.md) lists what is in place and what still needs to happen before a full launch.

Backend: [recovery-community-server](https://github.com/emillerjones/recovery-community-server) (Express, PostgreSQL, Socket.IO).

## What it does

**Public site:** home, member stories, our story, community, guidelines, resources, FAQ, discount links, donations, contact and privacy pages. Owners edit most of this content (home, our story, guidelines, resources, FAQ, discount links) through admin editors, so it isn't hard-coded.

**Joining:** registration with email verification and password reset. New accounts wait for admission by staff before they can see anything inside the community.

**Members-only community**
- **Forum:** threaded replies, reactions, @mentions, tags, photos, polls, and content reports.
- **Direct messages:** paginated conversations with photo attachments.
- **The Lounge:** real-time community chat over Socket.IO. New messages are screened by the OpenAI moderation API and queued for staff review; moderation never removes anything on its own.
- **Notifications:** real-time bells for activity, messages and staff alerts.
- **Profiles:** preset or uploaded avatars.

**Staff and owner tools:** membership admission, user and role management, forum flag review, the Lounge review queue with adjustable thresholds, staff chat, content editors for the public pages, and site analytics.

## How it's organized

```
src/
  App.jsx          routes: public pages, auth flows, protected community, role-gated admin
  auth/            AuthContext (JWT session) and the sign-in panel
  contexts/        real-time state: Lounge, Messages, Notifications, StaffChat
  layout/          MarketingLayout (public site) and AppLayout (signed-in shell)
  pages/
    marketing/     public pages
    auth/          register, verify email, reset password
    forum/, forumthread/, Messages.jsx, profile/, CommunityHome.jsx
    admin/         owner and staff tools
  components/      shared UI: RequireAuth, RequireRole, bells, reactions, mentions, lounge, etc.
```

**Access control:** `RequireAuth` and `RequireRole` hide routes in the browser, but they are only for display. The server enforces every permission: it reloads the member's account status on every request and checks role, ownership or conversation membership before returning data. Role IDs: lower is more authority (1 owner, 10 administrator, 50 moderator, 100 member).

## Running locally

Requires the [server](https://github.com/emillerjones/recovery-community-server) running with a PostgreSQL database.

```bash
npm install
cp .env.example .env    # VITE_API=http://localhost:3000
npm run dev             # http://localhost:5173
```

`npm run build` writes the production build to `dist/`. `vercel.json` rewrites all paths to `index.html` so client-side routes work on refresh.

## Stack

React 19, React Router 7, Vite, Socket.IO client, react-toastify, Phosphor and Lucide icons, plus three.js / react-three-fiber for the illustrated scenes on the public site.

## Design direction

The brand thinking behind the look and tone (a fire people gather around and tend together) is in [docs/brand-vision.md](docs/brand-vision.md).
