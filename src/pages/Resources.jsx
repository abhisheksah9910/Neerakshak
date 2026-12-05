// ============================================================
// Resources.jsx - stock list, add resource, update quantity, delete
// Global state here comes from REDUX TOOLKIT (category filter + low stock level).
// The resources themselves are server data (React Query).
// ============================================================
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import PageHero from '../components/PageHero.jsx';
import Card from '../components/Card.jsx';
import FormField from '../components/FormField.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import DataState from '../components/DataState.jsx';
import { useResources, useAddResource, useUpdateResource, useDeleteResource } from '../hooks/useResources.js';
import usePageTitle from '../hooks/usePageTitle.js';
import { useApp } from '../context/AppContext.jsx';
import { setCategoryFilter, setLowStockLimit } from '../store/resourceSlice.js';
import { RESOURCE_CATEGORIES, resourceSchema, validate } from '../utils/validation.js';

const UNIT_HINTS = { Boat: 'boats', Food: 'packets', Water: 'bottles', Medical: 'kits', Other: '' };
const emptyForm = { name: '', category: '', quantity: '', unit: '' };

// UNCONTROLLED component: the input keeps its own value inside the browser (defaultValue).
// We read it only when the form is submitted, using FormData. For one small
// field this is simpler than keeping the text in useState.
function QuantityForm({ resource, isSaving, onSave }) {
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('quantity');
    const result = resourceSchema.shape.quantity.safeParse(value); // validate just this field
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }
    setError('');
    onSave(resource, result.data);
  };

  return (
    <form className="qty-form" onSubmit={handleSubmit} noValidate>
      <label className="sr-only" htmlFor={`qty-${resource.id}`}>New quantity for {resource.name}</label>
      <input
        id={`qty-${resource.id}`}
        name="quantity"
        type="number"
        min="0"
        className="form-input"
        defaultValue={resource.quantity}
        key={resource.quantity} // defaultValue is read only once, so a new key resets the box when the stock changes
        aria-invalid={error ? 'true' : 'false'}
      />
      <button type="submit" className="btn btn-light btn-small" disabled={isSaving}>Update</button>
      {error && <span className="form-error" role="alert">{error}</span>}
    </form>
  );
}

