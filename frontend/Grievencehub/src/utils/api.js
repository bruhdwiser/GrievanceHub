const API_BASE = 'http://localhost:8080/api';

// Helper for fetch with basic headers matching the backend requirements
// Note: If exact JWT or basic auth is needed, headers might need token insertion
const defaultHeaders = {
  'Content-Type': 'application/json'
};

const handleResponse = async (res) => {
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'API Error');
  }
  // Try parsing JSON, if empty response return null
  const text = await res.text();
  return text ? JSON.parse(text) : null;
};

export const api = {
  login: (credentials) =>
    fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: defaultHeaders,
      body: JSON.stringify(credentials)
    }).then(handleResponse),

  register: (userData) =>
    fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: defaultHeaders,
      body: JSON.stringify(userData)
    }).then(handleResponse),

  getCategories: () =>
    fetch(`${API_BASE}/categories`, { headers: defaultHeaders })
      .then(handleResponse),

  getAllGrievances: () =>
    fetch(`${API_BASE}/grievances`, { headers: defaultHeaders })
      .then(handleResponse),

  getGrievanceById: (id) =>
    fetch(`${API_BASE}/grievances/${id}`, { headers: defaultHeaders })
      .then(handleResponse),

  getUserGrievances: (userId) =>
    fetch(`${API_BASE}/grievances/user/${userId}`, { headers: defaultHeaders })
      .then(handleResponse),

  createGrievance: (data) =>
    fetch(`${API_BASE}/grievances`, {
      method: 'POST',
      headers: defaultHeaders,
      body: JSON.stringify(data)
    }).then(handleResponse),

  updateStatus: (id, newStatus, updatedBy, remarks) =>
    fetch(`${API_BASE}/grievances/${id}/status`, {
      method: 'PUT',
      headers: defaultHeaders,
      body: JSON.stringify({ newStatus, updatedBy, remarks })
    }).then(handleResponse)
};
