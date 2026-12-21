import axios from "axios";

// Same-origin /api/* is proxied to the Express server (see next.config.js).
const api = axios.create({ baseURL: "/api" });

// Unwrap the API's { success, message, data } envelope.
// Failed calls throw an Error carrying the server's message and HTTP status.
api.interceptors.response.use(
  (response) => response.data.data,
  async (error) => {
    const message = error.response?.data?.message || "Could not reach the server. Please try again.";
    throw Object.assign(new Error(message), { status: error.response?.status });
  },
);

export default api;
