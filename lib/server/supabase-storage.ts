export const SUPABASE_STORAGE_BUCKET = "madarec-project-images";
export const SUPABASE_STORAGE_MAX_BYTES = 10 * 1024 * 1024;

export const SUPABASE_STORAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

const SUPABASE_STORAGE_EXTENSIONS: Record<string, readonly string[]> = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
  "image/avif": ["avif"],
};

export const SUPABASE_STORAGE_FOLDERS = [
  "projects",
  "services",
  "team",
  "partners",
  "articles",
  "general",
] as const;

export type SupabaseStorageFolder = (typeof SUPABASE_STORAGE_FOLDERS)[number];

export function getSupabaseUrl(): string | null {
  const value = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  return value || null;
}

export function getSupabaseSecretKey(): string | null {
  const value = process.env.SUPABASE_SECRET_KEY?.trim();
  return value || null;
}

export function isAllowedSupabaseImageType(mimeType: string, fileName: string): boolean {
  const normalizedMimeType = mimeType.toLowerCase();
  if (!(SUPABASE_STORAGE_MIME_TYPES as readonly string[]).includes(normalizedMimeType)) {
    return false;
  }
  const extension = fileName.split(/[\\/.]/).pop()?.toLowerCase() || "";
  return SUPABASE_STORAGE_EXTENSIONS[normalizedMimeType]?.includes(extension) === true;
}

export function sanitizeStorageFileName(value: string): string {
  const baseName = value.split(/[\\/]/).pop() || "image";
  const sanitized = baseName
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 120);
  return sanitized || "image";
}

export function buildSupabasePublicUrl(storagePath: string): string {
  const baseUrl = getSupabaseUrl();
  if (!baseUrl) throw new Error("SUPABASE_NOT_CONFIGURED");
  const encodedPath = storagePath.split("/").map(encodeURIComponent).join("/");
  return `${baseUrl}/storage/v1/object/public/${SUPABASE_STORAGE_BUCKET}/${encodedPath}`;
}

export function extractSupabaseStoragePath(downloadUrl: string): string | null {
  const baseUrl = getSupabaseUrl();
  if (!baseUrl) return null;

  try {
    const parsed = new URL(downloadUrl);
    const configured = new URL(baseUrl);
    if (parsed.origin !== configured.origin) return null;

    const prefix = `/storage/v1/object/public/${SUPABASE_STORAGE_BUCKET}/`;
    if (!parsed.pathname.startsWith(prefix)) return null;

    const path = decodeURIComponent(parsed.pathname.slice(prefix.length));
    if (!path.startsWith("madarec/") || path.includes("..") || path.includes("\\")) {
      return null;
    }
    return path;
  } catch {
    return null;
  }
}
