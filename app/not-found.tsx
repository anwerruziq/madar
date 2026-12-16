import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { GOOGLE_FONTS_URL } from "@/lib/seo";

export default function NotFound() {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preload" as="style" href={GOOGLE_FONTS_URL} />
        <link rel="stylesheet" href={GOOGLE_FONTS_URL} />
      </head>
      <body className="min-h-screen bg-bg font-sans text-ink antialiased">
        <div className="flex min-h-[70vh] items-center bg-bg py-24">
          <Container>
            <p className="font-mono text-xs text-sage">404</p>
            <h1 className="mt-4 t-section font-medium text-ink">
              الصفحة غير موجودة — Page Not Found
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-body">
              تعذر العثور على الصفحة المطلوبة. يمكنك العودة إلى الصفحة الرئيسية باللغة العربية أو الإنجليزية.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/ar"
                className="bg-ink px-6 py-3 text-xs font-medium text-bg transition-colors hover:bg-sage"
              >
                العودة للرئيسية (العربية)
              </Link>
              <Link
                href="/en"
                className="border border-ink px-6 py-3 text-xs font-medium text-ink transition-colors hover:bg-ink hover:text-bg"
              >
                Back to Home (English)
              </Link>
            </div>
          </Container>
        </div>
      </body>
    </html>
  );
}
