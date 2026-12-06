import type { NextConfig } from "next";

// The LMS is its own deployment, built to live under /lms. This site forwards
// learn.citech.live/lms/... to it, so both share one address.
// LMS_APP_URL is the LMS deployment's own address, e.g. https://<lms-project>.vercel.app
const lmsAppUrl = (process.env.LMS_APP_URL || "").trim().replace(/\/+$/, "");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
  async rewrites() {
    if (!lmsAppUrl) return [];
    return [
      { source: "/lms", destination: `${lmsAppUrl}/lms` },
      { source: "/lms/:path*", destination: `${lmsAppUrl}/lms/:path*` },
    ];
  },
};

export default nextConfig;
