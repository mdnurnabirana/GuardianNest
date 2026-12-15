import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["mongoose", "mongodb"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "i.ibb.co",
      },
      // Site imagery is local (/images, Step 12) — no stock hotlinks.
      // Google (OAuth avatars) and imgBB (uploads) remain allowed.
    ],
  },
};

export default nextConfig;
