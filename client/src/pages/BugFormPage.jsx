import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import LoadingState from "../components/common/LoadingState";
import BugForm from "../components/bugs/BugForm";
import { createBug, getBug, updateBug } from "../services/api";

export default function BugFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const [bug, setBug] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isEditing) return undefined;
    const controller = new AbortController();

    getBug(id, { signal: controller.signal })
      .then(setBug)
      .catch((error) => {
        if (!controller.signal.aborted) setLoadError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [id, isEditing]);

  async function handleSubmit(values) {
    setIsSaving(true);
    setFormError("");
    try {
      const savedBug = isEditing
        ? await updateBug(id, values)
        : await createBug(values);
      navigate(`/bugs/${savedBug._id}`);
    } catch (error) {
      setFormError(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) return <LoadingState label="Loading bug" />;

  if (loadError) {
    return (
      <section className="state-card state-card-error" role="alert">
        <div>
          <h2>Couldn’t load this bug</h2>
          <p>{loadError}</p>
          <Link className="button button-secondary" to="/bugs">
            Back to bugs
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="bug-form-page">
      <section className="page-heading">
        <div>
          <p className="eyebrow">{isEditing ? "UPDATE ISSUE" : "NEW ISSUE"}</p>
          <h1>{isEditing ? "Edit bug" : "Record a bug"}</h1>
          <p className="page-description">
            Capture the details and keep resolution notes with the issue.
          </p>
        </div>
      </section>
      <BugForm
        error={formError}
        initialValues={bug || undefined}
        isSaving={isSaving}
        onSubmit={handleSubmit}
        submitLabel={isEditing ? "Save changes" : "Create bug"}
      />
    </div>
  );
}
