export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <svg width="24" height="24" viewBox="0 0 40 40" fill="none">
            <circle
              cx="20"
              cy="20"
              r="19"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="4 2"
              opacity="0.4"
            />
            <circle
              cx="20"
              cy="20"
              r="12"
              stroke="currentColor"
              strokeWidth="1.5"
              opacity="0.6"
            />
            <circle cx="20" cy="20" r="5" fill="currentColor" />
          </svg>
          <span className="navbar-logo">QuakeTracker</span>
        </div>
        <div className="navbar-links">
          <a href="#hero" className="nav-link">
            Live
          </a>
          <a href="#events" className="nav-link">
            Events
          </a>
          <a href="#map" className="nav-link">
            Map
          </a>
        </div>
        <div className="navbar-badge">
          <span className="live-dot" />
          LIVE
        </div>
      </div>
    </nav>
  );
}
