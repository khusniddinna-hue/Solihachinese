import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    const immutable = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
    return [
      { source: "/pinyin/:path*", headers: immutable },
      { source: "/strokes/:path*", headers: immutable },
    ];
  },
};

export default nextConfig;
