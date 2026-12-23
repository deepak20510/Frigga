import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { STATUSES, StatusDot } from '../components/StatusDot.jsx';
import StatsStrip from '../components/StatsStrip.jsx';
import ApplicationPanel from '../components/ApplicationPanel.jsx';

function localToday() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function ApplicationsPage() {
  const { user, logout } = useAuth();
  const today = localToday();

  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('updated');
  const [page, setPage] = useState(1);

  const [list, setList] = useState({ items: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState('');

  const [panelOpen, setPanelOpen] = useState(false);

  const loadList = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ q, status, sort, page: String(page) });
      setList(await api(`/applications?${params}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [q, status, sort, page]);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError('');
    try {
      setStats(await api(`/applications/stats?today=${today}`));
    } catch (err) {
      setStatsError(err.message);
    } finally {
      setStatsLoading(false);
    }
  }, [today]);

  useEffect(() => {
    const t = setTimeout(loadList, 180);
    return () => clearTimeout(t);
  }, [loadList]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  function handleSaved() {
    setPanelOpen(false);
    loadList();
    loadStats();
  }

  return (
    <main className="page">
      <header className="topbar">
        <span className="wordmark">Trackline</span>
        <div className="topbar-right">
          <span className="muted hide-sm">{user?.name}</span>
          <button type="button" className="btn btn-quiet" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>

      <div className="page-head">
        <h1>Applications</h1>
        <button type="button" className="btn btn-primary" onClick={() => setPanelOpen(true)}>
          Add application
        </button>
      </div>

      <StatsStrip stats={stats} loading={statsLoading} error={statsError} today={today} />

      <div className="toolbar">
        <label className="sr-only" htmlFor="search-q">
          Search applications
        </label>
        <input
          id="search-q"
          type="search"
          placeholder="Search company, role, location"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
        <label className="sr-only" htmlFor="filter-status">
          Filter by status
        </label>
        <select
          id="filter-status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s[0].toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="sort-by">
          Sort by
        </label>
        <select id="sort-by" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="updated">Recently updated</option>
          <option value="followUp">Follow up date</option>
          <option value="appliedOn">Applied date</option>
          <option value="company">Company A–Z</option>
        </select>
      </div>

      {loading && <p className="muted state-msg">Loading applications...</p>}

      {!loading && error && (
        <div className="notice notice-error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn" onClick={loadList}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && list.items.length === 0 && (
        <p className="muted state-msg">
          {q || status ? 'No matching applications.' : 'No applications yet.'}
        </p>
      )}

      {!loading && !error && list.items.length > 0 && (
        <>
          <table className="ledger">
            <thead>
              <tr>
                <th>Company</th>
                <th>Role</th>
                <th>Status</th>
                <th>Applied</th>
                <th>Follow up</th>
              </tr>
            </thead>
            <tbody>
              {list.items.map((item) => {
                const overdue =
                  item.followUpOn &&
                  item.followUpOn < today &&
                  !['offer', 'rejected'].includes(item.status);
                return (
                  <tr key={item._id}>
                    <td data-label="Company">
                      <Link className="row-link" to={`/applications/${item._id}`}>
                        {item.company}
                      </Link>
                    </td>
                    <td data-label="Role">{item.role}</td>
                    <td data-label="Status">
                      <StatusDot status={item.status} />
                    </td>
                    <td data-label="Applied" className="muted">
                      {item.appliedOn || '—'}
                    </td>
                    <td data-label="Follow up" className={overdue ? 'stat-alert' : 'muted'}>
                      {item.followUpOn || '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {list.pages > 1 && (
            <nav className="pager" aria-label="Pagination">
              <button
                type="button"
                className="btn"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <span className="muted">
                Page {page} of {list.pages}
              </span>
              <button
                type="button"
                className="btn"
                disabled={page >= list.pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}

      {panelOpen && (
        <ApplicationPanel onClose={() => setPanelOpen(false)} onSaved={handleSaved} />
      )}
    </main>
  );
}
