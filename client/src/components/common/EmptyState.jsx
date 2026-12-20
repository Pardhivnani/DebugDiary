export default function EmptyState() {
  return (
    <section className="empty-state">
      <span className="empty-state-icon" aria-hidden="true">
        +
      </span>
      <h2>Your bug workspace is ready</h2>
      <p>Bug totals will appear here as your team records and resolves issues.</p>
    </section>
  );
}
