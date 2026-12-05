// ============================================================
// RequestDetail.jsx - DYNAMIC ROUTE: /requests/:id
// useParams() reads the ":id" part of the URL.
// ============================================================
import { Link, useParams } from 'react-router-dom';
import Card from '../components/Card.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import DataState from '../components/DataState.jsx';
import { useRequest } from '../hooks/useRequests.js';
import { useAllocations } from '../hooks/useAllocations.js';
import { useOperations } from '../hooks/useOperations.js';
import usePageTitle from '../hooks/usePageTitle.js';
import { formatDate } from '../utils/helpers.js';

export default function RequestDetail() {
  const { id } = useParams(); // always a string, e.g. "3"
  const { data: request, isLoading, error } = useRequest(id);
  const { data: allocations = [] } = useAllocations();
  const { data: operations = [] } = useOperations();
  usePageTitle(request ? `Request #${request.id}` : 'Request');

  const requestId = Number(id);
  const myAllocations = allocations.filter((a) => a.request_id === requestId);
  const myOperations = operations.filter((o) => o.request_id === requestId);

  return (
    <div className="page-stack">
      <Link to="/requests" className="link-more">← Back to all requests</Link>

      <DataState isLoading={isLoading} error={error}>
        {request && (
          <>
            <Card title={`Rescue Request #${request.id}`} icon="fa-life-ring">
              <dl className="detail-grid" style={{ margin: 0 }}>
                <div><dt>Requester</dt><dd>{request.name}</dd></div>
                <div><dt>Location</dt><dd>{request.location}</dd></div>
                <div><dt>People affected</dt><dd>{request.people_affected}</dd></div>
                <div><dt>Severity</dt><dd><StatusBadge value={request.severity} /></dd></div>
                <div><dt>Status</dt><dd><StatusBadge value={request.status} /></dd></div>
                <div><dt>Phone</dt><dd>{request.contact_phone || '—'}</dd></div>
                <div><dt>Reported</dt><dd>{formatDate(request.created_at)}</dd></div>
              </dl>
            </Card>

            <div className="grid-2">
              <Card title="Resources allocated" icon="fa-boxes-stacked">
                {myAllocations.length === 0 ? (
                  <p className="form-hint">Nothing allocated yet. Use the Allocation page.</p>
                ) : (
                  myAllocations.map((a) => (
                    <div className="stock-row" key={a.id}>
                      <span>{a.resource_name}</span>
                      <strong>{a.quantity} {a.unit}</strong>
                    </div>
                  ))
                )}
              </Card>
              <Card title="Rescue operations" icon="fa-ship">
                {myOperations.length === 0 ? (
                  <p className="form-hint">No rescue team has been assigned yet.</p>
                ) : (
                  myOperations.map((o) => (
                    <div className="stock-row" key={o.id}>
                      <span>{o.team_name}</span>
                      <StatusBadge value={o.status} />
                    </div>
                  ))
                )}
              </Card>
            </div>
          </>
        )}
      </DataState>
    </div>
  );
}
