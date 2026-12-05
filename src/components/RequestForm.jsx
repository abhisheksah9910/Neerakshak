// ============================================================
// RequestForm.jsx - form for adding AND editing a rescue request
// Demonstrates: controlled components, form state, Zod validation,
// conditional form interface, deep copy, state comparison.
// ============================================================
import { useState } from 'react';
import FormField from './FormField.jsx';
import { REQUEST_STATUSES, SEVERITIES, requestSchema, validate } from '../utils/validation.js';
import { isSameObject } from '../utils/helpers.js';

const emptyForm = { name: '', location: '', people_affected: '', severity: '', status: 'Pending', contact_phone: '' };

// Inputs always work with text, so every value becomes a string.
// structuredClone makes a DEEP COPY: the form edits its own copy and can never
// change the object that React Query keeps in its cache.
const toFormValues = (request) => {
  if (!request) return emptyForm;
  const copy = structuredClone(request);
  return {
    name: copy.name,
    location: copy.location,
    people_affected: String(copy.people_affected),
    severity: copy.severity,
    status: copy.status,
    contact_phone: copy.contact_phone,
  };
};

export default function RequestForm({ request, isSaving, serverError, onSubmit, onCancel }) {
  const isEdit = Boolean(request);

  const [original] = useState(() => toFormValues(request)); // what the form started with
  const [form, setForm] = useState(() => structuredClone(original)); // what the user is typing
  const [errors, setErrors] = useState({});

  // ONE handler for every input: the input's "name" tells us which field changed.
  // We pass a function to setForm so we always build on the latest state (state batching).
  const handleChange = (event) => {
    const { name, value } = event.target; // destructuring
    setForm((previous) => ({ ...previous, [name]: value })); // new object, old one is not touched
  };

  const handleSubmit = (event) => {
    event.preventDefault(); // stop the browser from reloading the page
    const result = validate(requestSchema, form);
    setErrors(result.errors);
    if (result.data) onSubmit(result.data);
  };

  // Compare the two objects. In edit mode, "Save" stays disabled until something changed.
  const hasChanges = !isSameObject(form, original);

  return (
    // noValidate: we show our own Zod messages instead of the browser's pop-ups
    <form onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="callout callout-red" role="alert">
          <i className="fas fa-circle-exclamation" aria-hidden="true"></i>
          {serverError}
        </div>
      )}

      <div className="form-grid">
        <FormField label="Requester name" name="name" value={form.name} onChange={handleChange} error={errors.name} autoComplete="off" />
        <FormField label="Location" name="location" value={form.location} onChange={handleChange} error={errors.location} placeholder="Village, District" />
        <FormField label="People affected" name="people_affected" type="number" min="1" value={form.people_affected} onChange={handleChange} error={errors.people_affected} />
        <FormField label="Severity" name="severity" as="select" value={form.severity} onChange={handleChange} error={errors.severity}>
          <option value="">Select severity…</option>
          {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
        </FormField>
      </div>

      {/* Conditional form interface 1: the status field exists only when EDITING.
          A new request always starts as "Pending". */}
      {isEdit && (
        <FormField label="Status" name="status" as="select" value={form.status} onChange={handleChange} error={errors.status}>
          {REQUEST_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </FormField>
      )}

      {/* Conditional form interface 2: Critical requests must have a phone number */}
      {form.severity === 'Critical' && (
        <div className="callout callout-blue">
          <i className="fas fa-phone" aria-hidden="true"></i>
          Critical request: a contact phone number is required so rescue teams can call.
        </div>
      )}
      <FormField
        label={form.severity === 'Critical' ? 'Contact phone (required)' : 'Contact phone (optional)'}
        name="contact_phone"
        type="tel"
        value={form.contact_phone}
        onChange={handleChange}
        error={errors.contact_phone}
        hint="10 digits, for example 9876543210"
      />

      <div className="form-actions">
        <button type="button" className="btn btn-light" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn" disabled={isSaving || (isEdit && !hasChanges)}>
          {isSaving ? 'Saving…' : isEdit ? 'Save changes' : 'Add request'}
        </button>
      </div>
    </form>
  );
}
