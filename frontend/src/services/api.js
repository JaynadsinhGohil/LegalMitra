// Central API Configuration and Utility
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Handles global 401 Unauthorized responses.
 * Clears local token session, notifies AuthContext, and redirects to /signin.
 */
export const handle401Unauthorized = () => {
  localStorage.removeItem('token');
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    const currentPath = window.location.pathname;
    if (!currentPath.startsWith('/signin') && !currentPath.startsWith('/signup') && !currentPath.startsWith('/login')) {
      window.location.href = '/signin';
    }
  }
};

/**
 * Wrapper for authenticated API requests.
 * Automatically injects Bearer token and triggers global 401 handling upon session expiration.
 */
export const fetchWithAuth = async (endpoint, options = {}, token = null) => {
  const authToken = token || localStorage.getItem('token');
  const headers = {
    ...options.headers,
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    handle401Unauthorized();
  }

  return response;
};
