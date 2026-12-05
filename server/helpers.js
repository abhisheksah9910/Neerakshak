// Small helpers shared by all route files.

// An error that carries an HTTP status code (400, 404, ...)
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// Check req.body with a Zod schema. Throws a 400 error if it is wrong.
// Because the schema file is shared with React, client and server agree.
import { validate } from '../src/utils/validation.js';
export const checkBody = (schema, body) => {
  const { data, errors } = validate(schema, body);
  if (!data) throw new HttpError(400, 'Validation failed', errors);
  return data;
};

// Read :id from the URL and make sure it is a positive whole number
export const getId = (req) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'Invalid id');
  return id;
};
