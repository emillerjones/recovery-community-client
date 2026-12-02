import { lazy, Suspense } from "react";
import { Navigate, Routes, Route } from "react-router-dom";
import Home from "./pages/marketing/Home";
import Community from "./pages/marketing/Community";
import DiscountLinks from "./pages/marketing/DiscountLinks";
import Guidelines from "./pages/marketing/Guidelines";
import Stories from "./pages/marketing/Stories";
import OurStory from "./pages/marketing/OurStory";
import Contact from "./pages/marketing/Contact";
import RequireRole from "./components/RequireRole";
import MarketingLayout from "./layout/MarketingLayout";
import AppLayout from "./layout/AppLayout";
import Resources from "./pages/marketing/Resources";
import MonetaryGifts from "./pages/marketing/MonetaryGifts";
import FAQ from "./pages/marketing/FAQ";
import Privacy from "./pages/marketing/Privacy";
import RequireAuth from "./components/RequireAuth";

// Marketing pages load up front: they are prerendered, and React must draw
// them at once to replace that HTML without a gap. Member, admin and auth
// pages load on first visit, so public visitors don't download them.
const OurStoryAdmin = lazy(() => import("./pages/admin/OurStoryAdmin"));
const HomeAdmin = lazy(() => import("./pages/admin/HomeAdmin"));
const GuidelinesAdmin = lazy(() => import("./pages/admin/GuidelinesAdmin"));
const CommunityHome = lazy(() => import("./pages/CommunityHome"));
const Register = lazy(() => import("./pages/auth/Register"));
const UserManagement = lazy(() => import("./pages/admin/UserManagement"));
const ForumFlags = lazy(() => import("./pages/admin/ForumFlags"));
const LoungeModeration = lazy(() => import("./pages/admin/LoungeModeration"));
const ResourcesAdmin = lazy(() => import("./pages/admin/ResourcesAdmin"));
const Forum = lazy(() => import("./pages/forum/Forum"));
const ForumThread = lazy(() => import("./pages/forumthread/ForumThread"));
const Messages = lazy(() => import("./pages/Messages"));
const VerifyEmail = lazy(() => import("./pages/auth/VerifyEmail"));
const ResetPassword = lazy(() => import("./pages/auth/ResetPassword"));
const MembershipAdmin = lazy(() => import("./pages/admin/MembershipAdmin"));
const OwnerEmailAlerts = lazy(() => import("./pages/admin/OwnerEmailAlerts"));
const Profile = lazy(() => import("./pages/profile/Profile"));
const AnalyticsAdmin = lazy(() => import("./pages/admin/AnalyticsAdmin"));
const FAQAdmin = lazy(() => import("./pages/admin/FAQAdmin"));
const DiscountAdmin = lazy(() => import("./pages/admin/DiscountAdmin"));

export default function App() {
  return (
    <Suspense fallback={null}>
    <Routes>
      {/* Registration is a full application, so it gets room to breathe instead
          of using the compact login drawer. All three signup flows use it. */}
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Marketing/logged-out routes — transparent hero nav */}
      <Route path="/" element={<MarketingLayout />}>
        <Route index element={<Home />} />
        <Route path="home3" element={<Navigate to="/" replace />} />
        {/* Direct /login visits show the homepage behind the login drawer. */}
        <Route path="login" element={<Home />} />
        <Route path="stories" element={<Stories />} />
        <Route path="ourstory" element={<OurStory />} />
        <Route path="mystory" element={<Navigate to="/ourstory" replace />} />
        <Route path="community" element={<Community />} />
        <Route path="guidelines" element={<Guidelines />} />
        <Route path="contact" element={<Contact />} />
        <Route path="discountlinks" element={<DiscountLinks />} />
        <Route path="discountlinks2" element={<Navigate to="/discountlinks" replace />} />
        <Route path="about" element={<Navigate to="/" replace />} />
        <Route path="about2" element={<Navigate to="/" replace />} />
        <Route path="home" element={<Navigate to="/" replace />} />
        <Route path="home-test" element={<Navigate to="/" replace />} />
        <Route path="resources" element={<Resources />} />
        <Route path="resources-old" element={<Navigate to="/resources" replace />} />
        <Route path="resources2" element={<Navigate to="/resources" replace />} />
        <Route path="donate" element={<MonetaryGifts />} />
        <Route path="faq" element={<FAQ />} />
        <Route path="faq2" element={<Navigate to="/faq" replace />} />
        <Route path="privacy" element={<Privacy />} />
      </Route>

      {/* App/logged-in routes — solid utility nav */}
      {/* Full-bleed, no site nav — this is a one-time ceremonial screen, not a
          normal app page. */}
      <Route
        path="/welcome"
        element={<RequireAuth><Navigate to="/forum?welcome=1" replace /></RequireAuth>}
      />

      <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route path="/today" element={<CommunityHome />} />
        <Route path="/forum" element={<Forum />} />
        <Route path="/forum/:postId" element={<ForumThread />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/messages/:conversationId" element={<Messages />} />
        <Route path="/profile" element={<Profile />} />
        <Route
          path="/admin/discount-editor"
          element={
            <RequireRole maxRoleId={1}>
              <DiscountAdmin />
            </RequireRole>
          }
        />
        <Route path="/admin/guidelines-editor" element={<RequireRole maxRoleId={1}><GuidelinesAdmin /></RequireRole>} />
        <Route path="/admin/lounge-review" element={<RequireRole maxRoleId={50}><LoungeModeration /></RequireRole>} />
        <Route path="/admin/ourstory-editor" element={<RequireRole maxRoleId={1}><OurStoryAdmin /></RequireRole>} />
        <Route path="/admin/home-editor" element={<RequireRole maxRoleId={1}><HomeAdmin /></RequireRole>} />
        <Route path="/admin/home-test-editor" element={<Navigate to="/admin/home-editor" replace />} />
        <Route path="/admin/resources-editor" element={<RequireRole maxRoleId={1}><ResourcesAdmin /></RequireRole>} />
        <Route
          path="/admin/faq-editor"
          element={
            <RequireRole maxRoleId={1}>
              <FAQAdmin />
            </RequireRole>
          }
        />
        <Route
          path="/admin/stats"
          element={
            <RequireRole maxRoleId={1}>
              <AnalyticsAdmin />
            </RequireRole>
          }
        />
        <Route
          path="/admin/membership"
          element={
            <RequireRole maxRoleId={10}>
              <MembershipAdmin />
            </RequireRole>
          }
        />
        <Route path="/admin/email-alerts" element={<RequireRole maxRoleId={1}><OwnerEmailAlerts /></RequireRole>} />
        <Route
          path="/admin/users"
          element={
            <RequireRole maxRoleId={10}>
              <UserManagement />
            </RequireRole>
          }
        />
        <Route
          path="/admin/forum-flags"
          element={
            <RequireRole maxRoleId={50}>
              <ForumFlags />
            </RequireRole>
          }
        />
        {/* future: /community, /chat, /journal, /profile */}
      </Route>
    </Routes>
    </Suspense>
  );
}
