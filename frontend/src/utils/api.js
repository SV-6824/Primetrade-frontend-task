import axios from "axios";

const API_BASE =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:5001";
const client = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json"
  }
});

const api = {
  get: async (path, { token, params } = {}) => {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    return client.get(path, { headers, params });
  },
  post: async (path, body, { token } = {}) => {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    return client.post(path, body, { headers });
  },
  put: async (path, body, { token } = {}) => {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    return client.put(path, body, { headers });
  },
  delete: async (path, { token } = {}) => {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    return client.delete(path, { headers });
  }
};

export default api;
