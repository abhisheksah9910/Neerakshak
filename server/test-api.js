// ============================================================
// test-api.js - checks every API endpoint against a RUNNING server.
//   1) start the server:   npm run server
//   2) in another terminal: npm run test:api
// It creates its own test rows and removes them at the end.
// ============================================================
const BASE = process.env.API_URL || 'http://localhost:5000/api';
let passed = 0;
let failed = 0;

const call = async (method, path, body) => {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => null) };
};

const check = (name, condition) => {
  if (condition) { passed++; console.log('  PASS', name); }
  else { failed++; console.log('  FAIL', name); }
};

console.log('Requests');
let r = await call('POST', '/requests', { name: 'Test User', location: 'Test Village', people_affected: 10, severity: 'High' });
check('POST /requests -> 201', r.status === 201 && r.data.status === 'Pending');
const requestId = r.data.id;
r = await call('GET', `/requests/${requestId}`);
check('GET /requests/:id', r.status === 200 && r.data.name === 'Test User');
r = await call('PUT', `/requests/${requestId}`, { name: 'Test User', location: 'Test Village 2', people_affected: 12, severity: 'High', status: 'Pending' });
check('PUT /requests/:id', r.status === 200 && r.data.location === 'Test Village 2' && r.data.people_affected === 12);
r = await call('GET', '/requests');
check('GET /requests (list)', r.status === 200 && r.data.some((x) => x.id === requestId));
r = await call('GET', '/requests/999999');
check('GET unknown id -> 404', r.status === 404);
r = await call('POST', '/requests', { name: 'A', location: '', people_affected: 0, severity: 'Nope' });
check('POST bad data -> 400 with field errors', r.status === 400 && r.data.details.name && r.data.details.severity && r.data.details.people_affected);
r = await call('POST', '/requests', { name: 'Crit', location: 'X Y', people_affected: 5, severity: 'Critical' });
check('Critical without phone -> 400', r.status === 400 && Boolean(r.data.details.contact_phone));

console.log('Resources');
r = await call('POST', '/resources', { name: 'Test boats', category: 'Boat', quantity: 10, unit: 'boats' });
check('POST /resources -> 201', r.status === 201);
const boatId = r.data.id;
r = await call('POST', '/resources', { name: 'Test food', category: 'Food', quantity: 5, unit: 'packets' });
const foodId = r.data.id;
r = await call('PUT', `/resources/${boatId}`, { name: 'Test boats', category: 'Boat', quantity: 12, unit: 'boats' });
check('PUT /resources/:id updates quantity', r.status === 200 && r.data.quantity === 12);
r = await call('POST', '/resources', { name: 'Bad', category: 'Food', quantity: -3, unit: 'x' });
check('Negative quantity -> 400', r.status === 400);
r = await call('GET', '/resources');
check('GET /resources', r.status === 200 && r.data.some((x) => x.id === boatId));

console.log('Allocations');
r = await call('POST', '/allocations', { request_id: requestId, items: [{ resource_id: boatId, quantity: 4 }] });
check('POST /allocations -> 201', r.status === 201);
r = await call('GET', '/resources');
check('Stock decreased 12 -> 8', r.data.find((x) => x.id === boatId).quantity === 8);
r = await call('POST', '/allocations', { request_id: requestId, items: [{ resource_id: boatId, quantity: 100 }] });
check('Over-allocation -> 400', r.status === 400);
// Transaction test: first line is fine, second line is too big -> the first line must be rolled back
r = await call('POST', '/allocations', { request_id: requestId, items: [{ resource_id: boatId, quantity: 1 }, { resource_id: foodId, quantity: 50 }] });
check('Failing line -> 400', r.status === 400);
r = await call('GET', '/resources');
check('Transaction rolled back (boats still 8)', r.data.find((x) => x.id === boatId).quantity === 8);
r = await call('GET', '/allocations');
check('GET /allocations history', r.status === 200 && r.data.some((x) => x.request_id === requestId && x.quantity === 4));
r = await call('DELETE', `/resources/${boatId}`);
check('Delete resource with history -> 409', r.status === 409);

console.log('Operations');
r = await call('POST', '/operations', { request_id: requestId, team_name: 'Test Team' });
check('POST /operations -> 201 (location copied from request)', r.status === 201 && r.data.location === 'Test Village 2' && r.data.status === 'Planned');
const operationId = r.data.id;
r = await call('PUT', `/operations/${operationId}`, { status: 'In Progress' });
check('PUT /operations/:id', r.status === 200 && r.data.status === 'In Progress');
r = await call('GET', `/requests/${requestId}`);
check('Request status followed the operation', r.data.status === 'In Progress');
r = await call('PUT', `/operations/${operationId}`, { status: 'Completed' });
r = await call('GET', `/requests/${requestId}`);
check('Completed operation -> request Rescued', r.data.status === 'Rescued');
r = await call('PUT', `/operations/${operationId}`, { status: 'Flying' });
check('Bad status -> 400', r.status === 400);
r = await call('GET', '/operations');
check('GET /operations', r.status === 200 && r.data.some((x) => x.id === operationId));

console.log('Clean up');
r = await call('DELETE', `/requests/${requestId}`);
check('DELETE /requests/:id', r.status === 200);
r = await call('DELETE', `/resources/${boatId}`);
check('Delete resource after its request is gone', r.status === 200);
r = await call('DELETE', `/resources/${foodId}`);
check('DELETE /resources/:id', r.status === 200);
r = await call('GET', '/operations');
check('Operations deleted together with request (cascade)', !r.data.some((x) => x.id === operationId));

console.log(`\n${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
