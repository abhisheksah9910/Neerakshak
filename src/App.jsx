// ============================================================
// App.jsx - all the ROUTES of the application (React Router DOM)
// Each page is loaded with lazy(): its code is downloaded only when the user
// opens that page (code splitting). Suspense (inside Layout) shows a loader meanwhile.
// ============================================================
import { lazy } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { useApp } from './context/AppContext.jsx';

const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Requests = lazy(() => import('./pages/Requests.jsx'));
const RequestDetail = lazy(() => import('./pages/RequestDetail.jsx'));
const Resources = lazy(() => import('./pages/Resources.jsx'));
const Allocation = lazy(() => import('./pages/Allocation.jsx'));
const Operations = lazy(() => import('./pages/Operations.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));

// PROTECTED ROUTE: shows the page only for a logged-in officer.
// Otherwise it redirects to /login and remembers where the user wanted to go.
function ProtectedRoute({ children }) {
  const { officer } = useApp();
  const location = useLocation();
  if (!officer) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

function NotFound() {
  return (
    <div className="panel-card data-state">
      <i className="fas fa-map-location-dot" aria-hidden="true"></i>
      <h1 style={{ fontSize: 20, margin: '0 0 6px' }}>Page not found</h1>
      <Link to="/" className="link-more">Go to the dashboard</Link>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Layout route: Navbar + Sidebar + Footer wrap every child route */}
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="requests" element={<Requests />} />
        <Route path="requests/:id" element={<RequestDetail />} /> {/* dynamic route */}
        <Route path="resources" element={<Resources />} />
        <Route path="allocation" element={<ProtectedRoute><Allocation /></ProtectedRoute>} />
        <Route path="operations" element={<Operations />} />
        <Route path="about" element={<About />} />
        <Route path="login" element={<Login />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
