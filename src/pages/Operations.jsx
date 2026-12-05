// ============================================================
// Operations.jsx - rescue operations linked to rescue requests
// Changing an operation status also updates the linked request (done by the server).
// ============================================================
import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero.jsx';
import Card from '../components/Card.jsx';
import FormField from '../components/FormField.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import DataState from '../components/DataState.jsx';
import { useOperations, useAddOperation, useUpdateOperation } from '../hooks/useOperations.js';
import { useRequests } from '../hooks/useRequests.js';
import usePageTitle from '../hooks/usePageTitle.js';
import { useApp } from '../context/AppContext.jsx';
import { OPERATION_STATUSES, operationSchema, validate } from '../utils/validation.js';

const emptyForm = { request_id: '', team_name: '', location: '', status: 'Planned' };

export default function Operations() {
  usePageTitle('Rescue Operations');
  const { showToast } = useApp();

  const operationsQuery = useOperations();
  const { data: requests = [] } = useRequests();
  const addOperation = useAddOperation();
  const updateOperation = useUpdateOperation();
  const { data: operations = [] } = operationsQuery;

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const openRequests = requests.filter((r) => r.status !== 'Rescued');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = validate(operationSchema, form);
    setErrors(result.errors);
    if (!result.data) return;

    addOperation.mutate(result.data, {
      onSuccess: () => {
        showToast('Rescue operation created');
        setForm(emptyForm);
      },
      onError: (err) => showToast(err.message, 'error'),
    });
  };

  const handleStatusChange = (operation, status) => {
    updateOperation.mutate(
      { id: operation.id, status },
      {
        onSuccess: () => showToast(`${operation.team_name}: ${status}`),
        onError: (err) => showToast(err.message, 'error'),
      }
    );
  };

  return (
    <div className="page-stack">
      <PageHero
        eyebrow="Rescue Operations"
        title="Teams on the Water"
        text="Assign a rescue team to a request and keep its status up to date: Planned, In Progress or Completed."
        image="/images/hero-operations.jpg"
        alt="Rescue workers in an orange boat travelling through a flooded village"
      />

      <div className="grid-form-wide">
        <Card title="Start New Operation" icon="fa-plus">
          <form onSubmit={handleSubmit} noValidate>
            <FormField label="Rescue request" name="request_id" as="select" value={form.request_id} onChange={handleChange} error={errors.request_id}>
              <option value="">Choose a request…</option>
              {openRequests.map((r) => (
                <option key={r.id} value={r.id}>#{r.id} – {r.name}, {r.location} ({r.severity})</option>
              ))}
            </FormField>
            <FormField label="Team name" name="team_name" value={form.team_name} onChange={handleChange} error={errors.team_name} placeholder="NDRF Team Alpha" autoComplete="off" />
            <FormField label="Operation location" name="location" value={form.location} onChange={handleChange} error={errors.location} hint="Leave empty to use the location of the request" />
            <FormField label="Status" name="status" as="select" value={form.status} onChange={handleChange} error={errors.status}>
              {OPERATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </FormField>
            <button type="submit" className="btn" style={{ width: '100%' }} disabled={addOperation.isPending}>
              {addOperation.isPending ? 'Saving…' : 'Create operation'}
            </button>
          </form>
        </Card>

        <Card title={`Rescue Operations (${operations.length})`} icon="fa-ship">
          <DataState isLoading={operationsQuery.isLoading} error={operationsQuery.error} isEmpty={operations.length === 0} emptyText="No rescue operations yet.">
            <div className="ops-grid">
              {operations.map((operation) => (
                <article className="op-card" key={operation.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
                    <h3>{operation.team_name}</h3>
                    <StatusBadge value={operation.status} />
                  </div>
                  <div className="op-meta">
                    <span><i className="fas fa-location-dot" aria-hidden="true"></i>{operation.location}</span>
                    <span>
                      <i className="fas fa-life-ring" aria-hidden="true"></i>
                      Request{' '}
                      <Link to={`/requests/${operation.request_id}`} style={{ fontWeight: 700, color: '#0369a1' }}>#{operation.request_id} {operation.requester}</Link>
                    </span>
                    <span><i className="fas fa-users" aria-hidden="true"></i>{operation.people_affected} people · <StatusBadge value={operation.severity} /></span>
                  </div>
                  <FormField
                    label="Update status"
                    name={`status-${operation.id}`}
                    as="select"
                    value={operation.status}
                    onChange={(e) => handleStatusChange(operation, e.target.value)}
                    disabled={updateOperation.isPending}
                  >
                    {OPERATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </FormField>
                </article>
              ))}
            </div>
          </DataState>
        </Card>
      </div>
    </div>
  );
}
