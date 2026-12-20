import axios from "axios";

// Same-origin /api/* is proxied to the Express server (see next.config.js).
const api = axios.create({ baseURL: "/api" });

// Unwrap the API's { success, message, data } envelope. Errors carry the server's message.
api.interceptors.response.use(
  (response) => response.data.data,
  (error) => {
    const message = error.response?.data?.message || "Could not reach the server. Please try again.";
    return Promise.reject(Object.assign(new Error(message), { status: error.response?.status }));
  },
);

export default api;
