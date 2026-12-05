// ============================================================
// FormField.jsx - reusable, ACCESSIBLE form input
//  - <label htmlFor> is connected to the input by id
//  - aria-invalid + aria-describedby tell screen readers about the error
//  - role="alert" makes the error message be read out immediately
// "as" lets us render an <input> or a <select> with the same component.
// useId() gives every field its own unique id. (If two fields on one page used
// the same id, the label would point to the wrong input - a real bug we hit.)
// ============================================================
import { useId } from 'react';

export default function FormField({ label, name, error, hint, as: Tag = 'input', children, ...inputProps }) {
  const id = useId();
  const messageId = `${id}-message`;

  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <Tag
        id={id}
        name={name}
        className="form-input"
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error || hint ? messageId : undefined}
        {...inputProps}
      >
        {children}
      </Tag>
      {error ? (
        <p id={messageId} className="form-error" role="alert">{error}</p>
      ) : (
        hint && <p id={messageId} className="form-hint">{hint}</p>
      )}
    </div>
  );
}
