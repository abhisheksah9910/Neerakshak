// ============================================================
// Requests.jsx - list, filter, add, edit and delete rescue requests
// Filters live in the URL (?severity=High&status=Pending) using useSearchParams,
// so a filtered list can be bookmarked or shared as a link.
// ============================================================
import { memo, useCallback, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageHero from '../components/PageHero.jsx';
import Card from '../components/Card.jsx';
import FormField from '../components/FormField.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import DataState from '../components/DataState.jsx';
import Modal from '../components/Modal.jsx';
import RequestForm from '../components/RequestForm.jsx';
import { useRequests, useAddRequest, useUpdateRequest, useDeleteRequest } from '../hooks/useRequests.js';
import usePageTitle from '../hooks/usePageTitle.js';
import { useApp } from '../context/AppContext.jsx';
import { formatDate } from '../utils/helpers.js';
import { REQUEST_STATUSES, SEVERITIES } from '../utils/validation.js';

// React.memo: this row re-renders only if its props change (compared with ===).
// That is why the handlers below are wrapped in useCallback - without it every
// render would create NEW functions and memo would never help.
const RequestRow = memo(function RequestRow({ request, onEdit, onDelete }) {
  const { id, name, location, people_affected, severity, status, contact_phone, created_at } = request; // destructuring
  return (
    <tr>
      <td>
        <strong>{name}</strong>
        {/* conditional rendering: show the phone line only when a phone exists */}
        {contact_phone && <span className="cell-sub"><i className="fas fa-phone" aria-hidden="true"></i> {contact_phone}</span>}
        <span className="cell-sub">{formatDate(created_at)}</span>
      </td>
      <td>{location}</td>
      <td className="num">{people_affected}</td>
      <td><StatusBadge value={severity} /></td>
      <td><StatusBadge value={status} /></td>
      <td>
        <div className="cell-actions">
          <Link to={`/requests/${id}`} className="btn btn-light btn-small">View</Link>
          <button type="button" className="btn btn-light btn-small" onClick={() => onEdit(request)}>Edit</button>
          <button type="button" className="btn btn-danger btn-small" onClick={() => onDelete(request)}>Delete</button>
        </div>
      </td>
    </tr>
  );
});

export default function Requests() {
  usePageTitle('Rescue Requests');
  const { showToast } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const severityFilter = searchParams.get('severity') || ''; // '' means "all"
  const statusFilter = searchParams.get('status') || '';

  const { data: requests = [], isLoading, error } = useRequests();
  const addRequest = useAddRequest();
  const updateRequest = useUpdateRequest();
  const { mutate: deleteRequest } = useDeleteRequest(); // "mutate" keeps the same identity between renders

  // formMode: null (closed) | 'add' | a request object (edit mode)
  const [formMode, setFormMode] = useState(null);

  // Derived state: the filtered list is CALCULATED, not stored in useState.
  const visibleRequests = useMemo(
    () =>
      requests
        .filter((r) => !severityFilter || r.severity === severityFilter)
        .filter((r) => !statusFilter || r.status === statusFilter),
    [requests, severityFilter, statusFilter]
  );

  const handleFilter = (event) => {
    const { name, value } = event.target;
    // Build new URL params from the old ones (spread), then add or remove one key.
    const next = new URLSearchParams(searchParams);
    if (value) next.set(name, value);
    else next.delete(name);
    setSearchParams(next);
  };

  const closeForm = useCallback(() => {
    setFormMode(null);
    addRequest.reset(); // clear an old error message
    updateRequest.reset();
  }, [addRequest.reset, updateRequest.reset]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleEdit = useCallback((request) => setFormMode(request), []);

  const handleDelete = useCallback(
    (request) => {
      if (!window.confirm(`Delete the request from ${request.name} (${request.location})?`)) return;
      deleteRequest(request.id, {
        onSuccess: () => showToast('Rescue request deleted'),
        onError: (err) => showToast(err.message, 'error'),
      });
    },
    [deleteRequest, showToast]
  );

  const handleSubmit = (data) => {
    const isEdit = formMode !== 'add';
    const mutation = isEdit ? updateRequest : addRequest;
    const payload = isEdit ? { id: formMode.id, ...data } : data; // spread: copy all fields and add id
    mutation.mutate(payload, {
      onSuccess: () => {
        showToast(isEdit ? 'Rescue request updated' : 'Rescue request added');
        setFormMode(null);
      },
    });
  };

  const activeMutation = formMode === 'add' ? addRequest : updateRequest;

  return (
    <div className="page-stack">
      <PageHero
        eyebrow="Rescue Requests"
        title="Calls for Help"
        text="Record every flood rescue request, set its severity and follow its status until the people are safe."
        image="/images/hero-requests.jpg"
        alt="Flooded river valley seen from a rescue control point"
      />

      <Card
        title={`Rescue Requests (${visibleRequests.length})`}
        icon="fa-life-ring"
        action={
          <button type="button" className="btn btn-small" onClick={() => setFormMode('add')}>
            <i className="fas fa-plus" aria-hidden="true"></i> New request
          </button>
        }
      >
        <div className="filter-bar" style={{ marginBottom: 12 }}>
          <FormField label="Filter by severity" name="severity" as="select" value={severityFilter} onChange={handleFilter}>
            <option value="">All severities</option>
            {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
          </FormField>
          <FormField label="Filter by status" name="status" as="select" value={statusFilter} onChange={handleFilter}>
            <option value="">All statuses</option>
            {REQUEST_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </FormField>
          {(severityFilter || statusFilter) && (
            <button type="button" className="btn btn-light btn-small" onClick={() => setSearchParams({})}>Clear filters</button>
          )}
        </div>

        <DataState
          isLoading={isLoading}
          error={error}
          isEmpty={visibleRequests.length === 0}
          emptyText={requests.length === 0 ? 'No rescue requests yet. Click "New request" to add one.' : 'No requests match these filters.'}
        >
          <div className="table-scroll">
            <table className="portal-table">
              <caption className="sr-only">List of rescue requests</caption>
              <thead>
                <tr><th>Requester</th><th>Location</th><th className="num">People</th><th>Severity</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {visibleRequests.map((request) => (
                  <RequestRow key={request.id} request={request} onEdit={handleEdit} onDelete={handleDelete} />
                ))}
              </tbody>
            </table>
          </div>
        </DataState>
      </Card>

      {/* conditional rendering: the modal exists only while formMode is not null */}
      {formMode && (
        <Modal title={formMode === 'add' ? 'New Rescue Request' : 'Edit Rescue Request'} onClose={closeForm}>
          <RequestForm
            // "key" makes React create a fresh form (fresh state) when we switch between requests
            key={formMode === 'add' ? 'add' : formMode.id}
            request={formMode === 'add' ? null : formMode}
            isSaving={activeMutation.isPending}
            serverError={activeMutation.error?.message}
            onSubmit={handleSubmit}
            onCancel={closeForm}
          />
        </Modal>
      )}
    </div>
  );
}
