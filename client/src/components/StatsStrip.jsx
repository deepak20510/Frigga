import { Link } from 'react-router-dom';
import { STATUSES } from './StatusDot.jsx';

export default function StatsStrip({ stats, loading, error, today }) {
  if (loading) {
    return <p className="stats-strip muted">Loading summary...</p>;
  }
  if (error) {
    return <p className="stats-strip field-error">{error}</p>;
  }
  if (!stats) return null;

  return (
    <section className="summary" aria-label="Summary">
      <div className="stats-strip">
        <span>
          <strong>{stats.total}</strong> total
        </span>
        {STATUSES.map((s) => (
          <span key={s}>
            <strong>{stats.byStatus?.[s] ?? 0}</strong> {s}
          </span>
        ))}
        <span className={stats.overdue > 0 ? 'stat-alert' : ''}>
          <strong>{stats.overdue}</strong> overdue
        </span>
      </div>

      {stats.followUps?.length > 0 && (
        <div className="followups">
          <span className="followups-label">Follow up today</span>
          <ul>
            {stats.followUps.map((item) => (
              <li key={item._id}>
                <Link to={`/applications/${item._id}`}>
                  {item.company} — {item.role}
                </Link>
                <span className={item.followUpOn < today ? 'stat-alert' : 'muted'}>
                  {item.followUpOn}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
