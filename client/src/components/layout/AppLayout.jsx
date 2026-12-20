import { Link, NavLink, Outlet } from "react-router-dom";

export default function AppLayout() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/" aria-label="DebugDiary home">
          <span className="brand-mark" aria-hidden="true">
            D
          </span>
          <span className="brand-name">DebugDiary</span>
        </Link>

        <nav className="primary-nav" aria-label="Main navigation">
          <NavLink className="nav-link" to="/" end>
            <span className="nav-indicator" aria-hidden="true" />
            Overview
          </NavLink>
          <NavLink className="nav-link" to="/bugs">
            <span className="nav-indicator" aria-hidden="true" />
            Bugs
          </NavLink>
        </nav>

        <div className="sidebar-note">
          <span className="sidebar-note-label">Developer workspace</span>
          <p>Track the tricky bugs. Keep the fixes close.</p>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <span className="topbar-context">Bug tracking &amp; knowledge base</span>
          <span className="workspace-badge">
            <span className="status-dot" aria-hidden="true" />
            Workspace
          </span>
        </header>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
