export const STATUSES = ['saved', 'applied', 'interview', 'offer', 'rejected'];

const LABELS = {
  saved: 'Saved',
  applied: 'Applied',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
};

export function StatusDot({ status }) {
  return (
    <span className="status">
      <span className={`dot dot-${status}`} aria-hidden="true" />
      {LABELS[status] || status}
    </span>
  );
}
