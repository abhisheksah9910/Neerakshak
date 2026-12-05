// Rescue request routes  ->  /api/requests
// REST idea: the URL names the THING, the HTTP METHOD names the ACTION.
//   GET    /api/requests       list all
//   GET    /api/requests/:id   read one
//   POST   /api/requests       create
//   PUT    /api/requests/:id   update
//   DELETE /api/requests/:id   delete
import { Router } from 'express';
import db from '../database.js';
import { HttpError, checkBody, getId } from '../helpers.js';
import { requestSchema } from '../../src/utils/validation.js';

const router = Router();

// "?" placeholders = parameterized queries. User input is never pasted into
// the SQL text, which protects us from SQL injection.
const findAll = db.prepare('SELECT * FROM requests ORDER BY id DESC');
const findOne = db.prepare('SELECT * FROM requests WHERE id = ?');
const insert = db.prepare(
  'INSERT INTO requests (name, location, people_affected, severity, status, contact_phone) VALUES (?, ?, ?, ?, ?, ?)'
);
const update = db.prepare(
  'UPDATE requests SET name = ?, location = ?, people_affected = ?, severity = ?, status = ?, contact_phone = ? WHERE id = ?'
);
const remove = db.prepare('DELETE FROM requests WHERE id = ?');

router.get('/', (req, res) => {
  res.json(findAll.all());
});

router.get('/:id', (req, res) => {
  const row = findOne.get(getId(req));
  if (!row) throw new HttpError(404, 'Rescue request not found');
  res.json(row);
});

router.post('/', (req, res) => {
  const d = checkBody(requestSchema, req.body);
  const info = insert.run(d.name, d.location, d.people_affected, d.severity, d.status, d.contact_phone);
  res.status(201).json(findOne.get(info.lastInsertRowid));
});

router.put('/:id', (req, res) => {
  const id = getId(req);
  const d = checkBody(requestSchema, req.body);
  const info = update.run(d.name, d.location, d.people_affected, d.severity, d.status, d.contact_phone, id);
  if (info.changes === 0) throw new HttpError(404, 'Rescue request not found');
  res.json(findOne.get(id));
});

router.delete('/:id', (req, res) => {
  const id = getId(req);
  const info = remove.run(id);
  if (info.changes === 0) throw new HttpError(404, 'Rescue request not found');
  res.json({ success: true, id });
});

export default router;
