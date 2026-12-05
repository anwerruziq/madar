"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  FolderKanban,
  BarChart3,
  Compass,
  Users,
  Building2,
  Newspaper,
  PhoneCall,
  Search,
  LogOut,
  Plus,
  Trash2,
  Save,
  Database,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type {
  ArticleItem,
  ContactSubmission,
  PartnerItem,
  ProjectCategory,
  ProjectItem,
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
import { BilingualField } from "./BilingualField";
import { ImageUploadField } from "./ImageUploadField";
import { MadarecLogo } from "@/components/layout/Header";

type TabId =
  | "overview"
  | "content"
  | "services"
  | "projects"
  | "stats"
  | "team"
  | "partners"
  | "articles"
  | "contact"
  | "submissions"
  | "seo";

interface AdminDashboardProps {
  userEmail: string;
  onLogout: () => Promise<void>;
}

export function AdminDashboard({ userEmail, onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [data, setData] = useState<SiteData>(defaultSiteData);
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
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

  const tabs: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "overview", label: "نظرة عامة", icon: LayoutDashboard },
    { id: "content", label: "محتوى الموقع (AR/EN)", icon: FileText },
    { id: "services", label: "الخدمات", icon: Briefcase },
    { id: "projects", label: "المشاريع والتصنيفات", icon: FolderKanban },
    { id: "stats", label: "الأرقام والمنهجية", icon: BarChart3 },
    { id: "team", label: "فريق العمل", icon: Users },
    { id: "partners", label: "العملاء والشركاء", icon: Building2 },
    { id: "articles", label: "الرؤى والمقالات", icon: Newspaper },
    { id: "contact", label: "بيانات التواصل", icon: Compass },
    { id: "submissions", label: `الرسائل (${submissions.filter((s) => s.status === "new").length})`, icon: PhoneCall },
    { id: "seo", label: "إعدادات SEO", icon: Search },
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

  return (
    <div className="min-h-screen bg-bg text-ink">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 border-b border-hairline bg-bg/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <MadarecLogo className="h-8 w-8" />
            <div>
              <span className="font-mono text-xs font-semibold tracking-[0.14em]">MADAREC ADMIN</span>
              <p className="text-[0.7rem] text-muted">{userEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/ar"
              target="_blank"
              className="inline-flex items-center gap-1.5 border border-hairline px-3 py-1.5 text-xs text-ink transition-colors hover:border-ink"
            >
              <span>معاينة الموقع</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 bg-ink px-3.5 py-1.5 text-xs text-bg transition-colors hover:bg-sage"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      {/* Feedback Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 end-5 z-50 flex items-center gap-2.5 border px-4 py-3 text-xs shadow-sm ${
            toast.type === "ok"
              ? "border-sage bg-ink text-bg"
              : "border-red-700 bg-red-50 text-red-900"
          }`}
        >
          {toast.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 text-sage" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12">
        {/* Sidebar Tabs */}
        <aside className="lg:col-span-3">
          <nav className="flex gap-1 overflow-x-auto border border-hairline bg-surface p-2 lg:flex-col">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex shrink-0 items-center gap-2.5 px-3 py-2.5 text-xs font-medium transition-colors ${
                    active ? "bg-ink text-bg" : "text-ink-body hover:bg-bg hover:text-ink"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content Workspace */}
        <main className="min-w-0 lg:col-span-9">
          {loading ? (
            <div className="border border-hairline bg-surface p-10 text-center text-sm text-muted">
              جاري تحميل بيانات لوحة التحكم...
            </div>
          ) : (
            <div className="space-y-6">
              {/* 1. OVERVIEW */}
              {activeTab === "overview" && (
                <section className="space-y-6">
                  <div className="border border-hairline bg-surface p-6">
                    <h1 className="text-xl font-medium text-ink">نظرة عامة على الموقع</h1>
                    <p className="mt-2 text-sm text-ink-body">
                      أدر محتوى موقع MADAREC باللغتين العربية والإنجليزية، وارفع الصور إلى Firebase Storage،
                      وتابع طلبات المشاريع الواردة بأمان.
                    </p>

                    <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                      <div className="border border-hairline bg-bg p-4">
                        <p className="font-mono text-xs text-sage">المشاريع</p>
                        <p className="mt-2 font-mono text-2xl text-ink">{data.projects.length}</p>
                      </div>
                      <div className="border border-hairline bg-bg p-4">
                        <p className="font-mono text-xs text-sage">الخدمات</p>
                        <p className="mt-2 font-mono text-2xl text-ink">{data.services.length}</p>
                      </div>
                      <div className="border border-hairline bg-bg p-4">
                        <p className="font-mono text-xs text-sage">المقالات</p>
                        <p className="mt-2 font-mono text-2xl text-ink">{data.articles.length}</p>
                      </div>
                      <div className="border border-hairline bg-bg p-4">
                        <p className="font-mono text-xs text-sage">طلبات جديدة</p>
                        <p className="mt-2 font-mono text-2xl text-ink">
                          {submissions.filter((s) => s.status === "new").length}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3 border-t border-hairline pt-6">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() =>
                          runAction(
                            () => seedInitialContentToFirestore(data),
                            "تمت مزامنة وحفظ كافة البيانات الحالية إلى Firestore بنجاح."
                          )
                        }
                        className="inline-flex items-center gap-2 bg-ink px-5 py-2.5 text-xs font-medium text-bg transition-colors hover:bg-sage disabled:opacity-50"
                      >
                        <Database className="h-4 w-4" aria-hidden="true" />
                        <span>مزامنة / تهيئة البيانات في Firestore</span>
                      </button>
                    </div>
                  </div>
                </section>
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

              {/* 4. PROJECTS & CATEGORIES */}
              {activeTab === "projects" && (
                <section className="space-y-6">
                  {/* Categories Management */}
                  <div className="space-y-4 border border-hairline bg-surface p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-lg font-medium">تصنيفات المشاريع</h2>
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
                            className="border border-hairline bg-surface px-3 py-1.5 text-xs"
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
                            className="border border-hairline bg-surface px-3 py-1.5 text-xs"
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
                            className="border border-hairline bg-surface px-3 py-1.5 text-xs"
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
                              className="bg-ink px-3 py-1.5 text-xs text-bg hover:bg-sage"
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
                  </div>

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

              {/* 5. STATS & PRINCIPLES */}
              {activeTab === "stats" && (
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
              {activeTab === "contact" && (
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

              {/* 10. SUBMISSIONS */}
              {activeTab === "submissions" && (
                <section className="space-y-4">
                  <div className="border border-hairline bg-surface p-5">
                    <h2 className="text-lg font-medium">رسائل وطلبات المشاريع الواردة</h2>
                  </div>

                  {submissions.length === 0 ? (
                    <div className="border border-hairline bg-surface p-8 text-center text-sm text-muted">
                      لا توجد طلبات مسجلة في Firestore حتى الآن.
                    </div>
                  ) : (
                    submissions.map((sub) => (
                      <div key={sub.id} className="space-y-3 border border-hairline bg-surface p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h3 className="text-base font-medium text-ink" dir="ltr">
                              {sub.phone}
                            </h3>
                            <p className="font-mono text-xs text-muted" dir="ltr">
                              {[sub.fullName, sub.email, sub.createdAt.slice(0, 10)]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          </div>
                          <select
                            value={sub.status}
                            onChange={async (e) => {
                              const nextStatus = e.target.value as ContactSubmission["status"];
                              if (!sub.id) return;
                              await updateSubmissionStatus(sub.id, nextStatus);
                              setSubmissions((list) =>
                                list.map((x) =>
                                  x.id === sub.id ? { ...x, status: nextStatus } : x
                                )
                              );
                              notify("ok", "تم تحديث حالة الطلب.");
                            }}
                            className="border border-hairline bg-bg px-3 py-1.5 text-xs"
                          >
                            <option value="new">جديد</option>
                            <option value="reviewed">تمت المراجعة</option>
                            <option value="archived">مؤرشف</option>
                          </select>
                        </div>
                        {(sub.service || sub.projectLocation) && (
                          <p className="text-xs text-sage">
                            {[
                              sub.service ? `الخدمة: ${sub.service}` : "",
                              sub.projectLocation ? `الموقع: ${sub.projectLocation}` : "",
                            ]
                              .filter(Boolean)
                              .join(" | ")}
                          </p>
                        )}
                        {sub.projectDescription && (
                          <p className="border-t border-hairline pt-3 text-sm leading-relaxed text-ink-body">
                            {sub.projectDescription}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </section>
              )}

              {/* 11. SEO */}
              {activeTab === "seo" && (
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
