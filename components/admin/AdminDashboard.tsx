"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  FolderKanban,
  TrendingUp,
  Tags,
  Users,
  Building2,
  Newspaper,
  PhoneCall,
  Settings,
  LogOut,
  Plus,
  Trash2,
  Save,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Bell,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Globe,
  ChevronDown,
} from "lucide-react";
import type {
  ArticleItem,
  ContactSubmission,
  PartnerItem,
  ProjectCategory,
  ProjectItem,
  QuickServiceItem,
  ServiceItem,
  SiteData,
  TeamMember,
} from "@/types/cms";
import { defaultSiteData } from "@/lib/data/defaults";
import {
  deleteCollectionItem,
  fetchContactSubmissions,
  fetchSiteData,
  saveSiteContentDoc,
  seedInitialContentToFirestore,
  updateSubmissionStatus,
  upsertCollectionItem,
} from "@/lib/firebase/firestore";
import { getAuth } from "firebase/auth";
import { getFirebaseApp } from "@/lib/firebase/config";
import type { Ga4DashboardReport } from "@/lib/analyticsTypes";
import { BilingualField } from "./BilingualField";
import { ImageUploadField } from "./ImageUploadField";
import { MadarecLogo } from "@/components/layout/Header";
import { adminCopy, type AdminLocale, type AdminTabId } from "./adminI18n";
import { AdminOverviewView } from "./AdminOverviewView";
import { AdminAnalyticsView } from "./AdminAnalyticsView";
import { AdminSubmissionsTable } from "./AdminSubmissionsTable";

type SettingsSubTab = "contact" | "stats" | "seo";

interface AdminDashboardProps {
  userEmail: string;
  onLogout: () => Promise<void>;
}

