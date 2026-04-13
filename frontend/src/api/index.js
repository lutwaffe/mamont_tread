const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function getToken() {
  return localStorage.getItem('accessToken');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (res.status === 401) {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('auth:logout'));
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Ошибка сервера');
  return data;
}

// Multipart (для загрузки файлов)
async function upload(path, formData) {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Ошибка загрузки');
  return data;
}

// Auth
export const authAPI = {
  register: (body) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  verifyEmail: (token) => request('/api/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) }),
  resendCode: (email) => request('/api/auth/resend-code', { method: 'POST', body: JSON.stringify({ email }) }),
  login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  requestPasswordReset: (email) => request('/api/auth/request-password-reset', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (body) => request('/api/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),
};

// User
export const userAPI = {
  getProfile: () => request('/api/user/profile'),
  updateProfile: (body) => request('/api/user/profile', { method: 'PUT', body: JSON.stringify(body) }),
  changePassword: (body) => request('/api/user/change-password', { method: 'POST', body: JSON.stringify(body) }),
  uploadAvatar: (file) => {
    const fd = new FormData();
    fd.append('avatar', file);
    return upload('/api/user/avatar', fd);
  },
};

// Games
export const gamesAPI = {
  getAll: () => request('/api/games'),
};

// Items (Market)
export const itemsAPI = {
  getItems: (params = {}) => {
    const q = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ''))
    ).toString();
    return request(`/api/items${q ? '?' + q : ''}`);
  },
  getItem: (id) => request(`/api/items/${id}`),
  getMyItems: () => request('/api/items/user/my-items'),
  createItem: (formData) => upload('/api/items', formData),
  deleteItem: (id) => request(`/api/items/${id}`, { method: 'DELETE' }),
};

// Lots (Auction)
export const lotsAPI = {
  getLots: (params = {}) => {
    const q = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ''))
    ).toString();
    return request(`/api/lots${q ? '?' + q : ''}`);
  },
  getLot: (id) => request(`/api/lots/${id}`),
  getMyLots: () => request('/api/lots/user/my-lots'),
  createLot: (formData) => upload('/api/lots', formData),
  placeBid: (lotId, amount) =>
    request(`/api/lots/${lotId}/bid`, { method: 'POST', body: JSON.stringify({ amount }) }),
};
