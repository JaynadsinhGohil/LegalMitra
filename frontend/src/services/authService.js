import { API_URL, fetchWithAuth } from './api';

export const authService = {
  login: async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const result = await res.json();
      if (!res.ok || result.success === false) {
        throw new Error(result.message || 'Invalid email or password.');
      }
      return result.data || result;
    } catch (err) {
      if (err.name === 'TypeError' && err.message.includes('Failed to fetch')) {
        throw new Error('Unable to connect to authentication server. Please verify your backend server is running.');
      }
      throw err;
    }
  },

  register: async (name, email, password) => {
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, username: name, email, password }),
      });
      const result = await res.json();
      if (!res.ok || result.success === false) {
        throw new Error(result.message || 'Registration failed.');
      }
      return result.data || result;
    } catch (err) {
      if (err.name === 'TypeError' && err.message.includes('Failed to fetch')) {
        throw new Error('Unable to connect to authentication server. Please verify your backend server is running.');
      }
      throw err;
    }
  },

  getCurrentUser: async (token) => {
    try {
      const res = await fetchWithAuth('/auth/me', {}, token);
      const result = await res.json();
      if (!res.ok || result.success === false) {
        throw new Error('Session invalid');
      }
      return result.data?.user || result;
    } catch (err) {
      throw err;
    }
  },
};
