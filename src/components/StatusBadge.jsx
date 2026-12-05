// StatusBadge.jsx - coloured label for severity and status values.
// A lookup object is simpler than many if/else lines.
const colorClass = {
  Critical: 'st-critical',
  High: 'st-high',
  Medium: 'st-moderate',
  Low: 'st-normal',
  Pending: 'st-moderate',
  'In Progress': 'st-dispatched',
  Rescued: 'st-normal',
  Planned: 'st-planned',
  Completed: 'st-normal',
};

export default function StatusBadge({ value }) {
  return <span className={`status-pill ${colorClass[value] || 'st-planned'}`}>{value}</span>;
}
