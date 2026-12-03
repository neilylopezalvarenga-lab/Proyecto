const AUTH_STORAGE_KEY = 'stockmaster_session_user';
const AUTH_TOKEN_KEY = 'stockmaster_api_token';

class AuthService {
  constructor() {
    this.currentUser = this.loadSession();
    this.listeners = [];
  }

  loadSession() {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!stored) return null;
      const user = JSON.parse(stored);
      if (user?.role && user.role !== 'ADMIN' && user.role !== 'FACTURADOR') {
        user.role = /administrador/i.test(user.role) ? 'ADMIN' : 'FACTURADOR';
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      }
      return user;
    } catch {
      return null;
    }
  }

  onAuthStateChanged(callback) {
    if (typeof callback === 'function') {
      this.listeners.push(callback);
      callback(this.currentUser);
    }
  }

  notifyListeners() {
    this.listeners.forEach((callback) => {
      try {
        callback(this.currentUser);
      } catch (error) {
        console.error('Error en listener de auth:', error);
      }
    });
  }

  async login(username, password) {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      if (!response.ok) return { success: false, message: data.error || 'No se pudo iniciar sesión.' };

      this.currentUser = {
        ...data.user,
        loginTime: new Date().toISOString()
      };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(this.currentUser));
      localStorage.setItem(AUTH_TOKEN_KEY, data.token);
      this.notifyListeners();
      return { success: true, message: `¡Bienvenido de nuevo, ${this.currentUser.name}!` };
    } catch {
      return { success: false, message: 'No se pudo conectar con el servidor.' };
    }
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(AUTH_TOKEN_KEY);
    this.notifyListeners();
  }

  isAuthenticated() {
    return this.currentUser !== null && Boolean(localStorage.getItem(AUTH_TOKEN_KEY));
  }

  getRole() {
    const role = this.currentUser?.role;
    if (role === 'ADMIN' || role === 'FACTURADOR') return role;
    if (/administrador/i.test(role || '')) return 'ADMIN';
    return role || null;
  }

  isAdmin() {
    return this.isAuthenticated() && this.getRole() === 'ADMIN';
  }

  isFacturador() {
    return this.isAuthenticated() && this.getRole() === 'FACTURADOR';
  }

  canAccess(viewName) {
    if (viewName === 'catalog') return true;
    if (viewName === 'billing' || viewName === 'invoices') {
      return this.isAdmin() || this.isFacturador();
    }
    return this.isAdmin();
  }

  getUser() {
    return this.currentUser;
  }
}

window.authService = new AuthService();
