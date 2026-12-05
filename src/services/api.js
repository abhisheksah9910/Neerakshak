// ============================================================
// api.js - every call to the Express server lives here (Fetch API + REST)
// Components never write fetch() themselves; they use these functions.
// ============================================================

// VITE_API_URL comes from the .env file. Empty = same website (Vite proxy / Express).
const BASE_URL = import.meta.env.VITE_API_URL || '';

// One small function that wraps fetch():
//  - sends JSON
//  - turns an error reply (400, 404, 500...) into a real JavaScript Error
const request = async (path, { method = 'GET', body } = {}) => {
  const response = await fetch(`${BASE_URL}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => null); // reply may have no JSON

  if (!response.ok) {
    const error = new Error(data?.error || `Request failed (${response.status})`);
    error.status = response.status;
    error.details = data?.details; // field errors from Zod on the server
    throw error;
  }
  return data;
};

// HTTP methods: GET = read, POST = create, PUT = update, DELETE = remove
export const api = {
  health: () => request('/health'),

  getRequests: () => request('/requests'),
  getRequest: (id) => request(`/requests/${id}`),
  addRequest: (body) => request('/requests', { method: 'POST', body }),
  updateRequest: ({ id, ...body }) => request(`/requests/${id}`, { method: 'PUT', body }), // rest operator: id is split from the other fields
  deleteRequest: (id) => request(`/requests/${id}`, { method: 'DELETE' }),

  getResources: () => request('/resources'),
  addResource: (body) => request('/resources', { method: 'POST', body }),
  updateResource: ({ id, ...body }) => request(`/resources/${id}`, { method: 'PUT', body }),
  deleteResource: (id) => request(`/resources/${id}`, { method: 'DELETE' }),

  getAllocations: () => request('/allocations'),
  addAllocation: (body) => request('/allocations', { method: 'POST', body }),

  getOperations: () => request('/operations'),
  addOperation: (body) => request('/operations', { method: 'POST', body }),
  updateOperation: ({ id, status }) => request(`/operations/${id}`, { method: 'PUT', body: { status } }),
};
