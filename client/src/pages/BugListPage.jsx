import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../components/common/EmptyState";
import ErrorState from "../components/common/ErrorState";
import LoadingState from "../components/common/LoadingState";
import { getBugs } from "../services/api";

const PAGE_SIZE = 10;
const categories = ["Frontend", "Backend", "Database", "DevOps", "Security", "Other"];
const priorities = ["Low", "Medium", "High", "Critical"];
const statuses = ["Open", "In Progress", "Resolved", "Closed"];

export default function BugListPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
      sort: "createdAt",
      order: "desc",
    });
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (category) params.set("category", category);
    if (priority) params.set("priority", priority);
    if (status) params.set("status", status);

    setIsLoading(true);
    setError("");
    getBugs(params, { signal: controller.signal })
      .then(setResult)
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [debouncedSearch, category, priority, status, page, attempt]);

  function updateFilter(setter) {
    return (event) => {
      setter(event.target.value);
      setPage(1);
    };
  }

  const hasFilters = Boolean(search || category || priority || status);

  function clearFilters() {
    setSearch("");
    setCategory("");
    setPriority("");
    setStatus("");
    setPage(1);
  }

  return (
    <div className="bug-list-page">
      <section className="page-heading">
        <div>
          <p className="eyebrow">ISSUE TRACKER</p>
          <h1>Bugs</h1>
          <p className="page-description">
            Find issues, track progress, and keep solutions easy to revisit.
          </p>
        </div>
        <Link className="button button-primary" to="/bugs/new">
          <span aria-hidden="true">+</span> New bug
        </Link>
      </section>

      <section className="bug-list-panel" aria-label="Bug list">
        <div className="filter-toolbar">
          <label className="search-field">
            <span className="sr-only">Search bugs</span>
            <span className="search-icon" aria-hidden="true" />
            <input
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search title or description"
              type="search"
              value={search}
            />
          </label>
          <label className="filter-field">
            <span className="sr-only">Filter by category</span>
            <select onChange={updateFilter(setCategory)} value={category}>
              <option value="">All categories</option>
              {categories.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label className="filter-field">
            <span className="sr-only">Filter by priority</span>
            <select onChange={updateFilter(setPriority)} value={priority}>
              <option value="">All priorities</option>
              {priorities.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label className="filter-field">
            <span className="sr-only">Filter by status</span>
            <select onChange={updateFilter(setStatus)} value={status}>
              <option value="">All statuses</option>
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          {hasFilters && (
            <button className="text-button" onClick={clearFilters} type="button">
              Clear
            </button>
          )}
        </div>

        {isLoading ? (
          <LoadingState label="Loading bugs" />
        ) : error ? (
          <ErrorState message={error} onRetry={() => setAttempt((value) => value + 1)} />
        ) : result.items.length === 0 ? (
          hasFilters ? (
            <div className="filtered-empty">
              <h2>No bugs match these filters</h2>
              <p>Try changing your search or clearing one of the filters.</p>
              <button className="button button-secondary" onClick={clearFilters} type="button">
                Clear filters
              </button>
            </div>
          ) : (
            <EmptyState />
          )
        ) : (
          <>
            <div className="bug-table-wrap">
              <table className="bug-table">
                <thead>
                  <tr>
                    <th scope="col">Bug</th>
                    <th scope="col">Category</th>
                    <th scope="col">Priority</th>
                    <th scope="col">Status</th>
                    <th scope="col">Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {result.items.map((bug) => (
                    <tr key={bug._id}>
                      <td>
                        <Link className="bug-title-link" to={`/bugs/${bug._id}`}>
                          {bug.title}
                        </Link>
                        <span className="bug-description-preview">
                          {bug.description}
                        </span>
                      </td>
                      <td>{bug.category}</td>
                      <td>
                        <span className={`priority-badge priority-${bug.priority.toLowerCase()}`}>
                          {bug.priority}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge status-${bug.status.toLowerCase().replaceAll(" ", "-")}`}>
                          {bug.status}
                        </span>
                      </td>
                      <td className="date-cell">
                        {new Date(bug.updatedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pagination">
              <span>
                {result.totalItems} {result.totalItems === 1 ? "bug" : "bugs"} found
              </span>
              <div className="pagination-controls">
                <button
                  className="button button-secondary"
                  disabled={page <= 1}
                  onClick={() => setPage((value) => value - 1)}
                  type="button"
                >
                  Previous
                </button>
                <span>
                  Page {result.page} of {Math.max(result.totalPages, 1)}
                </span>
                <button
                  className="button button-secondary"
                  disabled={page >= result.totalPages}
                  onClick={() => setPage((value) => value + 1)}
                  type="button"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
