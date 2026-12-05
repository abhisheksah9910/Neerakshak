// ============================================================
// Allocation.jsx - give resources to a rescue request
// Rules: you cannot allocate more than the stock. The check is done twice:
//   1) here in the browser (fast message for the user)
//   2) in the Express route inside a database transaction (the real protection)
// ============================================================
import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero.jsx';
import Card from '../components/Card.jsx';
import FormField from '../components/FormField.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import DataState from '../components/DataState.jsx';
import { useRequests } from '../hooks/useRequests.js';
import { useResources } from '../hooks/useResources.js';
import { useAllocations, useAddAllocation } from '../hooks/useAllocations.js';
import usePageTitle from '../hooks/usePageTitle.js';
import { useApp } from '../context/AppContext.jsx';
import { formatDate } from '../utils/helpers.js';
import { allocationSchema, validate } from '../utils/validation.js';

export default function Allocation() {
  usePageTitle('Resource Allocation');
  const { showToast } = useApp();

  const requestsQuery = useRequests();
  const resourcesQuery = useResources();
  const allocationsQuery = useAllocations();
  const addAllocation = useAddAllocation();

  const { data: requests = [] } = requestsQuery;
  const { data: resources = [] } = resourcesQuery;
  const { data: allocations = [] } = allocationsQuery;

  // LIFTING STATE UP: this page owns the form state and passes values down to inputs.
  const [requestId, setRequestId] = useState(''); // selected request (text from <select>)
  const [quantities, setQuantities] = useState({}); // { resourceId: 'text typed in the box' }
  const [errors, setErrors] = useState({});

  const openRequests = requests.filter((r) => r.status !== 'Rescued');
  const selectedRequest = requests.find((r) => String(r.id) === requestId); // derived, not stored

  const handleQuantityChange = (resourceId, value) => {
    // new object: copy the old quantities (spread) and change one key
    setQuantities((previous) => ({ ...previous, [resourceId]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    // { 3: '5', 4: '', 5: '0' }  ->  [{ resource_id: '3', quantity: '5' }]
    const items = Object.entries(quantities)
      .filter(([, quantity]) => quantity !== '' && Number(quantity) !== 0)
      .map(([resource_id, quantity]) => ({ resource_id, quantity }));

    const result = validate(allocationSchema, { request_id: requestId, items });
    const nextErrors = { ...result.errors };

    // Business rule: never ask for more than what is available
    let hasStockError = false;
    items.forEach((item) => {
      const resource = resources.find((r) => String(r.id) === item.resource_id);
      if (resource && Number(item.quantity) > resource.quantity) {
        nextErrors[`stock-${resource.id}`] = `Only ${resource.quantity} ${resource.unit} available`;
        hasStockError = true;
      }
    });

    setErrors(nextErrors);
    if (!result.data || hasStockError) return;

    addAllocation.mutate(result.data, {
      onSuccess: () => {
        showToast('Resources allocated. Stock updated.');
        setQuantities({});
      },
      onError: (err) => showToast(err.message, 'error'),
    });
  };

  return (
    <div className="page-stack">
      <PageHero
        eyebrow="Resource Allocation"
        title="Send Help Where It Is Needed"
        text="Choose a rescue request, choose the resources and the quantity. Available stock goes down automatically."
        image="/images/hero-allocation.jpg"
        alt="Relief material truck and families receiving supplies"
      />

      <Card title="Allocate Resources" icon="fa-share-nodes">
        <DataState isLoading={requestsQuery.isLoading || resourcesQuery.isLoading} error={requestsQuery.error || resourcesQuery.error}>
          <form onSubmit={handleSubmit} noValidate>
            <FormField label="1. Select rescue request" name="request_id" as="select" value={requestId} onChange={(e) => setRequestId(e.target.value)} error={errors.request_id}>
              <option value="">Choose a request…</option>
              {openRequests.map((r) => (
                <option key={r.id} value={r.id}>#{r.id} – {r.name}, {r.location} ({r.severity})</option>
              ))}
            </FormField>

            {selectedRequest && (
              <div className="callout callout-blue">
                <i className="fas fa-location-dot" aria-hidden="true"></i>
                <span>
                  {selectedRequest.location} · {selectedRequest.people_affected} people · <StatusBadge value={selectedRequest.severity} />
                </span>
              </div>
            )}

            <p style={{ margin: '4px 0 6px', fontWeight: 700, fontSize: 11.5 }}>2. Enter quantity for each resource</p>
            <div className="table-scroll">
              <table className="portal-table">
                <caption className="sr-only">Enter how much of each resource to allocate</caption>
                <thead>
                  <tr><th>Resource</th><th className="num">Available</th><th>Allocate</th><th className="num">Left after</th></tr>
                </thead>
                <tbody>
                  {resources.map((resource) => {
                    const typed = Number(quantities[resource.id]) || 0;
                    const left = resource.quantity - typed; // derived value
                    const stockError = errors[`stock-${resource.id}`];
                    return (
                      <tr key={resource.id}>
                        <td><strong>{resource.name}</strong><span className="cell-sub">{resource.category}</span></td>
                        <td className="num">{resource.quantity} {resource.unit}</td>
                        <td>
                          <label className="sr-only" htmlFor={`alloc-${resource.id}`}>Quantity of {resource.name} to allocate</label>
                          <input
                            id={`alloc-${resource.id}`}
                            type="number"
                            min="0"
                            className="form-input"
                            style={{ width: 100 }}
                            disabled={resource.quantity === 0}
                            value={quantities[resource.id] ?? ''}
                            onChange={(e) => handleQuantityChange(resource.id, e.target.value)}
                            aria-invalid={stockError ? 'true' : 'false'}
                            aria-describedby={stockError ? `alloc-error-${resource.id}` : undefined}
                          />
                          {stockError && <span id={`alloc-error-${resource.id}`} className="form-error" role="alert">{stockError}</span>}
                        </td>
                        <td className="num" style={{ color: left < 0 ? '#dc2626' : undefined, fontWeight: 700 }}>{left}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {errors.items && <p className="form-error" role="alert">{errors.items}</p>}

            <div className="form-actions">
              <button type="button" className="btn btn-light" onClick={() => { setQuantities({}); setErrors({}); }}>Clear</button>
              <button type="submit" className="btn" disabled={addAllocation.isPending}>
                {addAllocation.isPending ? 'Allocating…' : 'Allocate resources'}
              </button>
            </div>
          </form>
        </DataState>
      </Card>

      <Card title={`Allocation History (${allocations.length})`} icon="fa-clock-rotate-left">
        <DataState isLoading={allocationsQuery.isLoading} error={allocationsQuery.error} isEmpty={allocations.length === 0} emptyText="No allocations yet.">
          <div className="table-scroll">
            <table className="portal-table">
              <caption className="sr-only">History of allocated resources</caption>
              <thead>
                <tr><th>Date</th><th>Rescue request</th><th>Resource</th><th className="num">Quantity</th></tr>
              </thead>
              <tbody>
                {allocations.map((a) => (
                  <tr key={a.id}>
                    <td>{formatDate(a.created_at)}</td>
                    <td>
                      <Link to={`/requests/${a.request_id}`} style={{ fontWeight: 700, color: '#0369a1' }}>#{a.request_id} {a.requester}</Link>
                      <span className="cell-sub">{a.location}</span>
                    </td>
                    <td>{a.resource_name}</td>
                    <td className="num"><strong>{a.quantity}</strong> {a.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DataState>
      </Card>
    </div>
  );
}
