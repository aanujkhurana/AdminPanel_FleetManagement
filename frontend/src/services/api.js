import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle auth errors and format responses
api.interceptors.response.use(
  (response) => {
    // Extract data from the backend response format
    if (response.data && response.data.success) {
      return {
        ...response,
        data: response.data.data || response.data
      };
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      window.location.href = '/login';
    }
    
    // Format error response
    if (error.response?.data) {
      const errorData = error.response.data;
      error.message = errorData.message || error.message;
      error.errors = errorData.errors || [];
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/admin/login', credentials),
  refreshToken: (refreshToken) => api.post('/admin/refresh-token', { refreshToken }),
};

// Branches API
export const branchesAPI = {
  getAll: (params = {}) => api.get('/admin/branches', { params }),
  getById: (id) => api.get(`/admin/branches/${id}`),
  create: (data) => api.post('/admin/branches', data),
  update: (id, data) => api.put(`/admin/branches/${id}`, data),
  updateStatus: (id, status) => api.patch(`/admin/branches/${id}/status`, { status }),
  getMembers: (id) => api.get(`/admin/branches/${id}/members`),
  inviteMember: (id, email, role = 'staff') => api.post(`/admin/branches/${id}/invite`, { email, role }),
  removeMember: (branchId, memberId) => api.delete(`/admin/branches/${branchId}/members/${memberId}`),
  getPerformance: (id, period = '30') => api.get(`/admin/branches/${id}/performance`, { params: { period } }),
  updateSettings: (id, settings) => api.put(`/admin/branches/${id}`, { settings }),
  uploadQRCode: (id, file) => {
    const formData = new FormData();
    formData.append('qr_code', file);
    return api.post(`/admin/branches/${id}/qr-code`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
};

// Vehicles API
export const vehiclesAPI = {
  getAll: (params = {}) => api.get('/admin/vehicles', { params }),
  getById: (id) => api.get(`/admin/vehicles/${id}`),
  create: (data) => api.post('/admin/vehicles', data),
  update: (id, data) => api.put(`/admin/vehicles/${id}`, data),
  delete: (id) => api.delete(`/admin/vehicles/${id}`),
  restore: (id) => api.post(`/admin/vehicles/${id}/restore`),
  getBookings: (id) => api.get(`/admin/vehicles/${id}/bookings`),
  getMaintenances: (id) => api.get(`/admin/vehicles/${id}/maintenances`),
  getRepairs: (id) => api.get(`/admin/vehicles/${id}/repairs`),
  addMaintenance: (id, data) => api.put(`/admin/vehicles/${id}/maintenance`, data),
  addRepair: (id, data) => api.put(`/admin/vehicles/${id}/repair`, data),
  getOverview: () => api.get('/admin/vehicles/overview'),
  getManufacturers: () => api.get('/admin/vehicles/manufacturer'),
  getModels: () => api.get('/admin/vehicles/vehicle-model'),
};

// Upload API
export const uploadAPI = {
  single: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload/single', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  multiple: (files) => {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    return api.post('/upload/multiple', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
};

// Bookings API
export const bookingsAPI = {
  getAll: (params = {}) => api.get('/admin/bookings', { params }),
  getById: (id) => api.get(`/admin/bookings/${id}`),
  create: (data) => api.post('/admin/bookings', data),
  update: (id, data) => api.put(`/admin/bookings/${id}`, data),
  updatePayment: (id, data) => api.put(`/admin/bookings/${id}/payment`, data),
  updateTax: (id, data) => api.put(`/admin/bookings/${id}/tax`, data),
  extend: (id, data) => api.put(`/admin/bookings/${id}/extend`, data),
  waiveLateFee: (id, data) => api.put(`/admin/bookings/${id}/waive-late-fee`, data),
  cancel: (id, data) => api.put(`/admin/bookings/${id}/cancel`, data),
  complete: (id) => api.put(`/admin/bookings/complete/${id}`),
  getOverview: () => api.get('/admin/bookings/overview'),
  getAvailableVehicles: (params = {}) => api.get('/admin/bookings/available-vehicles', { params }),
  calculatePricing: (data) => api.post('/admin/bookings/calculate-pricing', data),
};

// Customers API
export const customersAPI = {
  getAll: (params = {}) => api.get('/admin/customers', { params }),
  getById: (id) => api.get(`/admin/customers/${id}`),
  update: (id, data) => api.put(`/admin/customers/${id}`, data),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get('/admin/dashboard/stats'),
  getAnalytics: (params = {}) => api.get('/admin/dashboard/analytics', { params }),
  getRealTimeMetrics: () => api.get('/admin/dashboard/realtime'),
};

// Maintenance API
export const maintenanceAPI = {
  getAll: (params = {}) => api.get('/admin/maintenance', { params }),
  getById: (id) => api.get(`/admin/maintenance/${id}`),
  update: (id, data) => api.put(`/admin/maintenance/${id}`, data),
  delete: (id) => api.delete(`/admin/maintenance/${id}`),
  uploadDocument: (id, file) => {
    const formData = new FormData();
    formData.append('document', file);
    return api.post(`/admin/maintenance/${id}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
};

// Repairs API
export const repairsAPI = {
  getAll: (params = {}) => api.get('/admin/repairs', { params }),
  update: (id, data) => api.put(`/admin/repairs/${id}`, data),
  delete: (id) => api.delete(`/admin/repairs/${id}`),
};

// Finances API
export const financesAPI = {
  getExpenseCategories: () => api.get('/admin/finances/expense-categories'),
  createExpense: (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (key === 'documents' && Array.isArray(data[key])) {
        data[key].forEach(file => formData.append('documents', file));
      } else {
        formData.append(key, data[key]);
      }
    });
    return api.post('/admin/finances/expenses', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  getExpenses: (params = {}) => api.get('/admin/finances/expenses', { params }),
  getExpenseById: (id) => api.get(`/admin/finances/expenses/${id}`),
  updateExpense: (id, data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (key === 'documents' && Array.isArray(data[key])) {
        data[key].forEach(file => formData.append('documents', file));
      } else {
        formData.append(key, data[key]);
      }
    });
    return api.put(`/admin/finances/expenses/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  deleteExpense: (id) => api.delete(`/admin/finances/expenses/${id}`),
  downloadReport: (params = {}) => api.get('/admin/finances/download-report', { params }),
};

// Activity Logs API
export const logsAPI = {
  getAll: (params = {}) => api.get('/admin/logs', { params }),
  getById: (id) => api.get(`/admin/logs/${id}`),
  getAnalytics: (params = {}) => api.get('/admin/logs/analytics', { params }),
  getSummary: () => api.get('/admin/logs/summary'),
  export: (params = {}) => api.get('/admin/logs/export', { params, responseType: 'blob' }),
};

// Payments API
export const paymentsAPI = {
  getAll: (params = {}) => api.get('/admin/payments', { params }),
  getById: (id) => api.get(`/admin/payments/${id}`),
  update: (id, data) => api.put(`/admin/payments/${id}`, data),
  delete: (id) => api.delete(`/admin/payments/${id}`),
  getAnalytics: (params = {}) => api.get('/admin/payments/analytics', { params }),
  getReconciliation: (params = {}) => api.get('/admin/payments/reconciliation', { params }),
};

export default api;