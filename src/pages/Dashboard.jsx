// ============================================================
// Dashboard.jsx - overview numbers, recent requests, resource statistics
// All numbers are DERIVED from server data (React Query), so they update by
// themselves whenever requests, resources or operations change.
// ============================================================
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import PageHero from '../components/PageHero.jsx';
import Card from '../components/Card.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import DataState from '../components/DataState.jsx';
import { useRequests } from '../hooks/useRequests.js';
import { useResources } from '../hooks/useResources.js';
import { useOperations } from '../hooks/useOperations.js';
import usePageTitle from '../hooks/usePageTitle.js';
import { getDashboardStats, formatDate } from '../utils/helpers.js';
import { SEVERITIES } from '../utils/validation.js';

export default function Dashboard() {
  usePageTitle('Dashboard');

  // refetchInterval = BACKGROUND SYNCHRONIZATION: ask the server again every 15 seconds,
  // so data changed by another officer appears here without a page refresh.
  const requestsQuery = useRequests({ refetchInterval: 15000 });
  const resourcesQuery = useResources({ refetchInterval: 15000 });
  const operationsQuery = useOperations({ refetchInterval: 15000 });

  const lowStockLimit = useSelector((state) => state.resources.lowStockLimit); // Redux value

  const isLoading = requestsQuery.isLoading || resourcesQuery.isLoading || operationsQuery.isLoading;
  const error = requestsQuery.error || resourcesQuery.error || operationsQuery.error;

  // "= []" gives an empty list while data is still loading
  const { data: requests = [] } = requestsQuery;
  const { data: resources = [] } = resourcesQuery;
  const { data: operations = [] } = operationsQuery;

  // useMemo: recalculate only when one of the three lists changes
  const stats = useMemo(() => getDashboardStats(requests, resources, operations), [requests, resources, operations]);
  const recentRequests = requests.slice(0, 5); // server sends newest first
  const lowStock = resources.filter((r) => r.quantity <= lowStockLimit);

  return (
    <div className="page-stack">
      <PageHero
        eyebrow="Command Dashboard"
        title="Flood Rescue Overview"
        text="Live count of rescue requests, active operations and the relief stock that is ready to be sent."
        image="/images/hero-dashboard.jpg"
        alt="District authority team, rescue helicopter and relief truck in a flooded area"
      />

      <DataState isLoading={isLoading} error={error}>
        <section className="stats-overview-grid" aria-label="Key numbers">
          <StatCard icon="fa-life-ring" color="red" value={stats.totalRequests} label="Total Rescue Requests" />
          <StatCard icon="fa-ship" color="blue" value={stats.activeOperations} label="Active Operations" />
          <StatCard icon="fa-sailboat" color="teal" value={stats.boats} label="Available Boats" />
          <StatCard icon="fa-utensils" color="orange" value={stats.food} label="Food Packages" />
          <StatCard icon="fa-bottle-water" color="indigo" value={stats.water} label="Water Supplies" />
          <StatCard icon="fa-kit-medical" color="green" value={stats.medical} label="Medical Kits" />
        </section>

        <div className="grid-2">
          <Card title="Recent Rescue Requests" icon="fa-clock" action={<Link to="/requests" className="link-more">View all →</Link>}>
            {recentRequests.length === 0 ? (
              <div className="data-state">No rescue requests yet.</div>
            ) : (
              <div className="table-scroll">
                <table className="portal-table" style={{ minWidth: 420 }}>
                  <caption className="sr-only">Five most recent rescue requests</caption>
                  <thead>
                    <tr><th>Location</th><th className="num">People</th><th>Severity</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {recentRequests.map((r) => (
                      <tr key={r.id}>
                        <td>
                          <Link to={`/requests/${r.id}`} style={{ fontWeight: 700, color: '#0369a1' }}>{r.location}</Link>
                          <span className="cell-sub">{formatDate(r.created_at)}</span>
                        </td>
                        <td className="num">{r.people_affected}</td>
                        <td><StatusBadge value={r.severity} /></td>
                        <td><StatusBadge value={r.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card title="Resource Statistics" icon="fa-chart-simple" action={<Link to="/resources" className="link-more">Manage →</Link>}>
            <p style={{ margin: '0 0 10px', fontWeight: 700 }}>
              {stats.peopleAffected.toLocaleString('en-IN')} people affected across {stats.totalRequests} requests
            </p>

            <h3 style={{ margin: '0 0 8px', fontSize: 12.5 }}>Requests by severity</h3>
            {SEVERITIES.map((severity) => {
              const count = stats.bySeverity[severity] || 0;
              const percent = stats.totalRequests ? Math.round((count / stats.totalRequests) * 100) : 0;
              return (
                <div className="bar-row" key={severity}>
                  <span>{severity}</span>
                  <div className="progress-track" role="img" aria-label={`${severity}: ${count} requests`}>
                    <div className={`progress-fill${severity === 'Critical' ? ' red' : ''}`} style={{ width: `${percent}%` }}></div>
                  </div>
                  <span className="num">{count}</span>
                </div>
              );
            })}

            <h3 style={{ margin: '14px 0 4px', fontSize: 12.5 }}>
              Low stock (at or below {lowStockLimit}) – {lowStock.length} item{lowStock.length === 1 ? '' : 's'}
            </h3>
            {lowStock.length === 0 ? (
              <p className="form-hint">All resources are above the warning level.</p>
            ) : (
              lowStock.map((r) => (
                <div className="stock-row" key={r.id}>
                  <span>{r.name}</span>
                  <strong style={{ color: '#b91c1c' }}>{r.quantity} {r.unit}</strong>
                </div>
              ))
            )}
          </Card>
        </div>

        <Card title="From the Field" icon="fa-camera">
          <div className="photo-strip">
            <figure>
              <img src="/images/photo-flood.jpg" alt="Flooded village with water covering fields and roads" loading="lazy" />
              <figcaption>Flood-affected communities</figcaption>
            </figure>
            <figure>
              <img src="/images/photo-boat.jpg" alt="Rescue workers in an orange boat on flood water" loading="lazy" />
              <figcaption>Rescue boats and workers</figcaption>
            </figure>
            <figure>
              <img src="/images/photo-relief.jpg" alt="Relief material truck and families receiving supplies" loading="lazy" />
              <figcaption>Relief material distribution</figcaption>
            </figure>
          </div>
        </Card>
      </DataState>
    </div>
  );
}
