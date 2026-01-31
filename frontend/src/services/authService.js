import api from './api';
import { mockAuthService } from './mockService';


const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true' || !import.meta.env.VITE_API_URL;

export const authService = {
  login: async (credentials) => {
    if (USE_MOCK) return mockAuthService.login(credentials);
    try {
      const response = await api.post('/auth/login', credentials);
      return response.data;
    } catch (err) {
      // fallback to mock when backend not reachable
      console.warn('Auth backend unreachable, falling back to mock auth');
      return mockAuthService.login(credentials);
    }
  },

  logout: async () => {
    if (USE_MOCK) return mockAuthService.logout();
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.warn('Logout failed against backend, ignoring for dev');
      return mockAuthService.logout();
    }
  },

  verifyToken: async () => {
    if (USE_MOCK) return mockAuthService.verifyToken();
    try {
      const response = await api.get('/auth/verify');
      return response.data;
    } catch (err) {
      console.warn('Verify token failed, falling back to mock verify');
      return mockAuthService.verifyToken();
    }
  },
};