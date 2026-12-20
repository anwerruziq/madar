import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { ensureFirebaseApp, isFirebaseConfigured } from "./config";
import { defaultSiteData } from "@/lib/data/defaults";
import { canonicalProjectCategory, canonicalProjectSlug, PROJECT_CATEGORIES } from "@/lib/data/projectCategories";
import type {
  SiteData,
  HeroContent,
  AboutContent,
  SectionCopy,
  ContactInfo,
  SeoSettings,
  ServiceItem,
  QuickServiceItem,
  ProjectItem,
  PrincipleItem,
  TeamMember,
  PartnerItem,
  ArticleItem,
  ContactSubmission,
} from "@/types/cms";

function normalizeProjects(projects: ProjectItem[]): ProjectItem[] {
  return projects.flatMap((project) => {
    const categorySlug = canonicalProjectSlug(project.categorySlug);
    const category = canonicalProjectCategory(categorySlug);
    if (!category) return [];
    const isLegacySurveyProject =
      project.categorySlug === "surveying" ||
      project.slug.includes("surveying") ||
      /surveying|مساح/i.test(`${project.title.ar} ${project.title.en}`);
    return [
      {
        ...project,
        ...(isLegacySurveyProject
          ? {
              title: { ar: "مشروع نادك — وادي الدواسر", en: "NADEC Project — Wadi Al-Dawasir" },
              year: "",
              area: { ar: "", en: "" },
              summary: {
                ar: "مشروع لصالح الشركة الوطنية للتنمية الزراعية (نادك) في وادي الدواسر.",
                en: "Project for the National Agricultural Development Company (NADEC) in Wadi Al-Dawasir.",
              },
              challenge: { ar: "", en: "" },
              solution: { ar: "", en: "" },
              disciplines: [],
            }
          : {}),
        categorySlug,
        categoryLabel: category.name,
      },
    ];
  });
}

async function getDbAsync() {
  const app = await ensureFirebaseApp();
  if (!app) return null;
  return getFirestore(app);
}

async function safeGetDoc<T>(col: string, id: string, fallback: T): Promise<T> {
  const db = await getDbAsync();
  if (!db) return fallback;
  try {
    const snap = await getDoc(doc(db, col, id));
    if (snap.exists()) {
      return { ...fallback, ...(snap.data() as Partial<T>) };
    }
    return fallback;
  } catch {
    return fallback;
  }
}

async function safeGetCollection<T extends { id: string }>(
  colName: string,
  fallback: T[],
  orderField: string = "order",
  options: { fallbackWhenEmpty?: boolean; fallbackOnError?: boolean } = {}
): Promise<T[]> {
  const db = await getDbAsync();
  if (!db) return fallback;
  try {
    // Sort after reading so legacy category documents without an `id` field
    // (the Firestore document id is authoritative) are not discarded by
    // orderBy("id") and replaced with static defaults.
    const snap = await getDocs(collection(db, colName));
    if (snap.empty) return options.fallbackWhenEmpty === false ? [] : fallback;
    return snap.docs
      .map((d) => ({ ...(d.data() as T), id: d.id }))
      .sort((a, b) => {
        const left = (a as Record<string, unknown>)[orderField];
        const right = (b as Record<string, unknown>)[orderField];
        if (typeof left === "number" && typeof right === "number") return left - right;
        return String(left ?? "").localeCompare(String(right ?? ""), "en", {
          numeric: true,
          sensitivity: "base",
        });
      });
  } catch {
    return options.fallbackOnError === false ? [] : fallback;
  }
}

export async function fetchSiteData(): Promise<SiteData> {
  if (!isFirebaseConfigured()) {
    return {
      ...defaultSiteData,
      projectCategories: PROJECT_CATEGORIES,
      projects: normalizeProjects(defaultSiteData.projects),
      stats: [],
    };
  }

  const [
    hero,
    about,
    sectionCopy,
    contact,
    seo,
    services,
    quickServices,
    projects,
    principles,
    team,
    partners,
    articles,
  ] = await Promise.all([
    safeGetDoc<HeroContent>("siteContent", "hero", defaultSiteData.hero),
    safeGetDoc<AboutContent>("siteContent", "about", defaultSiteData.about),
    safeGetDoc<SectionCopy>("siteContent", "sectionCopy", defaultSiteData.sectionCopy),
    safeGetDoc<ContactInfo>("siteContent", "contact", defaultSiteData.contact),
    safeGetDoc<SeoSettings>("siteContent", "seo", defaultSiteData.seo),
    safeGetCollection<ServiceItem>("services", defaultSiteData.services, "order"),
    safeGetCollection<QuickServiceItem>("quickServices", defaultSiteData.quickServices, "order"),
    safeGetCollection<ProjectItem>("projects", defaultSiteData.projects, "order"),
    safeGetCollection<PrincipleItem>("principles", defaultSiteData.principles, "order"),
    safeGetCollection<TeamMember>("team", defaultSiteData.team, "order"),
    safeGetCollection<PartnerItem>("partners", defaultSiteData.partners, "order"),
    safeGetCollection<ArticleItem>("articles", defaultSiteData.articles, "publishedAt"),
  ]);

  return {
    hero,
    about,
    sectionCopy: {
      ...sectionCopy,
      projectsDescription: defaultSiteData.sectionCopy.projectsDescription,
      footerCopyright: defaultSiteData.sectionCopy.footerCopyright,
    },
    contact,
    seo: { ...seo, homeTitle: defaultSiteData.seo.homeTitle },
    services: services.filter((service) => service.slug !== "surveying-services"),
    quickServices: quickServices.filter(
      (service) => service.id !== "qs-2" && !/surveying|مساح/i.test(`${service.title.ar} ${service.title.en}`)
    ),
    projectCategories: PROJECT_CATEGORIES,
    projects: normalizeProjects(projects),
    stats: [],
    principles,
    team,
    partners,
    articles: [...articles].sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1)),
  };
}

