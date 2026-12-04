const API_BASE_URL = '/api';

class Database {
  async init() {
    await this.request('/health');
  }

  getToken() {
    return localStorage.getItem('stockmaster_api_token') || '';
  }

  async request(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const token = this.getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
    const text = await response.text();
    let data = {};
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error('Respuesta inválida del servidor.');
      }
    }
    if (!response.ok) throw new Error(data.error || `Error HTTP ${response.status}`);
    return data;
  }

  getAllProducts() {
    return this.request('/products');
  }

  getProductById(id) {
    return this.request(`/products/${id}`);
  }

  async getProductByCode(code) {
    const products = await this.getAllProducts();
    return products.find((product) => product.code === code) || null;
  }

  addProduct(product) {
    return this.request('/products', { method: 'POST', body: JSON.stringify(product) });
  }

  updateProduct(product) {
    return this.request(`/products/${product.id}`, { method: 'PUT', body: JSON.stringify(product) });
  }

  deleteProduct(id) {
    return this.request(`/products/${id}`, { method: 'DELETE' });
  }

  adjustStock(productId, delta) {
    return this.request(`/products/${productId}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ delta })
    });
  }

  getAllInvoices() {
    return this.request('/invoices');
  }

  getInvoiceById(id) {
    return this.request(`/invoices/${id}`);
  }

  createInvoice(invoiceData) {
    return this.request('/invoices', { method: 'POST', body: JSON.stringify(invoiceData) });
  }

  cancelInvoice(id) {
    return this.request(`/invoices/${id}/cancel`, { method: 'POST' });
  }

  getSettings() {
    return this.request('/settings');
  }

  saveSettings(settings) {
    return this.request('/settings', { method: 'PUT', body: JSON.stringify(settings) });
  }

  getUsers() {
    return this.request('/users');
  }

  createUser(user) {
    return this.request('/users', { method: 'POST', body: JSON.stringify(user) });
  }

  updateUser(id, user) {
    return this.request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(user) });
  }

  setUserStatus(id, isActive) {
    return this.request(`/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive })
    });
  }

  deleteUser(id) {
    return this.request(`/users/${id}`, { method: 'DELETE' });
  }

  async exportBackup() {
    const [products, invoices, settings] = await Promise.all([
      this.getAllProducts(),
      this.getAllInvoices(),
      this.getSettings()
    ]);
    return JSON.stringify({
      version: 2,
      provider: 'PostgreSQL/Neon',
      exportDate: new Date().toISOString(),
      products,
      invoices,
      settings
    }, null, 2);
  }

  async importBackup() {
    throw new Error('La importación JSON requiere una migración adicional confirmada contra Neon.');
  }
}

window.appDB = new Database();
