import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { STATUSES } from './StatusDot.jsx';

const EMPTY = {
  company: '',
  role: '',
  status: 'saved',
  appliedOn: '',
  followUpOn: '',
  location: '',
  link: '',
  notes: '',
};

export default function ApplicationPanel({ initial, onClose, onSaved }) {
  const isEdit = Boolean(initial?._id);
  const [form, setForm] = useState(() =>
    isEdit
      ? {
          company: initial.company || '',
          role: initial.role || '',
          status: initial.status || 'saved',
          appliedOn: initial.appliedOn || '',
          followUpOn: initial.followUpOn || '',
          location: initial.location || '',
          link: initial.link || '',
          notes: initial.notes || '',
        }
      : EMPTY
  );
  const [error, setError] = useState('');
  const [fields, setFields] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function set(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setFields({});
    setBusy(true);
    try {
      const saved = isEdit
        ? await api(`/applications/${initial._id}`, { method: 'PATCH', body: form })
        : await api('/applications', { method: 'POST', body: form });
      onSaved(saved);
    } catch (err) {
      setError(err.message);
      setFields(err.fields || {});
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="panel-backdrop" onClick={onClose}>
      <aside
        className="panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="panel-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="panel-head">
          <h2 id="panel-title">{isEdit ? 'Edit application' : 'Add application'}</h2>
          <button type="button" className="btn btn-quiet" onClick={onClose}>
            Close
          </button>
        </div>

        {error && (
          <p className="field-error auth-alert" role="alert">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="f-company">Company *</label>
            <input
              id="f-company"
              value={form.company}
              onChange={(e) => set('company', e.target.value)}
              required
              autoFocus
            />
            {fields.company && <span className="field-error">{fields.company}</span>}
          </div>

          <div className="field">
            <label htmlFor="f-role">Role *</label>
            <input
              id="f-role"
              value={form.role}
              onChange={(e) => set('role', e.target.value)}
              required
            />
            {fields.role && <span className="field-error">{fields.role}</span>}
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="f-status">Status</label>
              <select
                id="f-status"
                value={form.status}
                onChange={(e) => set('status', e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s[0].toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="f-location">Location</label>
              <input
                id="f-location"
                value={form.location}
                onChange={(e) => set('location', e.target.value)}
              />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="f-applied">Applied on</label>
              <input
                id="f-applied"
                type="date"
                value={form.appliedOn}
                onChange={(e) => set('appliedOn', e.target.value)}
              />
              {fields.appliedOn && <span className="field-error">{fields.appliedOn}</span>}
            </div>
            <div className="field">
              <label htmlFor="f-followup">Follow up on</label>
              <input
                id="f-followup"
                type="date"
                value={form.followUpOn}
                onChange={(e) => set('followUpOn', e.target.value)}
              />
              {fields.followUpOn && <span className="field-error">{fields.followUpOn}</span>}
            </div>
          </div>

          <div className="field">
            <label htmlFor="f-link">Posting link</label>
            <input
              id="f-link"
              type="url"
              placeholder="https://"
              value={form.link}
              onChange={(e) => set('link', e.target.value)}
            />
            {fields.link && <span className="field-error">{fields.link}</span>}
          </div>

          <div className="field">
            <label htmlFor="f-notes">Notes</label>
            <textarea
              id="f-notes"
              rows={4}
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
            />
            {fields.notes && <span className="field-error">{fields.notes}</span>}
          </div>

          <div className="panel-actions">
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? 'Saving...' : isEdit ? 'Save changes' : 'Add application'}
            </button>
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
