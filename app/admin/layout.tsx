import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "لوحة التحكم | MADAREC",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      lang="ar"
      dir="rtl"
      style={{ fontFamily: "var(--font-arabic), var(--font-latin), system-ui, sans-serif" }}
      className="min-h-screen bg-bg text-ink"
    >
      {children}
    </div>
  );
}
