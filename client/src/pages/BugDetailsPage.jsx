import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import LoadingState from "../components/common/LoadingState";
import { deleteBug, getBug, updateBugStatus } from "../services/api";

const statuses = ["Open", "In Progress", "Resolved", "Closed"];

export default function BugDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bug, setBug] = useState(null);
  const [statusDraft, setStatusDraft] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getBug(id, { signal: controller.signal })
      .then((record) => {
        setBug(record);
        setStatusDraft(record.status);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  async function saveStatus() {
    setIsUpdating(true);
    setError("");
    try {
      const updated = await updateBugStatus(id, statusDraft);
      setBug(updated);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete “${bug.title}”? This cannot be undone.`)) return;
    setIsDeleting(true);
    setError("");
    try {
      await deleteBug(id);
      navigate("/bugs", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
      setIsDeleting(false);
    }
  }

  if (isLoading) return <LoadingState label="Loading bug" />;

  if (!bug) {
    return (
      <section className="state-card state-card-error" role="alert">
        <div>
          <h2>Couldn’t load this bug</h2>
          <p>{error}</p>
          <Link className="button button-secondary" to="/bugs">
            Back to bugs
          </Link>
        </div>
      </section>
    );
  }

  return (
    <article className="bug-details-page">
      <Link className="back-link" to="/bugs">
        <span aria-hidden="true">←</span> All bugs
      </Link>
      <header className="details-heading">
        <div>
          <div className="details-badges">
            <span className={`priority-badge priority-${bug.priority.toLowerCase()}`}>
              {bug.priority} priority
            </span>
            <span className={`status-badge status-${bug.status.toLowerCase().replaceAll(" ", "-")}`}>
              {bug.status}
            </span>
          </div>
          <h1>{bug.title}</h1>
          <p className="details-meta">
            {bug.category} · Created {new Date(bug.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className="details-actions">
          <Link className="button button-secondary" to={`/bugs/${id}/edit`}>
            Edit bug
          </Link>
          <button
            className="button button-danger"
            disabled={isDeleting}
            onClick={handleDelete}
            type="button"
          >
            {isDeleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </header>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <section className="details-card">
        <h2>Description</h2>
        <p className="details-copy">{bug.description}</p>
      </section>

      <section className="details-card status-editor">
        <div>
          <h2>Update status</h2>
          <p>Keep the current progress visible to your team.</p>
        </div>
        <div className="status-editor-controls">
          <label>
            <span className="sr-only">Bug status</span>
            <select
              onChange={(event) => setStatusDraft(event.target.value)}
              value={statusDraft}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <button
            className="button button-primary"
            disabled={isUpdating || statusDraft === bug.status}
            onClick={saveStatus}
            type="button"
          >
            {isUpdating ? "Updating…" : "Update status"}
          </button>
        </div>
      </section>

      <div className="details-notes-grid">
        <section className="details-card">
          <h2>Resolution</h2>
          <p className={bug.resolution ? "details-copy" : "details-muted"}>
            {bug.resolution || "No resolution has been recorded yet."}
          </p>
        </section>
        <section className="details-card">
          <h2>Solution notes</h2>
          <p className={bug.solutionNotes ? "details-copy" : "details-muted"}>
            {bug.solutionNotes || "No solution notes have been added yet."}
          </p>
        </section>
      </div>
    </article>
  );
}
