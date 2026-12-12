"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { Lock, AlertTriangle, Eye, EyeOff } from "lucide-react";
import { ensureFirebaseApp, isFirebaseConfigured } from "@/lib/firebase/config";
import { loginAdmin, logoutAdmin, subscribeAdminAuth } from "@/lib/firebase/auth";
import { MadarecLogo } from "@/components/layout/Header";
import { AdminDashboard } from "./AdminDashboard";

export function AdminAuthGate() {
  const [configured, setConfigured] = useState(() => isFirebaseConfigured());
  const [authState, setAuthState] = useState<{
    user: User | null;
    isAdmin: boolean;
    loading: boolean;
  }>({ user: null, isAdmin: false, loading: true });

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let unsub: (() => void) | undefined;

    ensureFirebaseApp().then((app) => {
      if (!active) return;
      setConfigured(Boolean(app) || isFirebaseConfigured());
      unsub = subscribeAdminAuth((next) => setAuthState(next));
    });

    return () => {
      active = false;
      unsub?.();
    };
  }, []);

  useEffect(() => {
    if (!authState.user || !authState.isAdmin || typeof window === "undefined") return;

    const SESSION_TIMEOUT_MS = 5 * 60 * 1000;
    const STORAGE_KEY = "madarec_admin_last_activity";

    const updateActivity = () => {
      try {
        window.localStorage.setItem(STORAGE_KEY, String(Date.now()));
      } catch {
        // Ignore storage errors
      }
    };

    const existing = Number(window.localStorage.getItem(STORAGE_KEY) || "0");
    if (existing > 0 && Date.now() - existing >= SESSION_TIMEOUT_MS) {
      window.localStorage.removeItem(STORAGE_KEY);
      setError("انتهت صلاحية الجلسة");
      void logoutAdmin();
      return;
    }

    updateActivity();

    let lastWrite = Date.now();
    const onActivity = () => {
      const now = Date.now();
      if (now - lastWrite > 10_000) {
        lastWrite = now;
        updateActivity();
      }
    };

    const events: Array<keyof WindowEventMap> = ["mousedown", "keydown", "touchstart", "scroll"];
    events.forEach((ev) => window.addEventListener(ev, onActivity, { passive: true }));

    const interval = window.setInterval(() => {
      const last = Number(window.localStorage.getItem(STORAGE_KEY) || "0");
      if (last > 0 && Date.now() - last >= SESSION_TIMEOUT_MS) {
        window.localStorage.removeItem(STORAGE_KEY);
        setError("انتهت صلاحية الجلسة");
        void logoutAdmin();
      }
    }, 15_000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, onActivity));
      window.clearInterval(interval);
    };
  }, [authState.user, authState.isAdmin]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      await loginAdmin(email.trim(), password);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg === "NOT_AUTHORIZED_ADMIN") {
        setError("هذا الحساب غير مخوّل بصلاحيات الإدارة في قاعدة البيانات.");
      } else if (msg === "FIREBASE_NOT_CONFIGURED") {
        setError("إعدادات Firebase غير مكتملة في متغيرات البيئة.");
      } else {
        setError("بيانات الدخول غير صحيحة أو تعذّر تسجيل الدخول.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (authState.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg text-sm text-muted">
        جاري التحقق من جلسة الإدارة...
      </div>
    );
  }

  if (!configured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg p-6">
        <div className="w-full max-w-lg border border-hairline bg-surface p-8">
          <div className="flex items-center gap-3 text-ink">
            <AlertTriangle className="h-6 w-6 text-sage" aria-hidden="true" />
            <h1 className="text-xl font-medium">إعدادات Firebase مطلوبة للوحة التحكم</h1>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-ink-body">
            لحماية لوحة التحكم وتفعيل تسجيل الدخول وقواعد الأمان، يجب إضافة مفاتيح مشروع Firebase
            في ملف <code className="bg-bg px-1.5 py-0.5 font-mono text-xs">.env.local</code>{" "}
            استناداً إلى <code className="bg-bg px-1.5 py-0.5 font-mono text-xs">.env.example</code>،
            مع إنشاء مستخدم إداري في Firebase Authentication وإضافة وثيقة بالـ UID الخاص به داخل
            مجموعة <code className="bg-bg px-1.5 py-0.5 font-mono text-xs">admins</code> في Firestore.
          </p>
        </div>
      </div>
    );
  }

  if (!authState.user || !authState.isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg p-6">
        <div className="w-full max-w-md border border-hairline bg-surface p-8">
          <div className="flex items-center gap-3 text-ink">
            <MadarecLogo className="h-9 w-9" />
            <div>
              <h1 className="text-lg font-semibold">لوحة إدارة MADAREC</h1>
              <p className="text-xs text-muted">المدار للاستشارات الهندسية</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            {error && (
              <div role="alert" className="border border-red-700/30 bg-red-50 p-3 text-xs text-red-900">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="block text-xs font-medium text-ink">
                البريد الإلكتروني للمشرف
              </label>
              <input
                id="admin-email"
                type="email"
                dir="ltr"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full border border-hairline bg-bg px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-medium text-ink">
                كلمة المرور
              </label>
              <div className="relative mt-2">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  dir="ltr"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-hairline bg-bg py-2.5 pl-3.5 pr-10 text-sm text-ink focus:border-ink focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-muted transition-colors hover:text-ink"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 bg-ink py-3 text-xs font-medium text-bg transition-colors hover:bg-sage disabled:opacity-50"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{submitting ? "جاري التحقق..." : "تسجيل الدخول"}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <AdminDashboard userEmail={authState.user.email || ""} onLogout={logoutAdmin} />;
}
