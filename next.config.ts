import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["linux", "*.local", "192.168.1.9"],
};

export default nextConfig;
