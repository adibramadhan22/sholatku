import api from './axios.js';

// ---- Auth ----
export const authApi = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  googleLogin: (idToken) => api.post('/auth/google', { idToken }),
  refresh: () => api.post('/auth/refresh'),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me')
};

// ---- User ----
export const userApi = {
  updateProfile: (payload) => api.put('/users/profile', payload),
  changePassword: (payload) => api.put('/users/password', payload)
};

// ---- Prayers ----
export const prayerApi = {
  today: (params) => api.get('/prayers/today', { params }),
  byAddress: (params) => api.get('/prayers/by-address', { params }),
  calendar: (params) => api.get('/prayers/calendar', { params }),
  qibla: (params) => api.get('/prayers/qibla', { params }),
  logPrayer: (payload) => api.post('/prayers/log', payload),
  getLogs: (params) => api.get('/prayers/log', { params })
};

// ---- Duas ----
export const duaApi = {
  list: (params) => api.get('/duas', { params }),
  listAdmin: (params) => api.get('/duas/admin', { params }),
  create: (payload) => api.post('/duas', payload),
  update: (id, payload) => api.put(`/duas/${id}`, payload),
  remove: (id) => api.delete(`/duas/${id}`)
};

// ---- Dzikir ----
export const dzikirApi = {
  list: (params) => api.get('/dzikir', { params }),
  create: (payload) => api.post('/dzikir', payload),
  update: (id, payload) => api.put(`/dzikir/${id}`, payload),
  remove: (id) => api.delete(`/dzikir/${id}`)
};

// ---- Bookmarks ----
export const bookmarkApi = {
  list: () => api.get('/bookmarks'),
  add: (payload) => api.post('/bookmarks', payload),
  remove: (id) => api.delete(`/bookmarks/${id}`)
};

// ---- Articles ----
export const articleApi = {
  list: (params) => api.get('/articles', { params }),
  listAdmin: (params) => api.get('/articles/admin', { params }),
  getBySlug: (slug) => api.get(`/articles/${slug}`),
  create: (payload) => api.post('/articles', payload),
  update: (id, payload) => api.put(`/articles/${id}`, payload),
  remove: (id) => api.delete(`/articles/${id}`)
};

// ---- Notifications ----
export const notificationApi = {
  list: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
  send: (payload) => api.post('/notifications/admin/send', payload),
  listAdmin: (params) => api.get('/notifications/admin/all', { params })
};

// ---- Settings ----
export const settingsApi = {
  get: () => api.get('/settings'),
  update: (payload) => api.put('/settings', payload)
};

// ---- Announcements ----
export const announcementApi = {
  listActive: () => api.get('/announcements'),
  listAdmin: () => api.get('/admin/announcements'),
  create: (payload) => api.post('/admin/announcements', payload),
  update: (id, payload) => api.put(`/admin/announcements/${id}`, payload),
  remove: (id) => api.delete(`/admin/announcements/${id}`)
};

// ---- Islamic Events ----
export const islamicEventApi = {
  list: () => api.get('/islamic-events'),
  create: (payload) => api.post('/admin/islamic-events', payload),
  remove: (id) => api.delete(`/admin/islamic-events/${id}`)
};

// ---- Admin ----
export const adminApi = {
  stats: () => api.get('/admin/stats'),
  listUsers: (params) => api.get('/admin/users', { params }),
  setUserRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
  setUserActive: (id, isActive) => api.patch(`/admin/users/${id}/active`, { isActive }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`)
};