export default function Resources() {
  usePageTitle('Resource Management');
  const { showToast } = useApp();

  // Redux: read with useSelector, change with dispatch(action)
  const dispatch = useDispatch();
  const categoryFilter = useSelector((state) => state.resources.categoryFilter);
  const lowStockLimit = useSelector((state) => state.resources.lowStockLimit);

  const { data: resources = [], isLoading, error } = useResources();
  const addResource = useAddResource();
  const updateResource = useUpdateResource();
  const deleteResource = useDeleteResource();

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [limitText, setLimitText] = useState(String(lowStockLimit));

  const visibleResources = resources.filter((r) => categoryFilter === 'All' || r.category === categoryFilter);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => {
      const next = { ...previous, [name]: value };
      // when the category changes, suggest a unit (the user can still edit it)
      if (name === 'category' && UNIT_HINTS[value]) next.unit = UNIT_HINTS[value];
      return next;
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = validate(resourceSchema, form);
    setErrors(result.errors);
    if (!result.data) return;

    addResource.mutate(result.data, {
      onSuccess: () => {
        showToast(`${result.data.name} added`);
        setForm(emptyForm);
      },
      onError: (err) => showToast(err.message, 'error'),
    });
  };

  const handleQuantitySave = (resource, quantity) => {
    updateResource.mutate(
      { ...resource, quantity }, // copy the resource and replace only the quantity
      {
        onSuccess: () => showToast(`${resource.name}: quantity updated to ${quantity}`),
        onError: (err) => showToast(err.message, 'error'),
      }
    );
  };

  const handleDelete = (resource) => {
    if (!window.confirm(`Delete "${resource.name}" from the stock list?`)) return;
    deleteResource.mutate(resource.id, {
      onSuccess: () => showToast(`${resource.name} deleted`),
      onError: (err) => showToast(err.message, 'error'), // for example: resource already used in allocations
    });
  };

  return (
    <div className="page-stack">
      <PageHero
        eyebrow="Resource Management"
        title="Relief Stock"
        text="Keep an accurate count of boats, food, water and medical kits so nothing runs out unnoticed."
        image="/images/hero-resources.jpg"
        alt="Relief warehouse with food packets, a truck and a rescue boat in flood water"
      />

      <div className="grid-form-wide">
        <Card title="Add Resource" icon="fa-plus">
          <form onSubmit={handleSubmit} noValidate>
            <FormField label="Resource name" name="name" value={form.name} onChange={handleChange} error={errors.name} autoComplete="off" />
            <FormField label="Category" name="category" as="select" value={form.category} onChange={handleChange} error={errors.category}>
              <option value="">Select category…</option>
              {RESOURCE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </FormField>
            <div className="form-grid">
              <FormField label="Quantity" name="quantity" type="number" min="0" value={form.quantity} onChange={handleChange} error={errors.quantity} />
              <FormField label="Unit" name="unit" value={form.unit} onChange={handleChange} error={errors.unit} placeholder="boats, packets…" />
            </div>
            <button type="submit" className="btn" style={{ width: '100%' }} disabled={addResource.isPending}>
              {addResource.isPending ? 'Saving…' : 'Add resource'}
            </button>
          </form>
        </Card>

        <Card title={`Available Resources (${visibleResources.length})`} icon="fa-boxes-stacked">
          <div className="filter-bar" style={{ marginBottom: 12, justifyContent: 'space-between' }}>
            <div className="chip-row" role="group" aria-label="Filter by category">
              {['All', ...RESOURCE_CATEGORIES].map((category) => (
                <button
                  key={category}
                  type="button"
                  className="chip-btn"
                  aria-pressed={categoryFilter === category}
                  onClick={() => dispatch(setCategoryFilter(category))}
                >
                  {category}
                </button>
              ))}
            </div>
            <FormField
              label="Low stock warning level"
              name="lowStockLimit"
              type="number"
              min="0"
              value={limitText}
              onChange={(e) => {
                const value = e.target.value;
                setLimitText(value);
                if (value !== '' && !Number.isNaN(Number(value))) {
                  dispatch(setLowStockLimit(Math.max(0, Math.floor(Number(value)))));
                }
              }}
              onBlur={() => setLimitText(String(lowStockLimit))}
              style={{ width: 120 }}
            />
          </div>

          <DataState isLoading={isLoading} error={error} isEmpty={visibleResources.length === 0} emptyText="No resources in this category.">
            <div className="table-scroll">
              <table className="portal-table">
                <caption className="sr-only">Available resources and remaining quantities</caption>
                <thead>
                  <tr><th>Resource</th><th>Category</th><th className="num">Remaining</th><th>Set quantity</th><th>Delete</th></tr>
                </thead>
                <tbody>
                  {visibleResources.map((resource) => (
                    <tr key={resource.id}>
                      <td><strong>{resource.name}</strong></td>
                      <td>{resource.category}</td>
                      <td className="num">
                        <strong>{resource.quantity}</strong> {resource.unit}
                        {resource.quantity <= lowStockLimit && (
                          <span style={{ marginLeft: 6 }}><StatusBadge value={resource.quantity === 0 ? 'Critical' : 'High'} /></span>
                        )}
                        {resource.quantity <= lowStockLimit && <span className="cell-sub">{resource.quantity === 0 ? 'out of stock' : 'low stock'}</span>}
                      </td>
                      <td><QuantityForm resource={resource} isSaving={updateResource.isPending} onSave={handleQuantitySave} /></td>
                      <td>
                        <button type="button" className="btn btn-danger btn-small" onClick={() => handleDelete(resource)} aria-label={`Delete ${resource.name}`}>
                          <i className="fas fa-trash" aria-hidden="true"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataState>
        </Card>
      </div>
    </div>
  );
}
