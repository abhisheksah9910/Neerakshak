// ============================================================
// Navbar.jsx - top bar: logo, menu button, live clock, officer / login
// Uses: Zustand (menu button), Context API (officer), useEffect cleanup (clock)
// ============================================================
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { useUiStore } from '../store/uiStore.js';

// The clock is its OWN small component. Every second its state changes, so
// ONLY this component re-renders - not the whole Navbar or the pages.
function LiveClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer); // cleanup: stop the timer when the component leaves
  }, []); // [] = run once, after the first render

  return (
    <span className="live-clock" aria-hidden="true">
      <i className="fas fa-circle"></i>
      {now.toLocaleTimeString('en-IN')}
    </span>
  );
}

export default function Navbar() {
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const sidebarOpen = useUiStore((state) => state.sidebarOpen);
  const { officer, logout } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="nav-inner">
        <div className="nav-left">
          <button
            type="button"
            className="menu-toggle"
            onClick={toggleSidebar}
            aria-label="Toggle navigation menu"
            aria-expanded={sidebarOpen}
            aria-controls="sidebar"
          >
            <i className="fas fa-bars" aria-hidden="true"></i>
          </button>

          <Link to="/" className="brand-logo" aria-label="NEERAKSHAK home">
          <svg className="brand-seal-svg" aria-hidden="true" focusable="false" width="48" height="48" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                        {/* Ashoka Lion Crest on Top (Navy on White) */}
                        <g fill="#072247" stroke="#072247" strokeWidth="0.5">
                          <path d="M47 3 C47 1, 53 1, 53 3 L52 7 L48 7 Z"></path>
                          <circle cx="50" cy="5" r="2.8"></circle>
                          <rect x="46" y="7" width="8" height="2" rx="0.5" fill="#072247"></rect>
                        </g>
                        {/* Golden Laurel / Wheat Garland Outer Ring */}
                        <path d="M22 25 C14 36 12 55 18 69 C24 81 36 91 50 92 C64 91 76 81 82 69 C88 55 86 36 78 25" stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round"></path>
                        <circle cx="21" cy="40" r="2.5" fill="#fbbf24"></circle>
                        <circle cx="18" cy="55" r="2.5" fill="#fbbf24"></circle>
                        <circle cx="22" cy="70" r="2.5" fill="#fbbf24"></circle>
                        <circle cx="79" cy="40" r="2.5" fill="#fbbf24"></circle>
                        <circle cx="82" cy="55" r="2.5" fill="#fbbf24"></circle>
                        <circle cx="78" cy="70" r="2.5" fill="#fbbf24"></circle>
                        {/* Saffron Arc Top Half */}
                        <path d="M25 23 C33 13 41 10 50 10 C59 10 67 13 75 23" stroke="#f97316" strokeWidth="6" strokeLinecap="round"></path>
                        {/* India Green Arc Bottom Half */}
                        <path d="M30 84 C36 89 43 91 50 91 C57 91 64 89 70 84" stroke="#16a34a" strokeWidth="6" strokeLinecap="round"></path>
                        {/* Inner Scenic Blue Sky */}
                        <circle cx="50" cy="50" r="32" fill="#0369a1"></circle>
                        {/* Sun & Clouds in Sky */}
                        <circle cx="36" cy="34" r="5" fill="#fde047" opacity="0.95"></circle>
                        <ellipse cx="64" cy="37" rx="8" ry="4" fill="#ffffff" opacity="0.85"></ellipse>
                        <ellipse cx="58" cy="39" rx="5" ry="3" fill="#ffffff" opacity="0.7"></ellipse>
                        {/* Lush Green Hills */}
                        <path d="M22 56 L35 43 L46 53 L60 41 L78 56 Z" fill="#15803d"></path>
                        <path d="M35 43 L40 48 L46 53 L60 41 L66 46 Z" fill="#22c55e" opacity="0.45"></path>
                        {/* Flowing River Water Layers */}
                        <path d="M18 60 C28 56 38 62 50 58 C62 54 72 60 82 56 L82 78 C72 82 62 76 50 80 C38 84 28 78 18 82 Z" fill="#0284c7"></path>
                        <path d="M20 68 C30 65 40 71 50 67 C60 63 70 69 80 65" stroke="#7dd3fc" strokeWidth="2.2" strokeLinecap="round"></path>
                        {/* Red Rescue Boat with Rescuers */}
                        <path d="M35 66 L65 66 C63 73 59 75 50 75 C41 75 37 73 35 66 Z" fill="#dc2626"></path>
                        <path d="M39 66 L61 66 C59 70 56 71.5 50 71.5 C44 71.5 41 70 39 66 Z" fill="#ffffff"></path>
                        {/* Rescuers in Boat with Orange Safety Vests */}
                        <circle cx="44" cy="62" r="2.2" fill="#f97316"></circle>
                        <circle cx="50" cy="61.5" r="2.2" fill="#f97316"></circle>
                        <circle cx="56" cy="62.5" r="2.2" fill="#f97316"></circle>
                      </svg>
            <span className="brand-text-block">
              <span className="brand-title-text">NEERAKSHAK</span>
              <span className="brand-tagline-text">Flood Rescue Resource Optimization Platform</span>
            </span>
          </Link>
        </div>

        <div className="nav-right">
          <LiveClock />
          {officer ? (
            <>
              <span className="officer-chip">
                <span className="officer-avatar"><i className="fas fa-user-shield" aria-hidden="true"></i></span>
                <span className="officer-name">{officer}</span>
              </span>
              <button type="button" className="btn btn-light btn-small" onClick={handleLogout}>
                <i className="fas fa-right-from-bracket" aria-hidden="true"></i> Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-navy btn-small">
              <i className="fas fa-right-to-bracket" aria-hidden="true"></i> Officer Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
