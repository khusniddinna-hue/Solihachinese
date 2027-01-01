import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // ogg-opus-decoder (lib/speech.ts) faqat brauzerda ishlaydi, lekin Turbopack server uchun ham uning Node faylini yig'moqchi bo'ladi
  turbopack: { resolveAlias: { "@eshaz/web-worker": "@eshaz/web-worker/cjs/browser.js" } },
  async headers() {
    const immutable = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
    return [
      { source: "/pinyin/:path*", headers: immutable },
      { source: "/strokes/:path*", headers: immutable },
    ];
  },
};

export default nextConfig;
