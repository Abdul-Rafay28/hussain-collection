const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  throw new Error('VITE_API_URL is not configured');
}

export const apiFetch = (path, options = {}) => {
  return fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
  });
};