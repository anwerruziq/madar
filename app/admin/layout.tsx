import type { Metadata } from "next";
import { GOOGLE_FONTS_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "لوحة التحكم | المدار للاستشارات الهندسية",
  robots: { index: false, follow: false },
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preload" as="style" href={GOOGLE_FONTS_URL} />
        <link rel="stylesheet" href={GOOGLE_FONTS_URL} />
      </head>
      <body
        style={{ fontFamily: "var(--font-arabic), var(--font-latin), system-ui, sans-serif" }}
        className="min-h-screen bg-bg font-sans text-ink antialiased"
      >
        {children}
      </body>
    </html>
  );
}
