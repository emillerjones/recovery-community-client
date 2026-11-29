import { createElement, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  UsersRound,
  Mail,
  Flag,
  MessageSquare,
  MessagesSquare,
  Megaphone,
  Settings2,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { useLounge } from "../contexts/LoungeContext";
import "./OwnerOverview.css";

export default function OwnerOverview() {
  const { token } = useAuth();
  const { openLounge } = useLounge();
  const [data, setData] = useState(null),
    [error, setError] = useState(false),
    [retry, setRetry] = useState(0),
    [activity, setActivity] = useState(null);
  useEffect(() => {
    let live = true,
      running = false;
    const load = async () => {
      if (running || document.hidden) return;
      running = true;
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API}/api/owner-alerts/dashboard`,
          { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" },
        );
        if (!response.ok) throw Error();
        const result = await response.json();
        if (live) {
          setData(result);
          setError(false);
        }
      } catch {
        if (live) setError(true);
      } finally {
        running = false;
      }
    };
    void load();
    const timer = setInterval(load, 60000);
    window.addEventListener("focus", load);
    return () => {
      live = false;
      clearInterval(timer);
      window.removeEventListener("focus", load);
    };
  }, [token, retry]);
  const count = (key) =>
    data ? new Intl.NumberFormat("en-US").format(data[key]) : "—";
  const needs = [
    {
      key: "pending_members",
      label: "Pending members",
      note: "Awaiting approval",
      to: "/admin/membership",
      Icon: UsersRound,
    },
    {
      key: "unread_conversations",
      label: "Private messages",
      note: "Unread conversations to you",
      to: "/messages",
      Icon: Mail,
    },
    {
      key: "flagged_items",
      label: "Flagged content",
      note: "Unresolved items, counted once",
      to: "/admin/forum-flags",
      Icon: Flag,
    },
  ];
  const today = [
    {
      key: "community_posts",
      label: "Community posts",
      note: "New posts today",
      Icon: MessageSquare,
      action: () => setActivity(activity === "community" ? null : "community"),
    },
    {
      key: "lounge_messages",
      label: "Lounge messages",
      note: "Messages today",
      Icon: MessagesSquare,
      action: openLounge,
    },
    {
      key: "staff_posts",
      label: "Staff Announcements",
      note: "New announcements today",
      Icon: Megaphone,
      action: () => setActivity(activity === "staff" ? null : "staff"),
    },
  ];
  const posts =
    activity === "staff" ? data?.recent_staff_posts : data?.recent_posts;
  return (
    <section className="owner-overview" aria-labelledby="owner-overview-title">
      <header>
        <div>
          <span className="owner-overview-eyebrow">Your Owner workspace</span>
          <h2 id="owner-overview-title">Community overview</h2>
        </div>
        <Link to="/admin/email-alerts">
          <Settings2 size={16} /> Email alerts
        </Link>
      </header>
      {error && (
        <p className="owner-overview-error" role="status">
          {data
            ? "Counts could not refresh. Showing the last update."
            : "Community counts could not load."}
          <button onClick={() => setRetry((v) => v + 1)}>Try again</button>
        </p>
      )}
      <h3>Needs your attention</h3>
      <div className="owner-overview-grid">
        {needs.map(({ key, label, note, to, Icon }) => (
          <Link to={to} className="owner-overview-card" key={key}>
            {createElement(Icon, { size: 19 })}
            <span className="owner-overview-number">{count(key)}</span>
            <strong>{label}</strong>
            <small>{note}</small>
          </Link>
        ))}
      </div>
      <div className="owner-overview-activity-heading">
        <h3>Community activity today</h3>
        <span>Central time</span>
      </div>
      <div className="owner-overview-grid is-activity">
        {today.map(({ key, label, note, Icon, action }) => (
          <button
            type="button"
            className="owner-overview-card"
            onClick={action}
            key={key}
            disabled={!data}
          >
            {createElement(Icon, { size: 19 })}
            <span className="owner-overview-number">{count(key)}</span>
            <strong>{label}</strong>
            <small>{note}</small>
          </button>
        ))}
      </div>
      {activity && data && (
        <div className="owner-overview-recent">
          <div>
            <h3>
              {activity === "staff"
                ? "Staff Announcements today"
                : "Community posts today"}
            </h3>
            <button onClick={() => setActivity(null)}>Close list</button>
          </div>
          <p>
            Latest 20 today. Your own posts and automatic welcome posts are
            excluded.
          </p>
          {!posts?.length ? (
            <p>No new posts today.</p>
          ) : (
            posts.map((post) => (
              <Link key={post.post_id} to={`/forum/${post.post_id}`}>
                <strong>{post.title}</strong>
                <span>
                  {post.username} ·{" "}
                  {new Date(post.created_at).toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                    timeZone: "America/Chicago",
                  })}
                </span>
              </Link>
            ))
          )}
        </div>
      )}
      <footer>
        <span>
          {data
            ? `Updated ${new Date(data.updated_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`
            : "Loading community counts…"}
        </span>
        <button type="button" onClick={() => setRetry((v) => v + 1)}>
          <RefreshCw size={14} /> Refresh counts
        </button>
      </footer>
    </section>
  );
}
