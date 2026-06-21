import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // OMDb serves posters from Amazon's media CDN. next/image blocks any
    // external image domain by default (security measure against arbitrary
    // remote image loading), so it has to be explicitly allowed here.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "m.media-amazon.com",
      },
    ],
  },
};

export default nextConfig;
