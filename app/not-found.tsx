import Link from "next/link";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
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
  );
}
