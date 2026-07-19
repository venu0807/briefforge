import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: __dirname,
  // ponytail: static exports not needed, all dynamic routes
};

export default nextConfig;
