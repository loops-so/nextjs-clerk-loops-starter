import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  skipProxyUrlNormalize: true,
  redirects: () => [{ source: "/playground", destination: "/", permanent: false }],
};

export default nextConfig;
