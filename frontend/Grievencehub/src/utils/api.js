const API_BASE = 'http://localhost:8080/api';

const getHeaders = () => {
  const headers = {
    'Content-Type': 'application/json'
  };
  
  const storedUser = localStorage.getItem('mc_user');
  if (storedUser) {
    try {
      const user = JSON.parse(storedUser);
      if (user.token) {
        headers['Authorization'] = `Bearer ${user.token}`;
      }
    } catch (e) {
      console.error('Failed to parse token for API headers');
    }
  }
  
  return headers;
};

const handleResponse = async (res) => {
  if (!res.ok) {
    const err = await res.text();
    // Safely try to parse JSON error message from backend
    try {
      const jsonErr = JSON.parse(err);
      if (jsonErr.message) throw new Error(jsonErr.message);
      if (jsonErr.error) throw new Error(jsonErr.error);
    } catch (e) {}
    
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
      headers: getHeaders(),
      body: JSON.stringify(credentials)
    }).then(handleResponse),

  register: (userData) =>
    fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(userData)
    }).then(handleResponse),

  getCategories: () =>
    fetch(`${API_BASE}/categories`, { headers: getHeaders() })
      .then(handleResponse),

  getAllGrievances: () =>
    fetch(`${API_BASE}/grievances`, { headers: getHeaders() })
      .then(handleResponse),

  getGrievanceById: (id) =>
    fetch(`${API_BASE}/grievances/${id}`, { headers: getHeaders() })
      .then(handleResponse),

  getUserGrievances: (userId) =>
    fetch(`${API_BASE}/grievances/user/${userId}`, { headers: getHeaders() })
      .then(handleResponse),

  createGrievance: (data) =>
    fetch(`${API_BASE}/grievances`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse),

  updateStatus: (id, newStatus, updatedBy, remarks) =>
    fetch(`${API_BASE}/grievances/${id}/status`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ newStatus, updatedBy, remarks })
    }).then(handleResponse),

  updatePriority: (id, priority, updatedBy, remarks) =>
    fetch(`${API_BASE}/grievances/${id}/priority`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ priority, updatedBy, remarks })
    }).then(handleResponse),

  reassignFaculty: (id, facultyUserId, updatedBy, remarks) =>
    fetch(`${API_BASE}/grievances/${id}/assign`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ facultyUserId, updatedBy, remarks })
    }).then(handleResponse),

  deleteGrievance: (id) =>
    fetch(`${API_BASE}/grievances/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    }).then(handleResponse),

  getAllUsers: () =>
    fetch(`${API_BASE}/auth/users`, { headers: getHeaders() })
      .then(handleResponse),

  getFacultyContacts: () =>
    fetch(`${API_BASE}/auth/faculties`, { headers: getHeaders() })
      .then(handleResponse),

  updateFacultyDetails: (userId, data) =>
    fetch(`${API_BASE}/auth/${userId}/faculty-details`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse),

  approveFaculty: (userId, data) =>
    fetch(`${API_BASE}/auth/faculty/${userId}/approve`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse)
};
