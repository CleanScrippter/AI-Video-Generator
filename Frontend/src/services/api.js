const API_BASE_URL = 'http://localhost:5000/api';

const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    ...options.headers,
  };

  if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Request failed');
  }

  return response.json();
};

export const api = {
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  
  getAvatars: () => request('/avatars', { method: 'GET' }),
  createAvatar: (data) => request('/avatars', { method: 'POST', body: JSON.stringify(data) }),
  
  getVideos: () => request('/videos', { method: 'GET' }),
  createVideo: (data) => request('/videos', { method: 'POST', body: JSON.stringify(data) }),
  getVideoStatus: (id) => request(`/videos/${id}/status`, { method: 'GET' })
};
