// ============================================================
// server.js - the Express app
// Run with:  npm run server   (or  npm run dev  to start React too)
// ============================================================
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

// Load variables from a .env file if one exists (Node 20.12+). No extra library needed.
try { process.loadEnvFile(); } catch { /* no .env file - defaults are fine */ }

import './database.js'; // importing it creates the tables
import requestsRouter from './routes/requests.js';
import resourcesRouter from './routes/resources.js';
import allocationsRouter from './routes/allocations.js';
import operationsRouter from './routes/operations.js';

const app = express();
const PORT = process.env.PORT || 5000;
const here = path.dirname(fileURLToPath(import.meta.url));

// CLIENT_ORIGIN = the website allowed to call this API from another domain (CORS).
// Only needed when React is deployed separately (for example Vercel + Render).
app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json()); // lets us read JSON from req.body

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
app.use('/api/requests', requestsRouter);
app.use('/api/resources', resourcesRouter);
app.use('/api/allocations', allocationsRouter);
app.use('/api/operations', operationsRouter);

// Unknown /api URL -> JSON 404
app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found' }));

// In production (non-Vercel), Express also serves the React build (the dist folder).
const dist = path.join(here, '..', 'dist');
if (!process.env.VERCEL && fs.existsSync(dist)) {
  app.use(express.static(dist));
  // Any other URL gets index.html so React Router can handle it (SPA).
  app.get('/{*splat}', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

// Error handler: every thrown error ends up here and becomes a JSON reply.
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }
  const status = error.status || 500;
  if (status === 500) console.error(error);
  res.status(status).json({ error: status === 500 ? 'Server error' : error.message, details: error.details });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
}

export default app;
