import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server bundle (handy for a future Dockerfile → node server.js).
  output: "standalone",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
