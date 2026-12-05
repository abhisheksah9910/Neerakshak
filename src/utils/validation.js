// ============================================================
// validation.js  -  Zod schemas (schema-based validation)
// This SAME file is used by the React forms (client side) and by the
// Express routes (server side), so the rules are written only once.
// ============================================================
import { z } from 'zod';

// Allowed values (constants never change, so we use const)
export const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
export const REQUEST_STATUSES = ['Pending', 'In Progress', 'Rescued'];
export const RESOURCE_CATEGORIES = ['Boat', 'Food', 'Water', 'Medical', 'Other'];
export const OPERATION_STATUSES = ['Planned', 'In Progress', 'Completed'];

// z.coerce.number() turns "" into 0 in JavaScript, so treat blank strings as undefined
// before coercing into a whole number.
const wholeNumber = (label, min, max) => {
  let num = z.coerce
    .number({ error: `${label} must be a number` })
    .int(`${label} must be a whole number`)
    .min(min, `${label} must be at least ${min}`);
  if (max !== undefined) num = num.max(max, 'That number is too large');
  return z.preprocess((value) => (typeof value === 'string' && value.trim() === '' ? undefined : value), num);
};

// ---------- Rescue request ----------
export const requestSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must have at least 2 letters'),
    location: z.string().trim().min(2, 'Location must have at least 2 letters'),
    people_affected: wholeNumber('People affected', 1, 100000),
    severity: z.enum(SEVERITIES, { error: 'Please choose a severity' }),
    status: z.enum(REQUEST_STATUSES, { error: 'Please choose a status' }).default('Pending'),
    contact_phone: z.string().trim().default(''),
  })
  // superRefine = a rule that looks at more than one field.
  // Critical requests MUST have a 10 digit phone number so rescuers can call.
  .superRefine((data, ctx) => {
    const phoneOk = /^\d{10}$/.test(data.contact_phone);
    if (data.severity === 'Critical' && !phoneOk) {
      ctx.addIssue({ code: 'custom', path: ['contact_phone'], message: 'Critical requests need a 10 digit phone number' });
    } else if (data.contact_phone !== '' && !phoneOk) {
      ctx.addIssue({ code: 'custom', path: ['contact_phone'], message: 'Phone number must have exactly 10 digits' });
    }
  });

// ---------- Resource ----------
export const resourceSchema = z.object({
  name: z.string().trim().min(2, 'Resource name must have at least 2 letters'),
  category: z.enum(RESOURCE_CATEGORIES, { error: 'Please choose a category' }),
  quantity: wholeNumber('Quantity', 0, 1000000),
  unit: z.string().trim().min(1, 'Please enter a unit, for example boats or packets'),
});

// ---------- Allocation (one request + one or more resource lines) ----------
export const allocationSchema = z.object({
  request_id: z.coerce.number({ error: 'Please select a rescue request' }).int().min(1, 'Please select a rescue request'),
  items: z
    .array(
      z.object({
        resource_id: z.coerce.number().int().min(1),
        quantity: wholeNumber('Quantity', 1),
      })
    )
    .min(1, 'Enter a quantity for at least one resource'),
});

// ---------- Rescue operation ----------
export const operationSchema = z.object({
  request_id: z.coerce.number({ error: 'Please select a rescue request' }).int().min(1, 'Please select a rescue request'),
  team_name: z.string().trim().min(2, 'Team name must have at least 2 letters'),
  location: z.string().trim().default(''), // empty = use the request location
  status: z.enum(OPERATION_STATUSES, { error: 'Please choose a status' }).default('Planned'),
});
export const operationStatusSchema = z.object({
  status: z.enum(OPERATION_STATUSES, { error: 'Please choose a status' }),
});

// ---------- Helper used by every form ----------
// Returns { data, errors }.  errors looks like { name: 'Name must have...' }
export const validate = (schema, values) => {
  const result = schema.safeParse(values);
  if (result.success) return { data: result.data, errors: {} };

  const errors = {};
  result.error.issues.forEach((issue) => {
    const field = issue.path[0] ?? 'form'; // which field has the problem
    if (!errors[field]) errors[field] = issue.message; // keep the first message only
  });
  return { data: null, errors };
};

// ---------- Demo login ----------
export const loginSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name (at least 2 letters)'),
});
