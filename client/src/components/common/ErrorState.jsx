export default function ErrorState({ message, onRetry }) {
  return (
    <section className="state-card state-card-error" role="alert">
      <span className="state-symbol" aria-hidden="true">
        !
      </span>
      <div>
        <h2>Couldn’t load your dashboard</h2>
        <p>{message}</p>
        <button className="button button-secondary" onClick={onRetry} type="button">
          Try again
        </button>
      </div>
    </section>
  );
}
