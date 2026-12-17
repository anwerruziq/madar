import type { LocalizedText, ProjectCategory, ProjectItem } from "@/types/cms";

/** Normalize only for matching; preserve the stored slug and labels as entered. */
export function normalizeProjectCategorySlug(value: string | null | undefined): string {
  return (value ?? "")
    .trim()
    .toLocaleLowerCase("en-US")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");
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
