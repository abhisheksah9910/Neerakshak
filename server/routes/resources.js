// Resource routes  ->  /api/resources
import { Router } from 'express';
import db from '../database.js';
import { HttpError, checkBody, getId } from '../helpers.js';
import { resourceSchema } from '../../src/utils/validation.js';

const router = Router();

const findAll = db.prepare('SELECT * FROM resources ORDER BY category, name');
const findOne = db.prepare('SELECT * FROM resources WHERE id = ?');
const insert = db.prepare('INSERT INTO resources (name, category, quantity, unit) VALUES (?, ?, ?, ?)');
const update = db.prepare('UPDATE resources SET name = ?, category = ?, quantity = ?, unit = ? WHERE id = ?');
const remove = db.prepare('DELETE FROM resources WHERE id = ?');

router.get('/', (req, res) => {
  res.json(findAll.all());
});

router.post('/', (req, res) => {
  const d = checkBody(resourceSchema, req.body);
  const info = insert.run(d.name, d.category, d.quantity, d.unit);
  res.status(201).json(findOne.get(info.lastInsertRowid));
});

router.put('/:id', (req, res) => {
  const id = getId(req);
  const d = checkBody(resourceSchema, req.body);
  const info = update.run(d.name, d.category, d.quantity, d.unit, id);
  if (info.changes === 0) throw new HttpError(404, 'Resource not found');
  res.json(findOne.get(id));
});

router.delete('/:id', (req, res) => {
  const id = getId(req);
  try {
    const info = remove.run(id);
    if (info.changes === 0) throw new HttpError(404, 'Resource not found');
    res.json({ success: true, id });
  } catch (error) {
    // allocations.resource_id is "ON DELETE RESTRICT": a resource that was
    // already given to someone cannot be deleted (it would erase history).
    if (String(error.code).startsWith('SQLITE_CONSTRAINT')) {
      throw new HttpError(409, 'This resource is used in allocation history, so it cannot be deleted');
    }
    throw error;
  }
});

export default router;
