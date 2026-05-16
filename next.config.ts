import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the floating dev indicator (the Next.js logo button) in the
  // bottom-left during development. Build/runtime errors still surface.
  devIndicators: false,
};

export default nextConfig;
