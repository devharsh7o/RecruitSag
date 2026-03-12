/** @type {import('next').NextConfig} */
const nextConfig = {
  // Proxy /api/* calls to backend
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://127.0.0.1:8000/:path*',
      },
    ];
  },
  // Environment fallback
  env: {
    NEXT_PUBLIC_API_URL: 'http://127.0.0.1:8000',
  },
};

export default nextConfig;
