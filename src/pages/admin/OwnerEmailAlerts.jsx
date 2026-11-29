import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import "./OwnerEmailAlerts.css";
const API = import.meta.env.VITE_API;
const key = (email, kind) => `${email}:${kind}`;
const mapPrefs = (data) =>
  Object.fromEntries(
    data.emails.flatMap((email) =>
      data.categories.map((c) => [
        key(email, c.key),
        Boolean(
          data.preferences.find((p) => p.email === email && p.kind === c.key)
            ?.enabled,
        ),
      ]),
    ),
  );

export default function OwnerEmailAlerts() {
  const { token } = useAuth();
  const [data, setData] = useState(null),
    [draft, setDraft] = useState({}),
    [saved, setSaved] = useState({}),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    let live = true;
    fetch(`${API}/api/owner-alerts/settings`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok) throw Error("Owner email settings could not load.");
        return response.json();
      })
      .then((result) => {
        if (live) {
          setData(result);
          setDraft(mapPrefs(result));
          setSaved(mapPrefs(result));
        }
      })
      .catch((e) => {
        if (live) setError(e.message);
      });
    return () => {
      live = false;
    };
  }, [token, retry]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  async function request(path, method = "GET", body) {
    const response = await fetch(`${API}/api/owner-alerts${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const result = await response.json();
    if (!response.ok) throw Error(result.message || "The request failed.");
    return result;
  }
  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const preferences = data.emails.flatMap((email) =>
        data.categories.map((c) => ({
          email,
          kind: c.key,
          enabled: draft[key(email, c.key)],
        })),
      );
      const result = await request("/settings", "PUT", { preferences });
      setData((current) => ({ ...current, ...result }));
      setSaved(mapPrefs(result));
      setDraft(mapPrefs(result));
      setNotice(
        "Email preferences saved. They apply to future events; no history will be emailed.",
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function test(email) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await request("/test", "POST", { email });
      setNotice(result.message);
      const updated = await request("/settings");
      setData(updated);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function refresh() {
    setBusy(true);
    setError("");
    try {
      setData(await request("/settings"));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="owner-email-page">
      <header>
        <span>Owner tools</span>
        <h1>My email alerts</h1>
        <p>
          A quiet connection to your community, delivered to the inboxes you
          choose.
        </p>
        <Link to="/today">Back to community overview</Link>
      </header>
      {error && (
        <p role="alert" className="owner-email-error">
          {error}
          {!data && (
            <button
              onClick={() => {
                setError("");
                setRetry((v) => v + 1);
              }}
            >
              Try again
            </button>
          )}
        </p>
      )}
      {notice && (
        <p role="status" className="owner-email-notice">
          {notice}
        </p>
      )}
      {!data ? (
        !error && <p role="status">Loading email preferences…</p>
      ) : (
        <>
          {!data.mail_ready && (
            <p className="owner-email-error">
              Email delivery is not configured. You can save preferences;
              delivery will wait until the sending account is ready.
            </p>
          )}
          <form className="owner-email-panel" onSubmit={save}>
            <h2>Choose what reaches each inbox</h2>
            <p>
              Each checkbox controls one category for one address. All
              categories start off.
            </p>
            <div className="owner-email-inboxes">
              {data.emails.map((email, i) => (
                <div key={email}>
                  <span>Inbox {i + 1}</span>
                  <strong>{email}</strong>
                </div>
              ))}
            </div>
            <div className="owner-email-table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Email me when…</th>
                    {data.emails.map((email, i) => (
                      <th scope="col" key={email}>
                        <span>Inbox {i + 1}</span>
                        <strong>{email}</strong>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.categories.map((c) => (
                    <tr key={c.key}>
                      <th scope="row">{c.label}</th>
                      {data.emails.map((email) => (
                        <td key={email}>
                          <label className="owner-email-check">
                            <input
                              type="checkbox"
                              aria-label={`${c.label} to ${email}`}
                              checked={Boolean(draft[key(email, c.key)])}
                              disabled={busy}
                              onChange={(e) =>
                                setDraft((d) => ({
                                  ...d,
                                  [key(email, c.key)]: e.target.checked,
                                }))
                              }
                            />
                          </label>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="owner-email-save">
              <span>
                {dirty ? "Unsaved changes" : "Preferences up to date"}
              </span>
              <button type="submit" disabled={busy || !dirty}>
                Save preferences
              </button>
            </div>
          </form>
          <section className="owner-email-panel owner-email-rules">
            <h2>Useful alerts, without the noise</h2>
            <ul>
              <li>
                New posts exclude your own posts, imports, and automatic welcome
                posts. Staff alerts mean Staff Announcements.
              </li>
              <li>
                Private messages are only those addressed to you. Messages from
                one conversation are grouped for five minutes; an alert is
                cancelled if you read them first.
              </li>
              <li>
                Lounge alerts fire when a message arrives after 30 quiet
                minutes. This does not email every chat message.
              </li>
              <li>
                Reports about the same unresolved item are grouped. Resolved or
                removed content is checked again before sending.
              </li>
              <li>
                Emails contain a brief notice and a sign-in link, never private
                message text, membership answers, or post excerpts.
              </li>
            </ul>
          </section>
          <section className="owner-email-panel">
            <h2>Check your connection</h2>
            <p>
              Tests send an actual email only to the address on the button.
              Changing checkboxes does not send a test.
            </p>
            <div className="owner-email-tests">
              {data.emails.map((email) => (
                <button
                  type="button"
                  key={email}
                  disabled={busy || !data.mail_ready}
                  onClick={() => test(email)}
                >
                  Send test to {email}
                </button>
              ))}
            </div>
          </section>
          <section className="owner-email-panel">
            <div className="owner-email-delivery-heading">
              <h2>Recent deliveries</h2>
              <button disabled={busy} onClick={refresh}>
                Refresh deliveries
              </button>
            </div>
            <p>
              “Submitted” means the sending service accepted the email, not that
              it reached an inbox. Temporary failures retry up to four attempts.
            </p>
            {!data.deliveries.length ? (
              <p>No emails have been queued yet.</p>
            ) : (
              <div className="owner-email-deliveries">
                {data.deliveries.map((job) => (
                  <article key={job.job_id}>
                    <div>
                      <strong>
                        {job.kind === "test"
                          ? "Test email"
                          : data.categories.find((c) => c.key === job.kind)
                              ?.label || job.kind}
                      </strong>
                      <span>{job.email}</span>
                      <small>
                        {new Date(job.created_at).toLocaleString()} ·{" "}
                        {job.attempts} attempts
                      </small>
                    </div>
                    <span className={`owner-email-state is-${job.state}`}>
                      {job.state}
                    </span>
                    {job.last_error && (
                      <small className="owner-email-delivery-note">
                        {job.last_error}
                      </small>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
