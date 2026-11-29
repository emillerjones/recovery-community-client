import { useEffect, useRef, useState } from "react";

const date = value => value ? new Date(value).toLocaleString() : "Not recorded";
const method = value => ({ standard: "Standard application", personal_invite: "Personal invitation", shared_code: "Shared community code" })[value] || "Not recorded";
const status = value => ({ approved: "Approved", rejected: "Rejected", pending: "Pending", unverified: "Unverified" })[value] || "Not recorded";
const automatic = item => !item.reviewed_at && ["personal_invite", "shared_code"].includes(item.admission_method);

export default function ApplicationHistory({ token }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(0);
  useEffect(() => {
    let live = true;
    fetch(`${import.meta.env.VITE_API}/api/admissions/applications?status=all`, {
      headers: { Authorization: `Bearer ${token}` }, cache: "no-store",
    }).then(async response => {
      if (!response.ok) throw Error(response.status === 403 ? "Owner or administrator access is required." : "Application history could not be loaded.");
      return response.json();
    }).then(data => {
      if (!live) return;
      setRecords(data.filter(item => item.reviewed_at || ["approved", "rejected"].includes(item.account_status))
        .sort((a, b) => Date.parse(b.reviewed_at || b.email_verified_at || b.created_at) - Date.parse(a.reviewed_at || a.email_verified_at || a.created_at)));
    }).catch(e => { if (live) setError(e.message); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [token, retry]);
  const query = search.trim().toLowerCase();
  const matches = records.filter(item => (filter === "all" || item.account_status === filter)
    && `${item.username} ${item.email}`.toLowerCase().includes(query));
  const pageCount = Math.max(1, Math.ceil(matches.length / 20));
  return <section className="membership-section membership-history" aria-labelledby="history-title">
    <div className="membership-section__title"><h2 id="history-title">Application history</h2><span>{records.length}</span></div>
    <p className="membership-help">Original membership answers, preserved after review or automatic admission. Only Owners and Administrators can view them.</p>
    <div className="membership-history-controls">
      <label>Find a member<input type="search" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} placeholder="Username or email" /></label>
      <label>Membership status<select value={filter} onChange={e => { setFilter(e.target.value); setPage(0); }}><option value="all">All history</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></label>
    </div>
    {loading ? <p role="status">Loading application history…</p> : error ? <div role="alert"><p>{error}</p><button onClick={() => { setError(""); setLoading(true); setRetry(v => v + 1); }}>Try again</button></div> : <>
      <p className="membership-history-count" role="status">{matches.length} {matches.length === 1 ? "application" : "applications"}{query ? " matching your search" : ""}</p>
      {matches.length === 0 ? <p className="membership-empty">{records.length ? "No applications match these filters." : "No reviewed applications or admitted members yet."}</p> : <div className="membership-history-list">
        {matches.slice(page * 20, (page + 1) * 20).map(item => <article className="membership-history-row" key={item.application_id}>
          <div className="membership-history-member"><strong>{item.username}</strong><span>{item.email}</span></div>
          <div className="membership-history-meta"><span className={`membership-history-status is-${item.account_status}`}>{status(item.account_status)}</span><span>Applied {date(item.created_at)}</span><span>{item.reviewed_at ? `${date(item.reviewed_at)} · ${item.reviewer_username || "Reviewer not recorded"}` : automatic(item) ? `Automatic admission · ${method(item.admission_method)}` : "Review not recorded"}</span></div>
          <button onClick={() => setSelected(item)} aria-label={`View answers for ${item.username}`}>View answers</button>
        </article>)}
      </div>}
      {pageCount > 1 && <nav className="membership-history-paging" aria-label="Application history pages"><button disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</button><span>Page {page + 1} of {pageCount}</span><button disabled={page + 1 >= pageCount} onClick={() => setPage(p => p + 1)}>Next</button></nav>}
    </>}
    {selected && <Answers application={selected} onClose={() => setSelected(null)} />}
  </section>;
}

function Answers({ application: item, onClose }) {
  const dialog = useRef(null);
  useEffect(() => { dialog.current.showModal(); }, []);
  return <dialog ref={dialog} className="membership-answer-dialog" aria-labelledby="membership-answer-title" onClose={onClose} onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
    <div className="membership-answer-panel">
      <header><div><span>Original application · View only</span><h2 id="membership-answer-title">{item.username}</h2><p>{item.email}</p></div><button autoFocus onClick={() => dialog.current.close()} aria-label="Close application answers">Close</button></header>
      <dl className="membership-answer-details"><div><dt>Applied</dt><dd>{date(item.created_at)}</dd></div><div><dt>Membership status</dt><dd>{status(item.account_status)}</dd></div><div><dt>Admission method</dt><dd>{method(item.admission_method)}</dd></div><div><dt>{item.reviewed_at ? "Reviewed" : "Email verified"}</dt><dd>{date(item.reviewed_at || item.email_verified_at)}</dd></div><div><dt>Reviewer</dt><dd>{item.reviewed_at ? item.reviewer_username || "Not recorded" : automatic(item) ? "Automatic admission; no manual reviewer" : "Not recorded"}</dd></div></dl>
      <div className="membership-original-answers"><h3>Why would you like to join our private support community?</h3><p>{item.reason_for_joining}</p><h3>How did you find our website or forum?</h3><p>{item.how_did_you_find_us}</p>{item.rejection_reason && <><h3>Rejection note</h3><p>{item.rejection_reason}</p></>}</div>
    </div>
  </dialog>;
}
