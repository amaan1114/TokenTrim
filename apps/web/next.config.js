/* global process */
/**
 * The Express API has no CORS middleware, so the browser talks to same-origin
 * `/api/*` and Next forwards it to the API server.
 */
const API_URL = (process.env.API_URL || "http://localhost:8080").replace(/\/+$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
};

export default nextConfig;
