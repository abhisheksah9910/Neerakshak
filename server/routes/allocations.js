// Allocation routes  ->  /api/allocations
// Giving resources to a rescue request must do TWO things together:
//   1) reduce the stock in `resources`
//   2) save a row in `allocations` (history)
// If either one fails, NOTHING must change. That is a database TRANSACTION.
import { Router } from 'express';
import db from '../database.js';
import { HttpError, checkBody } from '../helpers.js';
import { allocationSchema } from '../../src/utils/validation.js';

const router = Router();

const history = db.prepare(`
  SELECT a.id, a.request_id, a.resource_id, a.quantity, a.created_at,
         r.name AS requester, r.location,
         s.name AS resource_name, s.unit
  FROM allocations a
  JOIN requests  r ON r.id = a.request_id
  JOIN resources s ON s.id = a.resource_id
  ORDER BY a.id DESC
`);
const findRequest = db.prepare('SELECT id FROM requests WHERE id = ?');
const findResource = db.prepare('SELECT id, name, quantity, unit FROM resources WHERE id = ?');
// "AND quantity >= ?" is a second safety net: the row is only changed if enough stock exists.
const reduceStock = db.prepare('UPDATE resources SET quantity = quantity - ? WHERE id = ? AND quantity >= ?');
const insertAllocation = db.prepare('INSERT INTO allocations (request_id, resource_id, quantity) VALUES (?, ?, ?)');

// db.transaction(fn) returns a new function. If fn throws, SQLite rolls back everything.
const allocate = db.transaction((requestId, items) => {
  if (!findRequest.get(requestId)) throw new HttpError(404, 'Rescue request not found');

  items.forEach((item) => {
    const resource = findResource.get(item.resource_id);
    if (!resource) throw new HttpError(404, `Resource ${item.resource_id} not found`);
    if (resource.quantity < item.quantity) {
      throw new HttpError(400, `Only ${resource.quantity} ${resource.unit} of ${resource.name} available`);
    }
    const result = reduceStock.run(item.quantity, item.resource_id, item.quantity);
    if (result.changes === 0) throw new HttpError(400, `Not enough stock of ${resource.name}`);
    insertAllocation.run(requestId, item.resource_id, item.quantity);
  });
});

router.get('/', (req, res) => {
  res.json(history.all());
});

router.post('/', (req, res) => {
  const d = checkBody(allocationSchema, req.body);
  allocate(d.request_id, d.items);
  res.status(201).json({ success: true, allocated: d.items.length });
});

export default router;
