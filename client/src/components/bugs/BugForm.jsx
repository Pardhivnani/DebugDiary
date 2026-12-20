import { useState } from "react";
import { Link } from "react-router-dom";

const categories = [
  "Frontend",
  "Backend",
  "Database",
  "DevOps",
  "Security",
  "Other",
];
const priorities = ["Low", "Medium", "High", "Critical"];
const statuses = ["Open", "In Progress", "Resolved", "Closed"];

const blankBug = {
  title: "",
  description: "",
  category: "Frontend",
  priority: "Medium",
  status: "Open",
  resolution: "",
  solutionNotes: "",
};

export default function BugForm({
  initialValues = blankBug,
  submitLabel,
  onSubmit,
  isSaving,
  error,
}) {
  const [values, setValues] = useState({ ...blankBug, ...initialValues });

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(values);
  }

  return (
    <form className="bug-form" onSubmit={handleSubmit}>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <label className="form-field form-field-wide">
        <span>Title</span>
        <input
          autoFocus
          maxLength={120}
          minLength={3}
          name="title"
          onChange={handleChange}
          placeholder="Briefly describe the issue"
          required
          value={values.title}
        />
      </label>

      <label className="form-field form-field-wide">
        <span>Description</span>
        <textarea
          maxLength={5000}
          minLength={10}
          name="description"
          onChange={handleChange}
          placeholder="What happened? Include steps to reproduce and expected behavior."
          required
          rows={6}
          value={values.description}
        />
      </label>

      <div className="form-grid">
        <label className="form-field">
          <span>Category</span>
          <select name="category" onChange={handleChange} value={values.category}>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label className="form-field">
          <span>Priority</span>
          <select name="priority" onChange={handleChange} value={values.priority}>
            {priorities.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </label>
        <label className="form-field">
          <span>Status</span>
          <select name="status" onChange={handleChange} value={values.status}>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="form-field form-field-wide">
        <span>Resolution</span>
        <textarea
          maxLength={5000}
          name="resolution"
          onChange={handleChange}
          placeholder="How was the issue fixed?"
          rows={4}
          value={values.resolution || ""}
        />
      </label>

      <label className="form-field form-field-wide">
        <span>Solution notes</span>
        <textarea
          maxLength={5000}
          name="solutionNotes"
          onChange={handleChange}
          placeholder="Add useful context for the next time this occurs."
          rows={4}
          value={values.solutionNotes || ""}
        />
      </label>

      <div className="form-actions">
        <Link className="button button-secondary" to="/bugs">
          Cancel
        </Link>
        <button className="button button-primary" disabled={isSaving} type="submit">
          {isSaving ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
