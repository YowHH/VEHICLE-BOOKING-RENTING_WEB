import type { NextConfig } from "next";

const allowedDevOrigins = ['172.27.193.13', '192.168.31.88', '10.16.188.185', '10.217.172.13', "10.16.155.220", "10.10.184.78", "10.16.245.85"]

const nextConfig: NextConfig = {
  allowedDevOrigins,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    proxyClientMaxBodySize: 25 * 1024 * 1024,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**', 
        search: '',
      },
    ],
  },
};

export default nextConfig;