import type { LocalizedText, ProjectCategory, ProjectItem } from "@/types/cms";

/** Canonical project taxonomy shared by the public site, admin, and Firestore reads. */
export const PROJECT_CATEGORIES: ProjectCategory[] = [
  { id: "cat-residential", slug: "residential", name: { ar: "سكني", en: "Residential" } },
  { id: "cat-commercial", slug: "commercial", name: { ar: "تجاري وإداري", en: "Commercial & Administrative" } },
  { id: "cat-healthcare", slug: "healthcare", name: { ar: "صحي", en: "Healthcare" } },
  { id: "cat-educational", slug: "educational", name: { ar: "تعليمي", en: "Educational" } },
  { id: "cat-mosques", slug: "mosques", name: { ar: "مساجد", en: "Mosques" } },
  { id: "cat-tourism", slug: "tourism-hospitality", name: { ar: "سياحي وفندقي", en: "Tourism & Hospitality" } },
  { id: "cat-industrial", slug: "industrial-warehouses", name: { ar: "صناعي ومستودعات", en: "Industrial & Warehouses" } },
  { id: "cat-interior", slug: "interior-design", name: { ar: "تصميم داخلي", en: "Interior Design" } },
  { id: "cat-landscape", slug: "landscape-design", name: { ar: "تنسيق المواقع", en: "Landscape Design" } },
  { id: "cat-urban", slug: "urban-planning", name: { ar: "تخطيط عمراني", en: "Urban Planning" } },
  { id: "cat-infrastructure", slug: "infrastructure", name: { ar: "بنية تحتية", en: "Infrastructure" } },
  { id: "cat-sports", slug: "sports-recreation", name: { ar: "رياضي وترفيهي", en: "Sports & Recreation" } },
];

const LEGACY_CATEGORY_MAP: Record<string, string> = {
  religious: "mosques",
  hospitality: "tourism-hospitality",
  industrial: "industrial-warehouses",
  landscape: "landscape-design",
  surveying: "infrastructure",
};

export function canonicalProjectSlug(slug: string): string {
  return LEGACY_CATEGORY_MAP[slug] ?? slug;
}

export function canonicalProjectCategory(slug: string): ProjectCategory | undefined {
  return PROJECT_CATEGORIES.find((category) => category.slug === canonicalProjectSlug(slug));
}

/** Normalize only for matching; preserve the stored slug and labels as entered. */
export function normalizeProjectCategorySlug(value: string | null | undefined): string {
  const normalized = (value ?? "")
    .trim()
    .toLocaleLowerCase("en-US")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");
  return canonicalProjectSlug(normalized);
}

export function findProjectCategory(
  categories: ProjectCategory[],
  slug: string | null | undefined
): ProjectCategory | undefined {
  const normalized = normalizeProjectCategorySlug(slug);
  if (!normalized) return undefined;
  return categories.find(
    (category) => normalizeProjectCategorySlug(category.slug) === normalized
  );
}

export function getProjectCategoryLabel(
  categories: ProjectCategory[],
  project: Pick<ProjectItem, "categorySlug" | "categoryLabel">
): LocalizedText {
  return findProjectCategory(categories, project.categorySlug)?.name ?? {
    ar: "غير مصنف",
    en: "Uncategorized",
  };
}
