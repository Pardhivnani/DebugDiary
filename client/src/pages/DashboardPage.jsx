import { useEffect, useState } from "react";
import EmptyState from "../components/common/EmptyState";
import ErrorState from "../components/common/ErrorState";
import LoadingState from "../components/common/LoadingState";
import { getDashboardStats } from "../services/api";

const cards = [
  {
    key: "total",
    label: "Total bugs",
    description: "All recorded issues",
    tone: "violet",
  },
  {
    key: "open",
    label: "Open bugs",
    description: "Open or in progress",
    tone: "amber",
  },
  {
    key: "resolved",
    label: "Resolved",
    description: "Resolved or closed",
    tone: "green",
  },
];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError("");

    getDashboardStats({ signal: controller.signal })
      .then(setStats)
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [attempt]);

  return (
    <div className="dashboard-page">
      <section className="page-heading">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Your debugging workspace</h1>
          <p className="page-description">
            A clear view of the issues your team is tracking and resolving.
          </p>
        </div>
        <div className="heading-date">
          <span className="heading-date-dot" aria-hidden="true" />
          Live overview
        </div>
      </section>

      <section aria-labelledby="summary-heading">
        <div className="section-heading">
          <div>
            <h2 id="summary-heading">Bug summary</h2>
            <p>Keep an eye on the health of your bug backlog.</p>
          </div>
        </div>

        {isLoading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={() => setAttempt((value) => value + 1)} />
        ) : stats.total === 0 ? (
          <EmptyState />
        ) : (
          <div className="stats-grid">
            {cards.map((card) => (
              <article className={`stat-card stat-card-${card.tone}`} key={card.key}>
                <div className="stat-card-top">
                  <span className="stat-label">{card.label}</span>
                  <span className="stat-mark" aria-hidden="true" />
                </div>
                <p className="stat-value">{stats[card.key]}</p>
                <p className="stat-description">{card.description}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
