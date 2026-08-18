/**
 * Banana Pro — Centralized API Service Layer
 */

const API_BASE = '/api';

export class API {
  static getToken() {
    return localStorage.getItem('banana_token') || '';
  }

  static setToken(token) {
    if (token) {
      localStorage.setItem('banana_token', token);
    } else {
      localStorage.removeItem('banana_token');
    }
  }

  static getHeaders(isMultipart = false) {
    const headers = {};
    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    if (!isMultipart) {
      headers['Content-Type'] = 'application/json';
    }
    return headers;
  }

  static async request(endpoint, options = {}) {
    const isMultipart = options.body instanceof FormData;
    const headers = {
      ...this.getHeaders(isMultipart),
      ...(options.headers || {})
    };

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers
      });

      const contentType = response.headers.get('content-type');
      let data = {};
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      }

      if (!response.ok) {
        const error = new Error(data.error || `Request failed with status ${response.status}`);
        error.status = response.status;
        error.code = data.code;
        throw error;
      }

      return data;
    } catch (err) {
      console.error(`[API Error] ${endpoint}:`, err);
      throw err;
    }
  }

  // Authentication Endpoints
  static async register(email, password, name) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name })
    });
  }

  static async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  static async getMe() {
    return this.request('/auth/me');
  }

  static async updateProfile(name) {
    return this.request('/auth/update-profile', {
      method: 'POST',
      body: JSON.stringify({ name })
    });
  }

  static async changePassword(currentPassword, newPassword) {
    return this.request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword })
    });
  }

  // Thumbnail Generation Endpoints
  static async generateThumbnail(formData) {
    return this.request('/thumbnails/generate', {
      method: 'POST',
      body: formData
    });
  }

  static async getThumbnails(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/thumbnails?${query}`);
  }

  static async getThumbnail(id) {
    return this.request(`/thumbnails/${id}`);
  }

  static async deleteThumbnail(id) {
    return this.request(`/thumbnails/${id}`, {
      method: 'DELETE'
    });
  }

  static async regenerateThumbnail(id) {
    return this.request(`/thumbnails/${id}/regenerate`, {
      method: 'POST'
    });
  }

  // Projects Endpoints
  static async getProjects() {
    return this.request('/projects');
  }

  static async createProject(name, description) {
    return this.request('/projects', {
      method: 'POST',
      body: JSON.stringify({ name, description })
    });
  }

  static async getProject(id) {
    return this.request(`/projects/${id}`);
  }

  static async updateProject(id, data) {
    return this.request(`/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  }

  static async deleteProject(id) {
    return this.request(`/projects/${id}`, {
      method: 'DELETE'
    });
  }

  static async addThumbnailToProject(projectId, thumbnailId) {
    return this.request(`/projects/${projectId}/add-thumbnail`, {
      method: 'POST',
      body: JSON.stringify({ thumbnailId })
    });
  }

  static async removeThumbnailFromProject(projectId, thumbnailId) {
    return this.request(`/projects/${projectId}/remove-thumbnail`, {
      method: 'POST',
      body: JSON.stringify({ thumbnailId })
    });
  }

  // Credits & Billing Endpoints
  static async getCreditPackages() {
    return this.request('/credits/packages');
  }

  static async getBalance() {
    return this.request('/credits/balance');
  }

  static async purchaseCredits(packageId) {
    return this.request('/credits/purchase', {
      method: 'POST',
      body: JSON.stringify({ packageId })
    });
  }

  static async getTransactions() {
    return this.request('/credits/transactions');
  }
}

export default API;
