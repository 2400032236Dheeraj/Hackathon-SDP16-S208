/**
 * API Service - Handle all backend communication
 */

const API_BASE_URL = process.env.VITE_API_URL || 'http://localhost:5001/api';

class APIService {
  constructor() {
    this.token = localStorage.getItem('authToken');
  }

  // Set auth token
  setToken(token) {
    this.token = token;
    localStorage.setItem('authToken', token);
  }

  // Get headers with auth
  getHeaders() {
    return {
      'Content-Type': 'application/json',
      ...(this.token && { 'Authorization': `Bearer ${this.token}` })
    };
  }

  // Handle response
  async handleResponse(response) {
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'API Error');
    }
    return data;
  }

  // AUTH ENDPOINTS
  async register(name, email, password, role) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ name, email, password, role })
    });
    return this.handleResponse(response);
  }

  async login(email, password) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ email, password })
    });
    return this.handleResponse(response);
  }

  async getCurrentUser() {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: this.getHeaders()
    });
    return this.handleResponse(response);
  }

  // PROFESSIONAL ENDPOINTS
  async addService(name, rate, description, category, tags) {
    const response = await fetch(`${API_BASE_URL}/professional/services`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ name, rate, description, category, tags })
    });
    return this.handleResponse(response);
  }

  async getServices() {
    const response = await fetch(`${API_BASE_URL}/professional/services`, {
      headers: this.getHeaders()
    });
    return this.handleResponse(response);
  }

  async updateService(id, data) {
    const response = await fetch(`${API_BASE_URL}/professional/services/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(data)
    });
    return this.handleResponse(response);
  }

  async deleteService(id) {
    const response = await fetch(`${API_BASE_URL}/professional/services/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders()
    });
    return this.handleResponse(response);
  }

  async getProfessionalStats() {
    const response = await fetch(`${API_BASE_URL}/professional/stats`, {
      headers: this.getHeaders()
    });
    return this.handleResponse(response);
  }

  // ADMIN ENDPOINTS
  async getAllUsers() {
    const response = await fetch(`${API_BASE_URL}/admin/users`, {
      headers: this.getHeaders()
    });
    return this.handleResponse(response);
  }

  async banUser(userId) {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/ban`, {
      method: 'PATCH',
      headers: this.getHeaders()
    });
    return this.handleResponse(response);
  }

  async deleteUser(userId) {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
      method: 'DELETE',
      headers: this.getHeaders()
    });
    return this.handleResponse(response);
  }

  async getAdminStats() {
    const response = await fetch(`${API_BASE_URL}/admin/stats`, {
      headers: this.getHeaders()
    });
    return this.handleResponse(response);
  }

  // SUPPORT ENDPOINTS
  async getAllTickets() {
    const response = await fetch(`${API_BASE_URL}/support/tickets`, {
      headers: this.getHeaders()
    });
    return this.handleResponse(response);
  }

  async addTicket(title, description, priority) {
    const response = await fetch(`${API_BASE_URL}/support/tickets`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ title, description, priority })
    });
    return this.handleResponse(response);
  }

  async addMessage(ticketId, text) {
    const response = await fetch(`${API_BASE_URL}/support/tickets/${ticketId}/messages`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ text })
    });
    return this.handleResponse(response);
  }

  async resolveTicket(ticketId) {
    const response = await fetch(`${API_BASE_URL}/support/tickets/${ticketId}/resolve`, {
      method: 'PATCH',
      headers: this.getHeaders()
    });
    return this.handleResponse(response);
  }

  async getSupportStats() {
    const response = await fetch(`${API_BASE_URL}/support/stats`, {
      headers: this.getHeaders()
    });
    return this.handleResponse(response);
  }

  // HIRE ENDPOINTS
  async createHireRequest(professionalId, serviceId, duration, durationType, startDate, description, estimatedCost) {
    const response = await fetch(`${API_BASE_URL}/hire`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        professionalId,
        serviceId,
        duration,
        durationType,
        startDate,
        description,
        estimatedCost
      })
    });
    return this.handleResponse(response);
  }

  async getMyHireRequests() {
    const response = await fetch(`${API_BASE_URL}/hire/requests`, {
      headers: this.getHeaders()
    });
    return this.handleResponse(response);
  }

  async getReceivedHires() {
    const response = await fetch(`${API_BASE_URL}/hire/received`, {
      headers: this.getHeaders()
    });
    return this.handleResponse(response);
  }

  async acceptHire(hireId) {
    const response = await fetch(`${API_BASE_URL}/hire/${hireId}/accept`, {
      method: 'PATCH',
      headers: this.getHeaders()
    });
    return this.handleResponse(response);
  }

  async cancelHire(hireId) {
    const response = await fetch(`${API_BASE_URL}/hire/${hireId}/cancel`, {
      method: 'PATCH',
      headers: this.getHeaders()
    });
    return this.handleResponse(response);
  }

  // Logout
  logout() {
    this.token = null;
    localStorage.removeItem('authToken');
  }
}

export default new APIService();
