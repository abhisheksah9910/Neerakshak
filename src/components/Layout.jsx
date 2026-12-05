// ============================================================
// Layout.jsx - LAYOUT ROUTE. Every page is shown inside it.
// <Outlet /> is the hole where React Router puts the current page.
// Suspense shows a loader while a lazy-loaded page file is downloading.
// ============================================================
import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Sidebar from './Sidebar.jsx';
import Footer from './Footer.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useUiStore } from '../store/uiStore.js';

export default function Layout() {
  const sidebarOpen = useUiStore((state) => state.sidebarOpen);
  const { toast } = useApp();

  return (
    <>
      <a href="#main" className="skip-link">Skip to main content</a>
      <Navbar />
      <div className={`workspace-shell${sidebarOpen ? '' : ' sidebar-closed'}`}>
        <Sidebar />
        <main id="main" className="main-wrap">
          <Suspense
            fallback={
              <div className="data-state" role="status">
                <div className="spinner"></div>Loading page…
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>
      <Footer />

      {/* aria-live: screen readers announce the toast text when it appears */}
      <div aria-live="polite">
        {toast && <div className={`toast ${toast.type === 'error' ? 'error' : ''}`}>{toast.message}</div>}
      </div>
    </>
  );
}
