import api from './api';

// Dashboard
export const dashboardService = {
  getData: () => api.get('/dashboard'),
};

// Auth
export const authService = {
  adminLogin: (email, password) => api.post('/admin/auth/login', { email, password }),
  adminLogout: () => api.post('/admin/auth/logout'),
  getMe: () => api.get('/admin/auth/me'),
  changePassword: (data) => api.put('/admin/auth/change-password', data),
  forgotPassword: (email) => api.post('/admin/auth/forgot-password', { email }),
  candidateLogin: (email, password) => api.post('/candidate/auth/login', { email, password }),
  candidateLogout: () => api.post('/candidate/auth/logout'),
  candidateMe: () => api.get('/candidate/auth/me'),
  candidateUpdateProfile: (data) => api.put('/candidate/profile', data),
  candidateChangePassword: (data) => api.put('/candidate/change-password', data),
  candidateForgotPassword: (email) => api.post('/candidate/auth/forgot-password', { email }),
  candidateResetPassword: (data) => api.post('/candidate/auth/reset-password', data),
};

// Candidates
export const candidateService = {
  list: (params) => api.get('/candidates', { params }),
  get: (id) => api.get(`/candidates/${id}`),
  update: (id, data) => api.put(`/candidates/${id}`, data),
  delete: (id) => api.delete(`/candidates/${id}`),
  toggleStatus: (id) => api.post(`/candidates/${id}/toggle-status`),
  downloadResume: (id) => api.get(`/candidates/${id}/download-resume`, { responseType: 'blob' }),
  downloadPhoto: (id) => api.get(/candidates//download-photo, { responseType: 'blob' }),
  uploadResume: (id, formData) => api.post(`/candidates/${id}/upload-resume`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

// Registration Links
export const registrationLinkService = {
  list: (params) => api.get('/registration-links', { params }),
  get: (id) => api.get(`/registration-links/${id}`),
  create: (data) => api.post('/registration-links', data),
  update: (id, data) => api.put(`/registration-links/${id}`, data),
  delete: (id) => api.delete(`/registration-links/${id}`),
  regenerate: (id) => api.post(`/registration-links/${id}/regenerate`),
  toggleStatus: (id) => api.post(`/registration-links/${id}/toggle-status`),
};

// Applications
export const applicationService = {
  list: (params) => api.get('/applications', { params }),
  get: (id) => api.get(`/applications/${id}`),
  updateStatus: (id, data) => api.post(`/applications/${id}/update-status`, data),
  scheduleInterview: (id, data) => api.post(`/applications/${id}/schedule-interview`, data),
  addRemarks: (id, data) => api.post(`/applications/${id}/remarks`, data),
  timeline: (id) => api.get(`/applications/${id}/timeline`),
};

// Users
export const userService = {
  list: (params) => api.get('/users', { params }),
  get: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  getRoles: () => api.get('/roles-permissions'),
  lockUser: (id, data) => api.post(/users//lock, data),
  unlockUser: (id) => api.post(/users//unlock),
  resetUserPassword: (id, data) => api.post(/users//reset-password, data),
  createRole: (data) => api.post('/roles', data),
  updateRole: (id, data) => api.put(/roles/, data),
  deleteRole: (id) => api.delete(/roles/),
  updateRolePermissions: (id, data) => api.put(/roles//permissions, data),
};

// Notifications
export const notificationService = {
  list: (params) => api.get('/notifications', { params }),
  unread: () => api.get('/notifications/unread'),
  markAsRead: (id) => api.post(`/notifications/${id}/read`),
  markAllAsRead: () => api.post('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
  candidateList: (params) => api.get('/candidate/notifications', { params }),
  candidateUnread: () => api.get('/candidate/notifications/unread'),
  candidateMarkAsRead: (id) => api.post(`/candidate/notifications/${id}/read`),
  candidateMarkAllAsRead: () => api.post('/candidate/notifications/read-all'),
};

// Reports
export const reportService = {
  candidates: (params) => api.get('/reports/candidates', { params }),
  exportExcel: (params) => api.get('/reports/export/excel', { params, responseType: 'blob' }),
  exportPdf: (params) => api.get('/reports/export/pdf', { params, responseType: 'blob' }),
  statusSummary: (params) => api.get('/reports/status-summary', { params }),
  monthlySummary: (params) => api.get('/reports/monthly-summary', { params }),
};

// Public Registration
export const publicService = {
  validateLink: (token) => api.get(`/public/registration/validate/${token}`),
  register: (formData) => api.post('/public/registration/submit', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

// Activity Logs
export const activityLogService = {
  list: (params) => api.get('/activity-logs', { params }),
};