export function AdminDashboard({ userEmail, onLogout }: AdminDashboardProps) {
  const [adminLocale, setAdminLocale] = useState<AdminLocale>("ar");
  const [activeTab, setActiveTab] = useState<AdminTabId>("overview");
  const [settingsTab, setSettingsTab] = useState<SettingsSubTab>("contact");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [data, setData] = useState<SiteData>(defaultSiteData);
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
  const [ga4Report, setGa4Report] = useState<Ga4DashboardReport | null>(null);
  const [ga4Error, setGa4Error] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{
    title: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  const notify = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [site, subs] = await Promise.all([fetchSiteData(), fetchContactSubmissions()]);
      setData(site);
      setSubmissions(subs);
      setGa4Error(null);
      try {
        const app = getFirebaseApp();
        const user = app ? getAuth(app).currentUser : null;
        const token = user ? await user.getIdToken() : "";
        if (token) {
          const gaRes = await fetch("/api/admin/analytics?range=30d", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (gaRes.ok) {
            setGa4Report((await gaRes.json()) as Ga4DashboardReport);
          } else {
            const errBody = (await gaRes.json().catch(() => ({}))) as { error?: string };
            setGa4Error(errBody.error || `HTTP_${gaRes.status}`);
          }
        } else {
          setGa4Error("UNAUTHORIZED");
        }
      } catch {
        setGa4Error("NETWORK_ERROR");
      }
    } catch {
      notify("err", "تعذر تحميل بعض البيانات من Firestore.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const runAction = async (fn: () => Promise<void>, okMessage: string) => {
    setSaving(true);
    try {
      await fn();
      notify("ok", okMessage);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "حدث خطأ أثناء الحفظ.");
    } finally {
      setSaving(false);
    }
  };

  const t = adminCopy[adminLocale];
  const newSubmissionsCount = submissions.filter((s) => s.status === "new").length;

  const tabs: Array<{
    id: AdminTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: "overview", label: t.nav.overview, icon: LayoutDashboard },
    { id: "analytics", label: t.nav.analytics, icon: TrendingUp },
    { id: "submissions", label: t.nav.submissions, icon: PhoneCall, badge: newSubmissionsCount },
    { id: "services", label: t.nav.services, icon: Briefcase },
    { id: "quickServices", label: t.nav.quickServices, icon: LayoutDashboard },
    { id: "projects", label: t.nav.projects, icon: FolderKanban },
    { id: "categories", label: t.nav.categories, icon: Tags },
    { id: "team", label: t.nav.team, icon: Users },
    { id: "partners", label: t.nav.partners, icon: Building2 },
    { id: "articles", label: t.nav.articles, icon: Newspaper },
    { id: "content", label: t.nav.content, icon: FileText },
    { id: "settings", label: t.nav.settings, icon: Settings },
  ];

  // Creators for new items
  const addNewService = () => {
    const item: ServiceItem = {
      id: `srv-${Date.now()}`,
      slug: `service-${Date.now()}`,
      order: data.services.length + 1,
      title: { ar: "خدمة جديدة", en: "New Service" },
      shortDescription: { ar: "وصف مختصر للخدمة", en: "Short service summary" },
      fullDescription: { ar: "وصف تفصيلي للخدمة", en: "Detailed service description" },
      deliverables: [{ ar: "مخرج رئيسي", en: "Key deliverable" }],
      imageUrl: "",
      iconName: "Compass",
      active: true,
    };
    setData((d) => ({ ...d, services: [...d.services, item] }));
  };

  const addNewQuickService = () => {
    const item: QuickServiceItem = {
      id: `qs-${Date.now()}`,
      order: data.quickServices.length + 1,
      title: { ar: "خدمة سريعة جديدة", en: "New Quick Service" },
      description: { ar: "وصف موجز للخدمة", en: "Brief service description" },
      iconName: "compass",
      active: true,
    };
    setData((d) => ({ ...d, quickServices: [...d.quickServices, item] }));
  };

  const addNewCategory = () => {
    const cat: ProjectCategory = {
      id: `cat-${Date.now()}`,
      slug: `category-${Date.now()}`,
      name: { ar: "تصنيف جديد", en: "New Category" },
    };
    setData((d) => ({ ...d, projectCategories: [...d.projectCategories, cat] }));
  };

  const addNewProject = () => {
    const item: ProjectItem = {
      id: `prj-${Date.now()}`,
      slug: `project-${Date.now()}`,
      code: String(data.projects.length + 1).padStart(2, "0"),
      order: data.projects.length + 1,
      featured: true,
      heroShowcase: false,
      title: { ar: "مشروع جديد", en: "New Project" },
      categorySlug: data.projectCategories[0]?.slug || "architecture",
      categoryLabel: data.projectCategories[0]?.name || { ar: "التصميم المعماري", en: "Architecture" },
      sectorSlug: "commercial",
      sectorLabel: { ar: "تجاري ومكتبي", en: "Commercial & Office" },
      location: { ar: "الرياض، المملكة العربية السعودية", en: "Riyadh, Saudi Arabia" },
      year: String(new Date().getFullYear()),
      area: { ar: "—", en: "—" },
      clientLabel: { ar: "—", en: "—" },
      summary: { ar: "ملخص المشروع", en: "Project summary" },
      challenge: { ar: "التحدي المعماري والهندسي", en: "Architectural and engineering challenge" },
      solution: { ar: "الحل والمنهجية", en: "Approach and solution" },
      disciplines: [{ ar: "التصميم المعماري", en: "Architectural Design" }],
      coverImage: "",
      gallery: [""],
    };
    setData((d) => ({ ...d, projects: [...d.projects, item] }));
  };

  const addNewMember = () => {
    const item: TeamMember = {
      id: `tm-${Date.now()}`,
      order: data.team.length + 1,
      name: { ar: "عضو فريق جديد", en: "New Team Member" },
      position: { ar: "المنصب الوظيفي", en: "Position Title" },
      bio: { ar: "نبذة مختصرة عن الخبرة والتخصص.", en: "Short professional biography." },
      imageUrl: "",
      isPlaceholder: false,
    };
    setData((d) => ({ ...d, team: [...d.team, item] }));
  };

  const addNewPartner = () => {
    const item: PartnerItem = {
      id: `pt-${Date.now()}`,
      order: data.partners.length + 1,
      name: { ar: "شريك جديد", en: "New Partner" },
      logoUrl: "",
      isPlaceholder: false,
    };
    setData((d) => ({ ...d, partners: [...d.partners, item] }));
  };

  const addNewArticle = () => {
    const item: ArticleItem = {
      id: `art-${Date.now()}`,
      slug: `article-${Date.now()}`,
      publishedAt: new Date().toISOString().slice(0, 10),
      readTime: { ar: "3 دقائق قراءة", en: "3 min read" },
      category: { ar: "العمارة", en: "Architecture" },
      title: { ar: "عنوان المقال الجديد", en: "New Insight Title" },
      excerpt: { ar: "مقتطف تعريفي للمقال.", en: "Article excerpt." },
      content: { ar: "نص المقال الكامل...", en: "Full article content..." },
      coverImage: "",
      published: true,
    };
    setData((d) => ({ ...d, articles: [item, ...d.articles] }));
  };

  const headerMeta = t.headers[activeTab];

  const handleSelectTab = (id: AdminTabId) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <div
      dir={adminLocale === "ar" ? "rtl" : "ltr"}
      lang={adminLocale}
      className="flex min-h-screen bg-bg text-ink"
    >
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-scrim/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Fixed/Collapsible Sidebar */}
      <aside
        className={`fixed inset-y-0 start-0 z-50 flex flex-col border-e border-hairline bg-surface-soft transition-all duration-300 lg:sticky lg:top-0 lg:h-screen ${
          sidebarCollapsed ? "lg:w-20" : "lg:w-64"
        } ${
          mobileMenuOpen
            ? "w-64 translate-x-0"
            : "w-64 -translate-x-full rtl:translate-x-full lg:translate-x-0 lg:rtl:translate-x-0"
        }`}
      >
        {/* Brand Top */}
        <div className="flex h-16 items-center justify-between border-b border-hairline px-4">
          <button
            type="button"
            onClick={() => handleSelectTab("overview")}
            className="flex min-w-0 items-center gap-2.5 text-start focus-visible:outline-none"
          >
            <MadarecLogo className="h-9 w-auto shrink-0" />
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-ink">{t.brandTitle}</p>
                <p className="truncate font-mono text-[0.65rem] text-muted">{t.brandSub}</p>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label={t.closeMenu}
            className="inline-flex h-8 w-8 items-center justify-center text-muted hover:text-ink lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? t.expandSidebar : t.collapseSidebar}
            title={sidebarCollapsed ? t.expandSidebar : t.collapseSidebar}
            className="hidden h-8 w-8 items-center justify-center border border-hairline bg-bg text-muted transition-colors hover:border-ink hover:text-ink lg:inline-flex"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                title={sidebarCollapsed ? tab.label : undefined}
                className={`flex w-full items-center justify-between gap-2.5 px-3 py-2.5 text-xs font-medium transition-colors duration-200 ${
                  active
                    ? "bg-ink text-bg"
                    : "text-ink-body hover:bg-bg hover:text-ink"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {!sidebarCollapsed && <span className="truncate">{tab.label}</span>}
                </span>
                {!sidebarCollapsed && typeof tab.badge === "number" && tab.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 font-mono text-[0.65rem] ${
                      active ? "bg-olive text-bg" : "bg-olive/15 text-ink"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer: Logout */}
        <div className="border-t border-hairline p-3">
          <button
            type="button"
            onClick={onLogout}
            title={sidebarCollapsed ? t.signOut : undefined}
            className="flex w-full items-center gap-2.5 border border-hairline bg-bg px-3 py-2.5 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bg"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!sidebarCollapsed && <span>{t.signOut}</span>}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Admin Header */}
        <header className="sticky top-0 z-30 border-b border-hairline bg-surface-soft/95 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label={t.openMenu}
                className="inline-flex h-9 w-9 items-center justify-center border border-hairline bg-bg text-ink lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-base font-semibold text-ink sm:text-lg">
                  {headerMeta.title}
                </h1>
                <p className="hidden truncate text-xs text-muted sm:block">{headerMeta.desc}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Language Switcher AR / EN */}
              <button
                type="button"
                onClick={() => setAdminLocale((l) => (l === "ar" ? "en" : "ar"))}
                className="inline-flex h-9 items-center gap-1.5 border border-hairline bg-bg px-2.5 font-mono text-xs text-ink transition-colors hover:border-ink"
              >
                <Globe className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
                <span>{adminLocale === "ar" ? "EN" : "عربي"}</span>
              </button>

              {/* Notifications (Only functional when new Firestore submissions exist) */}
              <button
                type="button"
                onClick={() => handleSelectTab("submissions")}
                title={
                  newSubmissionsCount > 0
                    ? `${newSubmissionsCount} ${t.notificationsTitle}`
                    : t.noNewNotifications
                }
                aria-label={
                  newSubmissionsCount > 0
                    ? `${newSubmissionsCount} ${t.notificationsTitle}`
                    : t.noNewNotifications
                }
                className="relative inline-flex h-9 w-9 items-center justify-center border border-hairline bg-bg text-ink transition-colors hover:border-ink"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {newSubmissionsCount > 0 && (
                  <span className="absolute -end-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center bg-olive px-1 font-mono text-[0.6rem] text-bg">
                    {newSubmissionsCount}
                  </span>
                )}
              </button>

              {/* Account Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  className="inline-flex h-9 items-center gap-2 border border-hairline bg-bg px-3 text-xs text-ink transition-colors hover:border-ink"
                >
                  <span className="hidden max-w-[150px] truncate font-mono sm:inline" dir="ltr">
                    {userEmail}
                  </span>
                  <span className="font-mono sm:hidden">Admin</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                </button>

                {accountMenuOpen && (
                  <div className="absolute end-0 mt-1.5 w-56 border border-hairline bg-surface-soft p-2 shadow-lg">
                    <p className="truncate border-b border-hairline px-2.5 py-2 font-mono text-[0.7rem] text-muted" dir="ltr">
                      {userEmail}
                    </p>
                    <a
                      href="https://www.madarec.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setAccountMenuOpen(false)}
                      className="mt-1 flex items-center justify-between px-2.5 py-2 text-xs text-ink transition-colors hover:bg-bg"
                    >
                      <span>{t.previewSite}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onLogout();
                      }}
                      className="flex w-full items-center justify-between px-2.5 py-2 text-xs text-red-800 transition-colors hover:bg-red-50"
                    >
                      <span>{t.signOut}</span>
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Feedback Toast */}
        {toast && (
          <div
            role="status"
            className={`fixed bottom-5 end-5 z-50 flex items-center gap-2.5 border px-4 py-3 text-xs shadow-sm ${
              toast.type === "ok"
                ? "border-olive bg-ink text-bg"
                : "border-red-700 bg-red-50 text-red-900"
            }`}
          >
            {toast.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4 text-olive" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* Main Workspace */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {loading ? (
            <div className="border border-hairline bg-surface-soft p-12 text-center text-sm text-muted">
              {t.loading}
            </div>
          ) : (
            <div className="space-y-6">
              {/* 1. OVERVIEW */}
              {activeTab === "overview" && (
                <AdminOverviewView
                  locale={adminLocale}
                  data={data}
                  submissions={submissions}
                  ga4Report={ga4Report}
                  ga4Error={ga4Error}
                  saving={saving}
                  onSyncFirestore={() =>
                    runAction(() => seedInitialContentToFirestore(data), t.syncSuccess)
                  }
                  onOpenSubmissions={() => handleSelectTab("submissions")}
                  onOpenAnalytics={() => handleSelectTab("analytics")}
                />
              )}

              {/* 2. ANALYTICS */}
              {activeTab === "analytics" && (
                <AdminAnalyticsView locale={adminLocale} submissions={submissions} />
              )}

              {/* 3. SUBMISSIONS */}
              {activeTab === "submissions" && (
                <AdminSubmissionsTable
                  locale={adminLocale}
                  submissions={submissions}
                  onChangeStatus={async (id, nextStatus) => {
                    await updateSubmissionStatus(id, nextStatus);
                    setSubmissions((list) =>
                      list.map((x) => (x.id === id ? { ...x, status: nextStatus } : x))
                    );
                    notify("ok", t.submissions.updatedToast);
                  }}
                  onDelete={async (ids) => {
                    const app = getFirebaseApp();
                    const user = app ? getAuth(app).currentUser : null;
                    const token = user ? await user.getIdToken() : "";
                    if (!token) throw new Error("UNAUTHORIZED");

                    const response = await fetch("/api/admin/submissions/delete", {
                      method: "POST",
                      headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                      },
                      body: JSON.stringify({ ids }),
                    });
                    if (!response.ok) throw new Error("SUBMISSION_DELETE_FAILED");

                    setSubmissions((list) => list.filter((submission) => !submission.id || !ids.includes(submission.id)));
                    notify(
                      "ok",
                      ids.length === 1 ? t.submissions.deletedOneToast : t.submissions.deletedManyToast
                    );
                  }}
                />
              )}

              {/* 2. SITE CONTENT AR/EN */}
              {activeTab === "content" && (
                <section className="space-y-6 border border-hairline bg-surface p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <h2 className="text-lg font-medium">محتوى الصفحة الرئيسية ومن نحن (عربي / إنجليزي)</h2>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        runAction(async () => {
                          await Promise.all([
                            saveSiteContentDoc("hero", data.hero),
                            saveSiteContentDoc("about", data.about),
                            saveSiteContentDoc("sectionCopy", data.sectionCopy),
                          ]);
                        }, "تم حفظ نصوص الموقع وصورة من نحن.")
                      }
                      className="inline-flex items-center gap-2 bg-ink px-5 py-2 text-xs text-bg hover:bg-sage disabled:opacity-50"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>حفظ ونشر التغييرات</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-mono text-xs text-sage">القسم الرئيسي (Hero)</h3>
                    <BilingualField
                      label="النص العلوي (Eyebrow)"
                      value={data.hero.eyebrow}
                      onChange={(v) => setData((d) => ({ ...d, hero: { ...d.hero, eyebrow: v } }))}
                    />
                    <BilingualField
                      label="العنوان الرئيسي — السطر الأول"
                      value={data.hero.headlineLine1}
                      onChange={(v) => setData((d) => ({ ...d, hero: { ...d.hero, headlineLine1: v } }))}
                    />
                    <BilingualField
                      label="العنوان الرئيسي — السطر الثاني"
                      value={data.hero.headlineLine2}
                      onChange={(v) => setData((d) => ({ ...d, hero: { ...d.hero, headlineLine2: v } }))}
                    />
                    <BilingualField
                      label="العنوان الرئيسي — السطر الثالث (المميّز)"
                      value={data.hero.headlineLine3Accent}
                      onChange={(v) =>
                        setData((d) => ({ ...d, hero: { ...d.hero, headlineLine3Accent: v } }))
                      }
                    />
                    <BilingualField
                      label="الوصف التعريفي"
                      multiline
                      value={data.hero.description}
                      onChange={(v) => setData((d) => ({ ...d, hero: { ...d.hero, description: v } }))}
                    />
                    <BilingualField
                      label="زر الدعوة الأساسي"
                      value={data.hero.primaryCta}
                      onChange={(v) => setData((d) => ({ ...d, hero: { ...d.hero, primaryCta: v } }))}
                    />
                    <BilingualField
                      label="زر الدعوة الثانوي"
                      value={data.hero.secondaryCta}
                      onChange={(v) => setData((d) => ({ ...d, hero: { ...d.hero, secondaryCta: v } }))}
                    />

                    <h3 className="pt-4 font-mono text-xs text-sage">قسم من نحن (About MADAREC)</h3>
                    <BilingualField
                      label="عنوان قسم من نحن"
                      value={data.about.title}
                      onChange={(v) => setData((d) => ({ ...d, about: { ...d.about, title: v } }))}
                    />
                    <BilingualField
                      label="العبارة الافتتاحية"
                      multiline
                      value={data.about.leadStatement}
                      onChange={(v) =>
                        setData((d) => ({ ...d, about: { ...d.about, leadStatement: v } }))
                      }
                    />
                    <BilingualField
                      label="الفقرة الأولى"
                      multiline
                      value={data.about.paragraph1}
                      onChange={(v) => setData((d) => ({ ...d, about: { ...d.about, paragraph1: v } }))}
                    />
                    <BilingualField
                      label="الفقرة الثانية"
                      multiline
                      value={data.about.paragraph2}
                      onChange={(v) => setData((d) => ({ ...d, about: { ...d.about, paragraph2: v } }))}
                    />
                    <ImageUploadField
                      label="صورة قسم من نحن"
                      value={data.about.imageUrl}
                      folder="general"
                      onChange={(url) => setData((d) => ({ ...d, about: { ...d.about, imageUrl: url } }))}
                    />

                    <h3 className="pt-4 font-mono text-xs text-sage">عناوين الأقسام و CTA النهائي</h3>
                    <BilingualField
                      label="عنوان قسم المشاريع المختارة"
                      value={data.sectionCopy.projectsTitle}
                      onChange={(v) =>
                        setData((d) => ({
                          ...d,
                          sectionCopy: { ...d.sectionCopy, projectsTitle: v },
                        }))
                      }
                    />
                    <BilingualField
                      label="عنوان قسم الخدمات"
                      value={data.sectionCopy.servicesTitle}
                      onChange={(v) =>
                        setData((d) => ({
                          ...d,
                          sectionCopy: { ...d.sectionCopy, servicesTitle: v },
                        }))
                      }
                    />
                    <BilingualField
                      label="عنوان قسم الدعوة للمشروع (لديك مشروع في ذهنك؟)"
                      value={data.sectionCopy.ctaTitle}
                      onChange={(v) =>
                        setData((d) => ({ ...d, sectionCopy: { ...d.sectionCopy, ctaTitle: v } }))
                      }
                    />
                    <BilingualField
                      label="وصف قسم الدعوة للمشروع"
                      multiline
                      value={data.sectionCopy.ctaDescription}
                      onChange={(v) =>
                        setData((d) => ({
                          ...d,
                          sectionCopy: { ...d.sectionCopy, ctaDescription: v },
                        }))
                      }
                    />
                    <ImageUploadField
                      label="خلفية قسم الدعوة للمشروع"
                      value={data.sectionCopy.ctaBackgroundImage}
                      folder="general"
                      onChange={(url) =>
                        setData((d) => ({
                          ...d,
                          sectionCopy: { ...d.sectionCopy, ctaBackgroundImage: url },
                        }))
                      }
                    />
                  </div>
                </section>
              )}

              {/* 3. SERVICES */}
              {activeTab === "services" && (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 border border-hairline bg-surface p-5">
                    <h2 className="text-lg font-medium">إدارة الخدمات الهندسية</h2>
                    <button
                      type="button"
                      onClick={addNewService}
                      className="inline-flex items-center gap-2 bg-ink px-4 py-2 text-xs text-bg hover:bg-sage"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>إضافة خدمة</span>
                    </button>
                  </div>

                  {data.services.map((srv, idx) => (
                    <div key={srv.id} className="space-y-4 border border-hairline bg-surface p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="font-mono text-xs text-sage">
                          #{String(idx + 1).padStart(2, "0")} — {srv.slug}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() =>
                              runAction(
                                () => upsertCollectionItem("services", srv),
                                `تم حفظ خدمة "${srv.title.ar}".`
                              )
                            }
                            className="inline-flex items-center gap-1.5 bg-ink px-3.5 py-1.5 text-xs text-bg hover:bg-sage"
                          >
                            <Save className="h-3.5 w-3.5" />
                            <span>حفظ</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                title: `هل أنت متأكد من حذف خدمة "${srv.title.ar}"؟`,
                                onConfirm: async () => {
                                  await deleteCollectionItem("services", srv.id);
                                  setData((d) => ({
                                    ...d,
                                    services: d.services.filter((x) => x.id !== srv.id),
                                  }));
                                  notify("ok", "تم حذف الخدمة.");
                                },
                              })
                            }
                            className="inline-flex items-center gap-1 border border-red-700/40 px-3 py-1.5 text-xs text-red-800 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>حذف</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label className="text-xs text-ink">الرابط (Slug)</label>
                          <input
                            type="text"
                            dir="ltr"
                            value={srv.slug}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                services: d.services.map((s) =>
                                  s.id === srv.id ? { ...s, slug: e.target.value } : s
                                ),
                              }))
                            }
                            className="mt-1 w-full border border-hairline bg-bg px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-ink">الترتيب</label>
                          <input
                            type="number"
                            value={srv.order}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                services: d.services.map((s) =>
                                  s.id === srv.id ? { ...s, order: Number(e.target.value) } : s
                                ),
                              }))
                            }
                            className="mt-1 w-full border border-hairline bg-bg px-3 py-2 text-xs"
                          />
                        </div>
                        <div className="flex items-end pb-2">
                          <label className="flex items-center gap-2 text-xs text-ink">
                            <input
                              type="checkbox"
                              checked={srv.active}
                              onChange={(e) =>
                                setData((d) => ({
                                  ...d,
                                  services: d.services.map((s) =>
                                    s.id === srv.id ? { ...s, active: e.target.checked } : s
                                  ),
                                }))
                              }
                            />
                            <span>نشطة بالموقع</span>
                          </label>
                        </div>
                      </div>

                      <BilingualField
                        label="اسم الخدمة"
                        value={srv.title}
                        onChange={(v) =>
                          setData((d) => ({
                            ...d,
                            services: d.services.map((s) => (s.id === srv.id ? { ...s, title: v } : s)),
                          }))
                        }
                      />
                      <BilingualField
                        label="الوصف المختصر"
                        multiline
                        rows={2}
                        value={srv.shortDescription}
                        onChange={(v) =>
                          setData((d) => ({
                            ...d,
                            services: d.services.map((s) =>
                              s.id === srv.id ? { ...s, shortDescription: v } : s
                            ),
                          }))
                        }
                      />
                      <BilingualField
                        label="الوصف الكامل"
                        multiline
                        rows={3}
                        value={srv.fullDescription}
                        onChange={(v) =>
                          setData((d) => ({
                            ...d,
                            services: d.services.map((s) =>
                              s.id === srv.id ? { ...s, fullDescription: v } : s
                            ),
                          }))
                        }
                      />
                      <ImageUploadField
                        label="صورة الخدمة"
                        value={srv.imageUrl}
                        folder="services"
                        onChange={(url) =>
                          setData((d) => ({
                            ...d,
                            services: d.services.map((s) =>
                              s.id === srv.id ? { ...s, imageUrl: url } : s
                            ),
                          }))
                        }
                      />
                    </div>
                  ))}
                </section>
              )}

              {/* 4. QUICK SERVICES */}
              {activeTab === "quickServices" && (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 border border-hairline bg-surface p-5">
                    <h2 className="text-lg font-medium">إدارة الخدمات السريعة</h2>
                    <button
                      type="button"
                      onClick={addNewQuickService}
                      className="inline-flex items-center gap-2 bg-ink px-4 py-2 text-xs text-bg hover:bg-sage"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>إضافة خدمة سريعة</span>
                    </button>
                  </div>

                  {data.quickServices.map((qs) => (
                    <div key={qs.id} className="space-y-4 border border-hairline bg-surface p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="font-mono text-xs text-sage">
                          #{String(qs.order).padStart(2, "0")} — {qs.id}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() =>
                              runAction(
                                () => upsertCollectionItem("quickServices", qs),
                                `تم حفظ خدمة "${qs.title.ar}".`
                              )
                            }
                            className="inline-flex items-center gap-1.5 bg-ink px-3.5 py-1.5 text-xs text-bg hover:bg-sage"
                          >
                            <Save className="h-3.5 w-3.5" />
                            <span>حفظ</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                title: `هل أنت متأكد من حذف خدمة "${qs.title.ar}"؟`,
                                onConfirm: async () => {
                                  await deleteCollectionItem("quickServices", qs.id);
                                  setData((d) => ({
                                    ...d,
                                    quickServices: d.quickServices.filter(
                                      (x) => x.id !== qs.id
                                    ),
                                  }));
                                  notify("ok", "تم حذف الخدمة.");
                                },
                              })
                            }
                            className="inline-flex items-center gap-1 border border-red-700/40 px-3 py-1.5 text-xs text-red-800 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>حذف</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label className="text-xs text-ink">المعرف (ID)</label>
                          <input
                            type="text"
                            dir="ltr"
                            value={qs.id}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                quickServices: d.quickServices.map((q) =>
                                  q.id === qs.id ? { ...q, id: e.target.value } : q
                                ),
                              }))
                            }
                            className="mt-1 w-full border border-hairline bg-bg px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-ink">الترتيب</label>
                          <input
                            type="number"
                            value={qs.order}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                quickServices: d.quickServices.map((q) =>
                                  q.id === qs.id ? { ...q, order: Number(e.target.value) } : q
                                ),
                              }))
                            }
                            className="mt-1 w-full border border-hairline bg-bg px-3 py-2 text-xs"
                          />
                        </div>
                        <div className="flex items-end pb-2">
                          <label className="flex items-center gap-2 text-xs text-ink">
                            <input
                              type="checkbox"
                              checked={qs.active}
                              onChange={(e) =>
                                setData((d) => ({
                                  ...d,
                                  quickServices: d.quickServices.map((q) =>
                                    q.id === qs.id ? { ...q, active: e.target.checked } : q
                                  ),
                                }))
                              }
                            />
                            <span>ظاهر بالموقع</span>
                          </label>
                        </div>
                      </div>

                      <BilingualField
                        label="اسم الخدمة"
                        value={qs.title}
                        onChange={(v) =>
                          setData((d) => ({
                            ...d,
                            quickServices: d.quickServices.map((q) =>
                              q.id === qs.id ? { ...q, title: v } : q
                            ),
                          }))
                        }
                      />
                      <BilingualField
                        label="الوصف الموجز"
                        multiline
                        rows={2}
                        value={qs.description}
                        onChange={(v) =>
                          setData((d) => ({
                            ...d,
                            quickServices: d.quickServices.map((q) =>
                              q.id === qs.id ? { ...q, description: v } : q
                            ),
                          }))
                        }
                      />
                      <div>
                        <label className="text-xs text-ink">الأيقونة</label>
                        <select
                          value={qs.iconName}
                          onChange={(e) =>
                            setData((d) => ({
                              ...d,
                              quickServices: d.quickServices.map((q) =>
                                q.id === qs.id ? { ...q, iconName: e.target.value } : q
                              ),
                            }))
                          }
                          className="mt-1 w-full border border-hairline bg-bg px-3 py-2 text-xs"
                        >
                          <option value="file">ملف / وثيقة (رخص البناء)</option>
                          <option value="ruler">مسطرة قياس (الرفع المساحي)</option>
                          <option value="compass">فرجار هندسي (التصميم الهندسي)</option>
                          <option value="shield-check">درع معتمد (شهادات الإشغال)</option>
                          <option value="buildings">مبانٍ (فرز الوحدات العقارية)</option>
                          <option value="task">مهمة (الإشراف الهندسي)</option>
                          <option value="map-alt">خريطة (الدراسات المرورية)</option>
                          <option value="bar-chart">مخطط بياني (دراسات الجدوى)</option>
                          <option value="landmark">معلم (التطوير العقاري)</option>
                          <option value="calculator">آلة حاسبة</option>
                          <option value="landmark">معلم/معالم</option>
                        </select>
                        <p className="mt-1 text-xs text-muted">
                          اختر أيقونة خطية هندسية موحدة الحجم والسماكة.
                        </p>
                      </div>
                    </div>
                  ))}
                </section>
              )}

              {/* 4. CATEGORIES (Dedicated Tab) */}
              {activeTab === "categories" && (
                <section className="space-y-4 border border-hairline bg-surface-soft p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-medium">{t.nav.categories}</h2>
                    <button
                      type="button"
                      onClick={addNewCategory}
                      className="inline-flex items-center gap-1.5 border border-ink px-3 py-1.5 text-xs text-ink hover:bg-ink hover:text-bg"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>تصنيف جديد</span>
                    </button>
                  </div>
                  <div className="space-y-3">
                    {data.projectCategories.map((cat) => (
                      <div
                        key={cat.id}
                        className="grid gap-3 border border-hairline bg-bg p-3 sm:grid-cols-[1fr_1fr_1fr_auto]"
                      >
                        <input
                          type="text"
                          dir="ltr"
                          value={cat.slug}
                          placeholder="slug"
                          onChange={(e) =>
                            setData((d) => ({
                              ...d,
                              projectCategories: d.projectCategories.map((c) =>
                                c.id === cat.id ? { ...c, slug: e.target.value } : c
                              ),
                            }))
                          }
                          className="border border-hairline bg-surface-soft px-3 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          dir="rtl"
                          value={cat.name.ar}
                          placeholder="الاسم بالعربية"
                          onChange={(e) =>
                            setData((d) => ({
                              ...d,
                              projectCategories: d.projectCategories.map((c) =>
                                c.id === cat.id
                                  ? { ...c, name: { ...c.name, ar: e.target.value } }
                                  : c
                              ),
                            }))
                          }
                          className="border border-hairline bg-surface-soft px-3 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          dir="ltr"
                          value={cat.name.en}
                          placeholder="English Name"
                          onChange={(e) =>
                            setData((d) => ({
                              ...d,
                              projectCategories: d.projectCategories.map((c) =>
                                c.id === cat.id
                                  ? { ...c, name: { ...c.name, en: e.target.value } }
                                  : c
                              ),
                            }))
                          }
                          className="border border-hairline bg-surface-soft px-3 py-1.5 text-xs"
                        />
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              runAction(
                                () => upsertCollectionItem("projectCategories", cat),
                                "تم حفظ التصنيف."
                              )
                            }
                            className="bg-ink px-3 py-1.5 text-xs text-bg hover:bg-olive"
                          >
                            حفظ
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                title: `حذف التصنيف "${cat.name.ar}"؟`,
                                onConfirm: async () => {
                                  await deleteCollectionItem("projectCategories", cat.id);
                                  setData((d) => ({
                                    ...d,
                                    projectCategories: d.projectCategories.filter(
                                      (x) => x.id !== cat.id
                                    ),
                                  }));
                                  notify("ok", "تم حذف التصنيف.");
                                },
                              })
                            }
                            className="border border-red-700/40 px-2.5 py-1.5 text-xs text-red-800"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* 5. PROJECTS */}
              {activeTab === "projects" && (
                <section className="space-y-6">
                  {/* Projects List */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border border-hairline bg-surface p-5">
                    <h2 className="text-lg font-medium">إدارة المشاريع</h2>
                    <button
                      type="button"
                      onClick={addNewProject}
                      className="inline-flex items-center gap-2 bg-ink px-4 py-2 text-xs text-bg hover:bg-sage"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>إضافة مشروع جديد</span>
                    </button>
                  </div>

                  {data.projects.map((prj) => (
                    <div key={prj.id} className="space-y-4 border border-hairline bg-surface p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="font-mono text-xs text-sage">
                          {prj.code} — {prj.slug}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() =>
                              runAction(
                                () => upsertCollectionItem("projects", prj),
                                `تم حفظ المشروع "${prj.title.ar}".`
                              )
                            }
                            className="inline-flex items-center gap-1.5 bg-ink px-3.5 py-1.5 text-xs text-bg hover:bg-sage"
                          >
                            <Save className="h-3.5 w-3.5" />
                            <span>حفظ المشروع</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                title: `هل أنت متأكد من حذف مشروع "${prj.title.ar}"؟`,
                                onConfirm: async () => {
                                  await deleteCollectionItem("projects", prj.id);
                                  setData((d) => ({
                                    ...d,
                                    projects: d.projects.filter((x) => x.id !== prj.id),
                                  }));
                                  notify("ok", "تم حذف المشروع.");
                                },
                              })
                            }
                            className="inline-flex items-center gap-1 border border-red-700/40 px-3 py-1.5 text-xs text-red-800 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>حذف</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-4">
                        <div>
                          <label className="text-xs text-ink">Slug</label>
                          <input
                            type="text"
                            dir="ltr"
                            value={prj.slug}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                projects: d.projects.map((p) =>
                                  p.id === prj.id ? { ...p, slug: e.target.value } : p
                                ),
                              }))
                            }
                            className="mt-1 w-full border border-hairline bg-bg px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-ink">الرمز (Code)</label>
                          <input
                            type="text"
                            dir="ltr"
                            value={prj.code}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                projects: d.projects.map((p) =>
                                  p.id === prj.id ? { ...p, code: e.target.value } : p
                                ),
                              }))
                            }
                            className="mt-1 w-full border border-hairline bg-bg px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-ink">السنة</label>
                          <input
                            type="text"
                            dir="ltr"
                            value={prj.year}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                projects: d.projects.map((p) =>
                                  p.id === prj.id ? { ...p, year: e.target.value } : p
                                ),
                              }))
                            }
                            className="mt-1 w-full border border-hairline bg-bg px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-ink">التصنيف</label>
                          <select
                            value={prj.categorySlug}
                            onChange={(e) => {
                              const cat = data.projectCategories.find(
                                (c) => c.slug === e.target.value
                              );
                              setData((d) => ({
                                ...d,
                                projects: d.projects.map((p) =>
                                  p.id === prj.id
                                    ? {
                                        ...p,
                                        categorySlug: e.target.value,
                                        categoryLabel: cat ? cat.name : p.categoryLabel,
                                      }
                                    : p
                                ),
                              }));
                            }}
                            className="mt-1 w-full border border-hairline bg-bg px-3 py-2 text-xs"
                          >
                            {data.projectCategories.map((c) => (
                              <option key={c.id} value={c.slug}>
                                {c.name.ar}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-6">
                        <label className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={prj.visible !== false}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                projects: d.projects.map((p) =>
                                  p.id === prj.id ? { ...p, visible: e.target.checked } : p
                                ),
                              }))
                            }
                          />
                          <span>ظاهر بالموقع</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs">
                          <span>الترتيب:</span>
                          <input
                            type="number"
                            value={prj.order}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                projects: d.projects.map((p) =>
                                  p.id === prj.id ? { ...p, order: Number(e.target.value) } : p
                                ),
                              }))
                            }
                            className="w-16 border border-hairline bg-bg px-2 py-1 text-xs"
                          />
                        </label>
                        <label className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={prj.featured}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                projects: d.projects.map((p) =>
                                  p.id === prj.id ? { ...p, featured: e.target.checked } : p
                                ),
                              }))
                            }
                          />
                          <span>مشروع مختار بالصفحة الرئيسية</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={prj.heroShowcase}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                projects: d.projects.map((p) =>
                                  p.id === prj.id ? { ...p, heroShowcase: e.target.checked } : p
                                ),
                              }))
                            }
                          />
                          <span>عرض في شريط المقدمة التفاعلي (Hero)</span>
                        </label>
                      </div>

                      <BilingualField
                        label="اسم المشروع"
                        value={prj.title}
                        onChange={(v) =>
                          setData((d) => ({
                            ...d,
                            projects: d.projects.map((p) => (p.id === prj.id ? { ...p, title: v } : p)),
                          }))
                        }
                      />
                      <BilingualField
                        label="الموقع"
                        value={prj.location}
                        onChange={(v) =>
                          setData((d) => ({
                            ...d,
                            projects: d.projects.map((p) =>
                              p.id === prj.id ? { ...p, location: v } : p
                            ),
                          }))
                        }
                      />
                      <BilingualField
                        label="نبذة المشروع"
                        multiline
                        rows={2}
                        value={prj.summary}
                        onChange={(v) =>
                          setData((d) => ({
                            ...d,
                            projects: d.projects.map((p) =>
                              p.id === prj.id ? { ...p, summary: v } : p
                            ),
                          }))
                        }
                      />
                      <ImageUploadField
                        label="صورة الغلاف الرئيسية للمشروع"
                        value={prj.coverImage}
                        folder="projects"
                        onChange={(url) =>
                          setData((d) => ({
                            ...d,
                            projects: d.projects.map((p) =>
                              p.id === prj.id ? { ...p, coverImage: url } : p
                            ),
                          }))
                        }
                      />
                    </div>
                  ))}
                </section>
              )}

              {/* SETTINGS SUB-TABS WRAPPER */}
              {activeTab === "settings" && (
                <div className="flex flex-wrap gap-2 border border-hairline bg-surface-soft p-2">
                  {(
                    [
                      { id: "contact", label: t.settingsTabs.contact },
                      { id: "stats", label: t.settingsTabs.stats },
                      { id: "seo", label: t.settingsTabs.seo },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSettingsTab(st.id)}
                      className={`px-4 py-2 text-xs font-medium transition-colors ${
                        settingsTab === st.id
                          ? "bg-ink text-bg"
                          : "text-ink-body hover:bg-bg hover:text-ink"
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              )}

              {/* 5. STATS & PRINCIPLES */}
              {activeTab === "settings" && settingsTab === "stats" && (
                <section className="space-y-6 border border-hairline bg-surface p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <h2 className="text-lg font-medium">الإحصائيات ومبادئ المنهجية</h2>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        runAction(async () => {
                          await Promise.all([
                            ...data.stats.map((st) => upsertCollectionItem("stats", st)),
                            ...data.principles.map((pr) => upsertCollectionItem("principles", pr)),
                          ]);
                        }, "تم حفظ الأرقام ومبادئ المنهجية.")
                      }
                      className="inline-flex items-center gap-2 bg-ink px-5 py-2 text-xs text-bg hover:bg-sage"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>حفظ الكل</span>
                    </button>
                  </div>

                  <p className="text-xs text-muted">
                    اترك الحقل الرقمي فارغاً لعرض الرمز الافتراضي القابل للتعديل دون إظهار أرقام غير موثقة.
                  </p>

                  <div className="space-y-3">
                    {data.stats.map((st) => (
                      <div key={st.id} className="space-y-3 border border-hairline bg-bg p-4">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="text-xs text-ink">القيمة الرقمية الحقيقية (اختياري)</label>
                            <input
                              type="number"
                              value={st.numericValue ?? ""}
                              onChange={(e) => {
                                const val = e.target.value === "" ? null : Number(e.target.value);
                                setData((d) => ({
                                  ...d,
                                  stats: d.stats.map((x) =>
                                    x.id === st.id ? { ...x, numericValue: val } : x
                                  ),
                                }));
                              }}
                              className="mt-1 w-full border border-hairline bg-surface px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-ink">اللاحقة (مثل +)</label>
                            <input
                              type="text"
                              dir="ltr"
                              value={st.suffix}
                              onChange={(e) =>
                                setData((d) => ({
                                  ...d,
                                  stats: d.stats.map((x) =>
                                    x.id === st.id ? { ...x, suffix: e.target.value } : x
                                  ),
                                }))
                              }
                              className="mt-1 w-full border border-hairline bg-surface px-3 py-2 text-xs"
                            />
                          </div>
                        </div>
                        <BilingualField
                          label="عنوان المؤشر"
                          value={st.label}
                          onChange={(v) =>
                            setData((d) => ({
                              ...d,
                              stats: d.stats.map((x) => (x.id === st.id ? { ...x, label: v } : x)),
                            }))
                          }
                        />
                      </div>
                    ))}
                  </div>

                  <h3 className="pt-4 font-mono text-xs text-sage">المبادئ الأربعة (منهجية تصنع الفرق)</h3>
                  <div className="space-y-3">
                    {data.principles.map((pr, idx) => (
                      <div key={pr.id} className="space-y-3 border border-hairline bg-bg p-4">
                        <p className="font-mono text-xs text-sage">0{idx + 1}</p>
                        <BilingualField
                          label="عنوان المبدأ"
                          value={pr.title}
                          onChange={(v) =>
                            setData((d) => ({
                              ...d,
                              principles: d.principles.map((x) =>
                                x.id === pr.id ? { ...x, title: v } : x
                              ),
                            }))
                          }
                        />
                        <BilingualField
                          label="الوصف"
                          multiline
                          rows={2}
                          value={pr.description}
                          onChange={(v) =>
                            setData((d) => ({
                              ...d,
                              principles: d.principles.map((x) =>
                                x.id === pr.id ? { ...x, description: v } : x
                              ),
                            }))
                          }
                        />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* 6. TEAM */}
              {activeTab === "team" && (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 border border-hairline bg-surface p-5">
                    <h2 className="text-lg font-medium">إدارة فريق العمل</h2>
                    <button
                      type="button"
                      onClick={addNewMember}
                      className="inline-flex items-center gap-2 bg-ink px-4 py-2 text-xs text-bg hover:bg-sage"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>إضافة عضو فريق</span>
                    </button>
                  </div>

                  {data.team.map((tm) => (
                    <div key={tm.id} className="space-y-4 border border-hairline bg-surface p-5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-xs text-sage">{tm.name.ar}</span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              runAction(
                                () => upsertCollectionItem("team", { ...tm, isPlaceholder: false }),
                                "تم حفظ بيانات عضو الفريق."
                              )
                            }
                            className="inline-flex items-center gap-1.5 bg-ink px-3.5 py-1.5 text-xs text-bg hover:bg-sage"
                          >
                            <Save className="h-3.5 w-3.5" />
                            <span>حفظ</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                title: `حذف "${tm.name.ar}" من فريق العمل؟`,
                                onConfirm: async () => {
                                  await deleteCollectionItem("team", tm.id);
                                  setData((d) => ({
                                    ...d,
                                    team: d.team.filter((x) => x.id !== tm.id),
                                  }));
                                  notify("ok", "تم حذف العضو.");
                                },
                              })
                            }
                            className="border border-red-700/40 px-3 py-1.5 text-xs text-red-800"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-6">
                        <label className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={tm.visible !== false}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                team: d.team.map((x) =>
                                  x.id === tm.id ? { ...x, visible: e.target.checked } : x
                                ),
                              }))
                            }
                          />
                          <span>ظاهر بالموقع</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs">
                          <span>الترتيب:</span>
                          <input
                            type="number"
                            value={tm.order}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                team: d.team.map((x) =>
                                  x.id === tm.id ? { ...x, order: Number(e.target.value) } : x
                                ),
                              }))
                            }
                            className="w-16 border border-hairline bg-bg px-2 py-1 text-xs"
                          />
                        </label>
                      </div>

                      <BilingualField
                        label="الاسم"
                        value={tm.name}
                        onChange={(v) =>
                          setData((d) => ({
                            ...d,
                            team: d.team.map((x) => (x.id === tm.id ? { ...x, name: v } : x)),
                          }))
                        }
                      />
                      <BilingualField
                        label="المنصب"
                        value={tm.position}
                        onChange={(v) =>
                          setData((d) => ({
                            ...d,
                            team: d.team.map((x) => (x.id === tm.id ? { ...x, position: v } : x)),
                          }))
                        }
                      />
                      <BilingualField
                        label="النبذة التعريفية"
                        multiline
                        rows={2}
                        value={tm.bio}
                        onChange={(v) =>
                          setData((d) => ({
                            ...d,
                            team: d.team.map((x) => (x.id === tm.id ? { ...x, bio: v } : x)),
                          }))
                        }
                      />
                      <ImageUploadField
                        label="الصورة الشخصية"
                        value={tm.imageUrl}
                        folder="team"
                        onChange={(url) =>
                          setData((d) => ({
                            ...d,
                            team: d.team.map((x) => (x.id === tm.id ? { ...x, imageUrl: url } : x)),
                          }))
                        }
                      />
                    </div>
                  ))}
                </section>
              )}

              {/* 7. PARTNERS */}
              {activeTab === "partners" && (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 border border-hairline bg-surface p-5">
                    <h2 className="text-lg font-medium">إدارة شعارات العملاء والشركاء</h2>
                    <button
                      type="button"
                      onClick={addNewPartner}
                      className="inline-flex items-center gap-2 bg-ink px-4 py-2 text-xs text-bg hover:bg-sage"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>إضافة شريك</span>
                    </button>
                  </div>

                  {data.partners.map((pt) => (
                    <div key={pt.id} className="space-y-4 border border-hairline bg-surface p-5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-sage">{pt.name.ar}</span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              runAction(
                                () => upsertCollectionItem("partners", { ...pt, isPlaceholder: false }),
                                "تم حفظ الشريك."
                              )
                            }
                            className="bg-ink px-3.5 py-1.5 text-xs text-bg hover:bg-sage"
                          >
                            حفظ
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                title: `حذف الشريك "${pt.name.ar}"؟`,
                                onConfirm: async () => {
                                  await deleteCollectionItem("partners", pt.id);
                                  setData((d) => ({
                                    ...d,
                                    partners: d.partners.filter((x) => x.id !== pt.id),
                                  }));
                                  notify("ok", "تم الحذف.");
                                },
                              })
                            }
                            className="border border-red-700/40 px-3 py-1.5 text-xs text-red-800"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-6">
                        <label className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={pt.visible !== false}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                partners: d.partners.map((x) =>
                                  x.id === pt.id ? { ...x, visible: e.target.checked } : x
                                ),
                              }))
                            }
                          />
                          <span>ظاهر بالموقع</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs">
                          <span>الترتيب:</span>
                          <input
                            type="number"
                            value={pt.order}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                partners: d.partners.map((x) =>
                                  x.id === pt.id ? { ...x, order: Number(e.target.value) } : x
                                ),
                              }))
                            }
                            className="w-16 border border-hairline bg-bg px-2 py-1 text-xs"
                          />
                        </label>
                      </div>

                      <BilingualField
                        label="اسم الشريك / الجهة"
                        value={pt.name}
                        onChange={(v) =>
                          setData((d) => ({
                            ...d,
                            partners: d.partners.map((x) => (x.id === pt.id ? { ...x, name: v } : x)),
                          }))
                        }
                      />
                      <ImageUploadField
                        label="شعار الشريك"
                        value={pt.logoUrl}
                        folder="partners"
                        onChange={(url) =>
                          setData((d) => ({
                            ...d,
                            partners: d.partners.map((x) =>
                              x.id === pt.id ? { ...x, logoUrl: url } : x
                            ),
                          }))
                        }
                      />
                    </div>
                  ))}
                </section>
              )}

              {/* 8. ARTICLES / INSIGHTS */}
              {activeTab === "articles" && (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 border border-hairline bg-surface p-5">
                    <h2 className="text-lg font-medium">إدارة المقالات والرؤى</h2>
                    <button
                      type="button"
                      onClick={addNewArticle}
                      className="inline-flex items-center gap-2 bg-ink px-4 py-2 text-xs text-bg hover:bg-sage"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>مقال جديد</span>
                    </button>
                  </div>

                  {data.articles.map((art) => (
                    <div key={art.id} className="space-y-4 border border-hairline bg-surface p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="font-mono text-xs text-sage">{art.slug}</span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              runAction(
                                () => upsertCollectionItem("articles", art),
                                `تم حفظ المقال "${art.title.ar}".`
                              )
                            }
                            className="bg-ink px-3.5 py-1.5 text-xs text-bg hover:bg-sage"
                          >
                            حفظ ونشر
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                title: `حذف المقال "${art.title.ar}"؟`,
                                onConfirm: async () => {
                                  await deleteCollectionItem("articles", art.id);
                                  setData((d) => ({
                                    ...d,
                                    articles: d.articles.filter((x) => x.id !== art.id),
                                  }));
                                  notify("ok", "تم حذف المقال.");
                                },
                              })
                            }
                            className="border border-red-700/40 px-3 py-1.5 text-xs text-red-800"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <input
                          type="text"
                          dir="ltr"
                          value={art.slug}
                          onChange={(e) =>
                            setData((d) => ({
                              ...d,
                              articles: d.articles.map((a) =>
                                a.id === art.id ? { ...a, slug: e.target.value } : a
                              ),
                            }))
                          }
                          placeholder="slug"
                          className="border border-hairline bg-bg px-3 py-2 text-xs"
                        />
                        <input
                          type="date"
                          dir="ltr"
                          value={art.publishedAt}
                          onChange={(e) =>
                            setData((d) => ({
                              ...d,
                              articles: d.articles.map((a) =>
                                a.id === art.id ? { ...a, publishedAt: e.target.value } : a
                              ),
                            }))
                          }
                          className="border border-hairline bg-bg px-3 py-2 text-xs"
                        />
                        <label className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={art.published}
                            onChange={(e) =>
                              setData((d) => ({
                                ...d,
                                articles: d.articles.map((a) =>
                                  a.id === art.id ? { ...a, published: e.target.checked } : a
                                ),
                              }))
                            }
                          />
                          <span>منشور</span>
                        </label>
                      </div>

                      <BilingualField
                        label="التصنيف"
                        value={art.category}
                        onChange={(v) =>
                          setData((d) => ({
                            ...d,
                            articles: d.articles.map((a) =>
                              a.id === art.id ? { ...a, category: v } : a
                            ),
                          }))
                        }
                      />
                      <BilingualField
                        label="العنوان"
                        value={art.title}
                        onChange={(v) =>
                          setData((d) => ({
                            ...d,
                            articles: d.articles.map((a) =>
                              a.id === art.id ? { ...a, title: v } : a
                            ),
                          }))
                        }
                      />
                      <BilingualField
                        label="المقتطف"
                        multiline
                        rows={2}
                        value={art.excerpt}
                        onChange={(v) =>
                          setData((d) => ({
                            ...d,
                            articles: d.articles.map((a) =>
                              a.id === art.id ? { ...a, excerpt: v } : a
                            ),
                          }))
                        }
                      />
                      <BilingualField
                        label="محتوى المقال"
                        multiline
                        rows={5}
                        value={art.content}
                        onChange={(v) =>
                          setData((d) => ({
                            ...d,
                            articles: d.articles.map((a) =>
                              a.id === art.id ? { ...a, content: v } : a
                            ),
                          }))
                        }
                      />
                      <ImageUploadField
                        label="صورة غلاف المقال"
                        value={art.coverImage}
                        folder="articles"
                        onChange={(url) =>
                          setData((d) => ({
                            ...d,
                            articles: d.articles.map((a) =>
                              a.id === art.id ? { ...a, coverImage: url } : a
                            ),
                          }))
                        }
                      />
                    </div>
                  ))}
                </section>
              )}

              {/* 9. CONTACT INFO */}
              {activeTab === "settings" && settingsTab === "contact" && (
                <section className="space-y-4 border border-hairline bg-surface p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-medium">تعديل بيانات التواصل</h2>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        runAction(
                          () => saveSiteContentDoc("contact", data.contact),
                          "تم حفظ بيانات التواصل."
                        )
                      }
                      className="inline-flex items-center gap-2 bg-ink px-5 py-2 text-xs text-bg hover:bg-sage"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>حفظ</span>
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-medium">البريد الإلكتروني</label>
                      <input
                        type="email"
                        dir="ltr"
                        value={data.contact.email}
                        onChange={(e) =>
                          setData((d) => ({
                            ...d,
                            contact: { ...d.contact, email: e.target.value },
                          }))
                        }
                        className="mt-1 w-full border border-hairline bg-bg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium">رقم الهاتف</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={data.contact.phone}
                        onChange={(e) =>
                          setData((d) => ({
                            ...d,
                            contact: { ...d.contact, phone: e.target.value },
                          }))
                        }
                        className="mt-1 w-full border border-hairline bg-bg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium">رقم الواتساب (بالصيغة الدولية بدون +)</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={data.contact.whatsapp}
                        onChange={(e) =>
                          setData((d) => ({
                            ...d,
                            contact: { ...d.contact, whatsapp: e.target.value },
                          }))
                        }
                        className="mt-1 w-full border border-hairline bg-bg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium">رابط خرائط جوجل</label>
                      <input
                        type="url"
                        dir="ltr"
                        value={data.contact.mapsUrl}
                        onChange={(e) =>
                          setData((d) => ({
                            ...d,
                            contact: { ...d.contact, mapsUrl: e.target.value },
                          }))
                        }
                        className="mt-1 w-full border border-hairline bg-bg px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <BilingualField
                    label="عنوان المكتب"
                    value={data.contact.address}
                    onChange={(v) =>
                      setData((d) => ({ ...d, contact: { ...d.contact, address: v } }))
                    }
                  />
                  <BilingualField
                    label="ساعات العمل"
                    value={data.contact.workingHours}
                    onChange={(v) =>
                      setData((d) => ({ ...d, contact: { ...d.contact, workingHours: v } }))
                    }
                  />

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="text-xs font-medium">LinkedIn URL</label>
                      <input
                        type="url"
                        dir="ltr"
                        value={data.contact.socialLinks.linkedin || ""}
                        onChange={(e) =>
                          setData((d) => ({
                            ...d,
                            contact: {
                              ...d.contact,
                              socialLinks: { ...d.contact.socialLinks, linkedin: e.target.value },
                            },
                          }))
                        }
                        className="mt-1 w-full border border-hairline bg-bg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium">Instagram URL</label>
                      <input
                        type="url"
                        dir="ltr"
                        value={data.contact.socialLinks.instagram || ""}
                        onChange={(e) =>
                          setData((d) => ({
                            ...d,
                            contact: {
                              ...d.contact,
                              socialLinks: { ...d.contact.socialLinks, instagram: e.target.value },
                            },
                          }))
                        }
                        className="mt-1 w-full border border-hairline bg-bg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium">X (Twitter) URL</label>
                      <input
                        type="url"
                        dir="ltr"
                        value={data.contact.socialLinks.x || ""}
                        onChange={(e) =>
                          setData((d) => ({
                            ...d,
                            contact: {
                              ...d.contact,
                              socialLinks: { ...d.contact.socialLinks, x: e.target.value },
                            },
                          }))
                        }
                        className="mt-1 w-full border border-hairline bg-bg px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </section>
              )}

              {/* 11. SEO */}
              {activeTab === "settings" && settingsTab === "seo" && (
                <section className="space-y-4 border border-hairline bg-surface p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-medium">إعدادات SEO والبيانات الوصفية</h2>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        runAction(
                          () => saveSiteContentDoc("seo", data.seo),
                          "تم حفظ إعدادات SEO."
                        )
                      }
                      className="inline-flex items-center gap-2 bg-ink px-5 py-2 text-xs text-bg hover:bg-sage"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>حفظ</span>
                    </button>
                  </div>

                  <BilingualField
                    label="عنوان الصفحة الرئيسية (Meta Title)"
                    value={data.seo.homeTitle}
                    onChange={(v) => setData((d) => ({ ...d, seo: { ...d.seo, homeTitle: v } }))}
                  />
                  <BilingualField
                    label="الوصف التعريفي (Meta Description)"
                    multiline
                    rows={3}
                    value={data.seo.homeDescription}
                    onChange={(v) =>
                      setData((d) => ({ ...d, seo: { ...d.seo, homeDescription: v } }))
                    }
                  />
                  <ImageUploadField
                    label="صورة المشاركة الاجتماعية (Open Graph)"
                    value={data.seo.ogImage}
                    folder="general"
                    onChange={(url) => setData((d) => ({ ...d, seo: { ...d.seo, ogImage: url } }))}
                  />
                </section>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Confirmation Modal Before Deletion */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-scrim/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md border border-hairline bg-bg p-6">
            <h3 className="text-base font-medium text-ink">تأكيد الحذف</h3>
            <p className="mt-3 text-sm text-ink-body">{confirmDelete.title}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="border border-hairline px-4 py-2 text-xs text-ink hover:border-ink"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmDelete.onConfirm;
                  setConfirmDelete(null);
                  await fn();
                }}
                className="bg-red-800 px-4 py-2 text-xs text-white hover:bg-red-900"
              >
                تأكيد الحذف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
