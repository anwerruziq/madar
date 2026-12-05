import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "MADAREC | المدار للاستشارات الهندسية",
    template: "%s | MADAREC",
  },
  description:
    "المدار للاستشارات الهندسية — مكتب استشاري سعودي تأسس عام 2003 في الرياض، يقدم خدمات التصميم الهندسي والاستشارات والتخطيط والإشراف.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://madarec.com"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Italiana&family=Raleway:wght@300;400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-bg font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