// --- Public Contact Submission ---
export async function submitContactInquiry(
  payload: Omit<ContactSubmission, "id" | "status" | "createdAt">,
  options?: { idempotencyKey?: string }
): Promise<{ savedToFirestore: boolean; emailSent: boolean; id?: string }> {
  const db = await getDbAsync();
  const record: Omit<ContactSubmission, "id"> = {
    ...payload,
    status: "new",
    createdAt: new Date().toISOString(),
  };

  let savedToFirestore = false;
  let firestoreId: string | undefined;

  if (db) {
    const ref = await addDoc(collection(db, "contactSubmissions"), record);
    savedToFirestore = true;
    firestoreId = ref.id;
  } else {
    throw new Error("FIREBASE_NOT_CONFIGURED");
  }

  const res = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...record,
      firestoreId,
      idempotencyKey: options?.idempotencyKey,
    }),
  });

  if (!res.ok) {
    if (savedToFirestore) {
      return { savedToFirestore: true, emailSent: false, id: firestoreId };
    }
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || "EMAIL_DELIVERY_FAILED");
  }

  const apiBody = (await res.json().catch(() => ({}))) as { emailSent?: boolean };

  return { savedToFirestore, emailSent: apiBody.emailSent === true, id: firestoreId };
}

// --- Admin Write Operations (Require Authenticated Admin per Firestore Rules) ---
export async function saveSiteContentDoc<T extends object>(docId: string, data: T): Promise<void> {
  const db = await getDbAsync();
  if (!db) throw new Error("Firebase is not configured.");
  await setDoc(doc(db, "siteContent", docId), data, { merge: true });
}

export async function upsertCollectionItem<T extends { id: string }>(
  colName: string,
  item: T
): Promise<void> {
  const db = await getDbAsync();
  if (!db) throw new Error("Firebase is not configured.");
  await setDoc(doc(db, colName, item.id), item, { merge: true });
}

export async function deleteCollectionItem(colName: string, id: string): Promise<void> {
  const db = await getDbAsync();
  if (!db) throw new Error("Firebase is not configured.");
  await deleteDoc(doc(db, colName, id));
}

export async function fetchContactSubmissions(): Promise<ContactSubmission[]> {
  const db = await getDbAsync();
  if (!db) return [];
  const snap = await getDocs(collection(db, "contactSubmissions"));
  return snap.docs
    .map((d) => ({ ...(d.data() as ContactSubmission), id: d.id }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updateSubmissionStatus(
  id: string,
  status: ContactSubmission["status"]
): Promise<void> {
  const db = await getDbAsync();
  if (!db) throw new Error("Firebase is not configured.");
  await updateDoc(doc(db, "contactSubmissions", id), { status });
}

export async function seedInitialContentToFirestore(data: SiteData): Promise<void> {
  const db = await getDbAsync();
  if (!db) throw new Error("Firebase is not configured.");

  await Promise.all([
    setDoc(doc(db, "siteContent", "hero"), data.hero),
    setDoc(doc(db, "siteContent", "about"), data.about),
    setDoc(doc(db, "siteContent", "sectionCopy"), data.sectionCopy),
    setDoc(doc(db, "siteContent", "contact"), data.contact),
    setDoc(doc(db, "siteContent", "seo"), data.seo),
    ...data.services.map((s) => setDoc(doc(db, "services", s.id), s)),
    ...data.quickServices.map((qs) => setDoc(doc(db, "quickServices", qs.id), qs)),
    ...data.projectCategories.map((c) => setDoc(doc(db, "projectCategories", c.id), c)),
    ...data.projects.map((p) => setDoc(doc(db, "projects", p.id), p)),
    ...data.stats.map((st) => setDoc(doc(db, "stats", st.id), st)),
    ...data.principles.map((pr) => setDoc(doc(db, "principles", pr.id), pr)),
    ...data.team.map((tm) => setDoc(doc(db, "team", tm.id), tm)),
    ...data.partners.map((pt) => setDoc(doc(db, "partners", pt.id), pt)),
    ...data.articles.map((ar) => setDoc(doc(db, "articles", ar.id), ar)),
  ]);
}
