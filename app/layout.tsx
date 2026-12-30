import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "@fontsource-variable/onest";
import "lxgw-wenkai-webfont/lxgwwenkai-regular.css";
import "./globals.css";
import "./motion.css";

export const metadata: Metadata = {
  title: "Soliha Chinese",
  description: "Xitoy tili darslari, so‘z kartochkalari va testlar",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <head>
        <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
      </head>
      <body>{children}</body>
    </html>
  );
}
