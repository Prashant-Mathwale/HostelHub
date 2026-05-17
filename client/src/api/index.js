import api from './axios';

export const authAPI = {
  loginAdmin: (data) => api.post('/auth/login/admin', data),
  loginStudent: (data) => api.post('/auth/login/student', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  changePassword: (data) => api.put('/auth/change-password', data),
};

export const studentAPI = {
  getAll: (params) => api.get('/students', { params }),
  getOne: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
  getStats: () => api.get('/students/stats'),
};

export const roomAPI = {
  getAll: (params) => api.get('/rooms', { params }),
  getOne: (id) => api.get(`/rooms/${id}`),
  create: (data) => api.post('/rooms', data),
  update: (id, data) => api.put(`/rooms/${id}`, data),
  delete: (id) => api.delete(`/rooms/${id}`),
  getOccupancy: () => api.get('/rooms/occupancy'),
};

export const feeAPI = {
  getAll: (params) => api.get('/fees', { params }),
  getMy: () => api.get('/fees/my'),
  getStudent: (id) => api.get(`/fees/student/${id}`),
  create: (data) => api.post('/fees', data),
  update: (id, data) => api.put(`/fees/${id}`, data),
  delete: (id) => api.delete(`/fees/${id}`),
  getChart: () => api.get('/fees/chart'),
};

export const complaintAPI = {
  getAll: (params) => api.get('/complaints', { params }),
  getMy: () => api.get('/complaints/my'),
  create: (data) => api.post('/complaints', data),
  update: (id, data) => api.put(`/complaints/${id}`, data),
  delete: (id) => api.delete(`/complaints/${id}`),
};

export const messAPI = {
  getCurrent: () => api.get('/mess'),
  getAll: () => api.get('/mess/all'),
  create: (data) => api.post('/mess', data),
  update: (id, data) => api.put(`/mess/${id}`, data),
  delete: (id) => api.delete(`/mess/${id}`),
};
