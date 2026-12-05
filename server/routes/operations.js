// Operation routes  ->  /api/operations
// Every operation belongs to one rescue request (operations.request_id).
import { Router } from 'express';
import db from '../database.js';
import { HttpError, checkBody, getId } from '../helpers.js';
import { operationSchema, operationStatusSchema } from '../../src/utils/validation.js';

const router = Router();

const findAll = db.prepare(`
  SELECT o.*, r.name AS requester, r.severity, r.people_affected
  FROM operations o
  JOIN requests r ON r.id = o.request_id
  ORDER BY o.id DESC
`);
const findOne = db.prepare('SELECT * FROM operations WHERE id = ?');
const findRequest = db.prepare('SELECT id, location FROM requests WHERE id = ?');
const findStatusesForRequest = db.prepare('SELECT status FROM operations WHERE request_id = ?');
const insert = db.prepare('INSERT INTO operations (request_id, team_name, location, status) VALUES (?, ?, ?, ?)');
const updateStatus = db.prepare('UPDATE operations SET status = ? WHERE id = ?');
const updateRequestStatus = db.prepare('UPDATE requests SET status = ? WHERE id = ?');

// Keep the request status in step with all of its operations
const syncRequestStatus = (requestId) => {
  const statuses = findStatusesForRequest.all(requestId).map((row) => row.status);
  if (statuses.length === 0) return;
  const nextStatus = statuses.includes('In Progress')
    ? 'In Progress'
    : statuses.every((s) => s === 'Completed')
      ? 'Rescued'
      : 'Pending';
  updateRequestStatus.run(nextStatus, requestId);
};

const create = db.transaction((d) => {
  const request = findRequest.get(d.request_id);
  if (!request) throw new HttpError(404, 'Rescue request not found');
  const location = d.location || request.location; // default to the request location
  const info = insert.run(d.request_id, d.team_name, location, d.status);
  syncRequestStatus(d.request_id);
  return findOne.get(info.lastInsertRowid);
});

const changeStatus = db.transaction((id, status) => {
  const operation = findOne.get(id);
  if (!operation) throw new HttpError(404, 'Operation not found');
  updateStatus.run(status, id);
  syncRequestStatus(operation.request_id);
  return findOne.get(id);
});

router.get('/', (req, res) => {
  res.json(findAll.all());
});

router.post('/', (req, res) => {
  const d = checkBody(operationSchema, req.body);
  res.status(201).json(create(d));
});

router.put('/:id', (req, res) => {
  const { status } = checkBody(operationStatusSchema, req.body);
  res.json(changeStatus(getId(req), status));
});

export default router;
