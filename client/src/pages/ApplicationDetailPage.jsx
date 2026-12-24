import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { STATUSES, StatusDot } from '../components/StatusDot.jsx';
import ApplicationPanel from '../components/ApplicationPanel.jsx';

function formatStamp(value) {
  if (!value) return '—';
  return new Date(value).toISOString().slice(0, 10);
}

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setItem(null);
    setLoading(true);
    setError('');
    try {
      setItem(await api(`/applications/${id}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleStatusChange(nextStatus) {
    setBusy(true);
    setError('');
    try {
      setItem(
        await api(`/applications/${id}`, {
          method: 'PATCH',
          body: { status: nextStatus },
        })
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setBusy(true);
    try {
      await api(`/applications/${id}`, { method: 'DELETE' });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
      setConfirmDelete(false);
    }
  }

  return (
    <main className="page">
      <header className="topbar">
        <Link to="/" className="back-link">
          ← Applications
        </Link>
        {item && (
          <div className="topbar-right">
            <button type="button" className="btn" onClick={() => setEditing(true)}>
              Edit
            </button>
            <button
              type="button"
              className="btn btn-quiet danger-text"
              onClick={() => setConfirmDelete(true)}
            >
              Delete
            </button>
          </div>
        )}
      </header>

      {loading && <p className="muted state-msg">Loading application...</p>}

      {!loading && error && !item && (
        <div className="notice notice-error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn" onClick={load}>
            Retry
          </button>
        </div>
      )}

      {!loading && item && (
        <article className="detail">
          <div className="detail-head">
            <div>
              <h1>{item.company}</h1>
              <p className="detail-role">{item.role}</p>
            </div>
            <div className="detail-status">
              <StatusDot status={item.status} />
              <label className="sr-only" htmlFor="detail-status-select">
                Change status
              </label>
              <select
                id="detail-status-select"
                value={item.status}
                disabled={busy}
                onChange={(e) => handleStatusChange(e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s[0].toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <p className="field-error auth-alert" role="alert">
              {error}
            </p>
          )}

          {confirmDelete && (
            <div className="notice notice-error confirm-bar" role="alert">
              <p>Delete this application?</p>
              <div className="confirm-actions">
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={busy}
                  onClick={handleDelete}
                >
                  {busy ? 'Deleting...' : 'Confirm delete'}
                </button>
                <button
                  type="button"
                  className="btn"
                  disabled={busy}
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <dl className="meta-grid">
            <div>
              <dt>Applied on</dt>
              <dd>{item.appliedOn || '—'}</dd>
            </div>
            <div>
              <dt>Follow up on</dt>
              <dd>{item.followUpOn || '—'}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{item.location || '—'}</dd>
            </div>
            <div>
              <dt>Posting</dt>
              <dd>
                {item.link ? (
                  <a href={item.link} target="_blank" rel="noreferrer">
                    Open link
                  </a>
                ) : (
                  '—'
                )}
              </dd>
            </div>
          </dl>

          <section className="detail-section">
            <h2>Notes</h2>
            <p className={item.notes ? 'notes-text' : 'muted'}>
              {item.notes || 'No notes yet.'}
            </p>
          </section>

          <section className="detail-section">
            <h2>Status history</h2>
            {item.history?.length ? (
              <ol className="history">
                {[...item.history].reverse().map((h, i) => (
                  <li key={`${h.status}-${h.at}-${i}`}>
                    <StatusDot status={h.status} />
                    <span className="muted">{formatStamp(h.at)}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="muted">No history recorded.</p>
            )}
          </section>
        </article>
      )}

      {editing && item && (
        <ApplicationPanel
          initial={item}
          onClose={() => setEditing(false)}
          onSaved={(updated) => {
            setItem(updated);
            setEditing(false);
          }}
        />
      )}
    </main>
  );
}
