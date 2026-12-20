import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/server/verify-admin";
import {
  buildSupabasePublicUrl,
  getSupabaseSecretKey,
  getSupabaseUrl,
  isAllowedSupabaseImageType,
  sanitizeStorageFileName,
  SUPABASE_STORAGE_BUCKET,
  SUPABASE_STORAGE_FOLDERS,
  SUPABASE_STORAGE_MAX_BYTES,
  type SupabaseStorageFolder,
} from "@/lib/server/supabase-storage";

export const runtime = "nodejs";

function isStorageFolder(value: FormDataEntryValue | null): value is SupabaseStorageFolder {
  return typeof value === "string" && (SUPABASE_STORAGE_FOLDERS as readonly string[]).includes(value);
}

export async function POST(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabaseUrl = getSupabaseUrl();
  const secretKey = getSupabaseSecretKey();
  if (!supabaseUrl || !secretKey) {
    return NextResponse.json({ error: "SUPABASE_NOT_CONFIGURED" }, { status: 503 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "INVALID_MULTIPART_REQUEST" }, { status: 400 });
  }

  const folder = formData.get("folder");
  const file = formData.get("file");
  if (!isStorageFolder(folder) || !(file instanceof File)) {
    return NextResponse.json({ error: "INVALID_UPLOAD" }, { status: 400 });
  }
  if (!isAllowedSupabaseImageType(file.type, file.name)) {
    return NextResponse.json({ error: "UNSUPPORTED_IMAGE_TYPE" }, { status: 415 });
  }
  if (file.size <= 0 || file.size > SUPABASE_STORAGE_MAX_BYTES) {
    return NextResponse.json({ error: "IMAGE_TOO_LARGE" }, { status: 413 });
  }

  const storagePath = `madarec/${folder}/${Date.now()}-${crypto.randomUUID()}-${sanitizeStorageFileName(file.name)}`;
  const uploadResponse = await fetch(
    `${supabaseUrl}/storage/v1/object/${SUPABASE_STORAGE_BUCKET}/${storagePath
      .split("/")
      .map(encodeURIComponent)
      .join("/")}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        apikey: secretKey,
        "Content-Type": file.type,
        "x-upsert": "false",
      },
      body: await file.arrayBuffer(),
      cache: "no-store",
    }
  ).catch(() => null);

  if (!uploadResponse?.ok) {
    return NextResponse.json({ error: "SUPABASE_UPLOAD_FAILED" }, { status: 502 });
  }

  return NextResponse.json({ url: buildSupabasePublicUrl(storagePath) }, { status: 201 });
}
