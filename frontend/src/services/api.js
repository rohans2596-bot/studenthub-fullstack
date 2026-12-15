const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, field = null, errors = null, isNetworkError = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.field = field;
    this.errors = errors;
    this.isNetworkError = isNetworkError;
  }
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch (networkError) {
    throw new ApiError(
      'Unable to connect to the StudentHub API server. Please ensure the backend server is running.',
      { status: 0, isNetworkError: true }
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || (payload && payload.success === false)) {
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}`,
      {
        status: response.status,
        field: payload?.field || null,
        errors: payload?.errors || null,
      }
    );
  }

  return payload;
}

export async function checkHealth() {
  return request('/health');
}

export async function getStudents(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      query.set(key, String(value).trim());
    }
  });
  const qs = query.toString();
  return request(`/students${qs ? `?${qs}` : ''}`);
}

export async function getStudentById(id) {
  return request(`/students/${id}`);
}

export async function createStudent(data) {
  return request('/students', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateStudent(id, data) {
  return request(`/students/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteStudent(id) {
  return request(`/students/${id}`, {
    method: 'DELETE',
  });
}
