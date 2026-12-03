/**
 * AUTH.JS - Módulo de Autenticación y Control de Acceso
 * Configure credentials locally before enabling administrator access.
 */

const AUTH_STORAGE_KEY = 'stockmaster_session_user';

const MASTER_CREDENTIALS = {
  username: '',
  password: '',
  name: 'Administrador',
  role: 'Administrador General'
};

class AuthService {
  constructor() {
    this.currentUser = this.loadSession();
    this.listeners = [];
  }

  loadSession() {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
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
    this.listeners.forEach((cb) => {
      try {
        cb(this.currentUser);
      } catch (err) {
        console.error('Error en listener de auth:', err);
      }
    });
  }

  /**
   * Intento de autenticación
   * @param {string} username 
   * @param {string} password 
   * @returns {{ success: boolean, message: string }}
   */
  login(username, password) {
    const cleanUser = (username || '').trim();
    const cleanPass = (password || '').trim();

    if (!cleanUser || !cleanPass) {
      return { success: false, message: 'Por favor, ingrese usuario y contraseña.' };
    }

    if (!MASTER_CREDENTIALS.username || !MASTER_CREDENTIALS.password) {
      return {
        success: false,
        message: 'El acceso de administrador no está configurado. Configure las credenciales en auth.js.'
      };
    }

    if (cleanUser === MASTER_CREDENTIALS.username && cleanPass === MASTER_CREDENTIALS.password) {
      this.currentUser = {
        username: MASTER_CREDENTIALS.username,
        name: MASTER_CREDENTIALS.name,
        role: MASTER_CREDENTIALS.role,
        loginTime: new Date().toISOString()
      };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(this.currentUser));
      this.notifyListeners();
      return { success: true, message: `¡Bienvenido de nuevo, ${this.currentUser.name}!` };
    }

    return { 
      success: false, 
      message: 'Credenciales incorrectas. Verifique el usuario y la contraseña.' 
    };
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem(AUTH_STORAGE_KEY);
    this.notifyListeners();
  }

  isAuthenticated() {
    return this.currentUser !== null && this.currentUser.username === MASTER_CREDENTIALS.username;
  }

  getUser() {
    return this.currentUser;
  }
}

window.authService = new AuthService();
