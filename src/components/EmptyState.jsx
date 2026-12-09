export default function EmptyState({ title, children, action }) {
  return (
    <div className="empty-state">
      <strong>{title}</strong>
      {children}
      {action && <div className="empty-action">{action}</div>}
    </div>
  );
}
