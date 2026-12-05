// ============================================================
// Sidebar.jsx - navigation links (NavLink) + open/close state from Zustand
// NavLink = Link that knows if it is the current page and adds the "active" class.
// ============================================================
import { NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { useUiStore } from '../store/uiStore.js';

// Data-driven menu: one array, rendered with map() - no repeated JSX.
const links = [
  { to: '/', label: 'Dashboard', icon: 'fa-gauge-high' },
  { to: '/requests', label: 'Rescue Requests', icon: 'fa-life-ring' },
  { to: '/resources', label: 'Resources', icon: 'fa-boxes-stacked' },
  { to: '/allocation', label: 'Allocation', icon: 'fa-share-nodes', protectedPage: true },
  { to: '/operations', label: 'Operations', icon: 'fa-ship' },
  { to: '/about', label: 'About', icon: 'fa-circle-info' },
];

export default function Sidebar() {
  const sidebarOpen = useUiStore((state) => state.sidebarOpen);
  const closeSidebar = useUiStore((state) => state.closeSidebar);
  const { officer } = useApp();

  // conditional rendering: render nothing when the sidebar is closed
  if (!sidebarOpen) return null;

  // On a phone, close the drawer after choosing a page
  const handleClick = () => {
    if (window.innerWidth <= 900) closeSidebar();
  };

  return (
    <>
      <nav id="sidebar" className="sidebar" aria-label="Main navigation">
        <div className="sidebar-title">Command Menu</div>
        {links.map(({ to, label, icon, protectedPage }) => (
          // "key" helps React match list items between renders (reconciliation)
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={handleClick}
            className={({ isActive }) => `side-link${isActive ? ' active' : ''}`}
          >
            <i className={`fas ${icon}`} aria-hidden="true"></i>
            {label}
            {protectedPage && !officer && <i className="fas fa-lock side-lock" title="Login required" aria-label="Login required"></i>}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-backdrop" onClick={closeSidebar} aria-hidden="true"></div>
    </>
  );
}
