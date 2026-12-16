"use client";

import Link from "next/link";
import { Container } from "@/components/ui/Container";

export default function ErrorBoundary({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="bg-bg py-24 sm:py-32">
      <Container>
        <div className="max-w-lg border border-hairline bg-surface p-8">
          <p className="font-mono text-xs text-sage">ERROR</p>
          <h2 className="mt-3 text-2xl font-medium text-ink">
            حدث خطأ غير متوقع / Unexpected Error
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-body">
            نعتذر عن هذا الخلل المؤقت. يمكنك إعادة المحاولة أو العودة إلى الصفحة الرئيسية.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={reset}
              className="bg-ink px-5 py-2.5 text-xs font-medium text-bg hover:bg-sage"
            >
              إعادة المحاولة / Retry
            </button>
            <Link
              href="/ar"
              className="border border-ink px-5 py-2.5 text-xs font-medium text-ink hover:bg-ink hover:text-bg"
            >
              الرئيسية / Home
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
