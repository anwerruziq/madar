import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/server/verify-admin";
import {
  extractSupabaseStoragePath,
  getSupabaseSecretKey,
  getSupabaseUrl,
  SUPABASE_STORAGE_BUCKET,
} from "@/lib/server/supabase-storage";

export const runtime = "nodejs";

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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });
  }

  const downloadUrl = (body as { url?: unknown } | null)?.url;
  if (typeof downloadUrl !== "string" || downloadUrl.length > 2048) {
    return NextResponse.json({ error: "INVALID_IMAGE_URL" }, { status: 400 });
  }

  const storagePath = extractSupabaseStoragePath(downloadUrl);
  if (!storagePath) {
    return NextResponse.json({ error: "UNSUPPORTED_IMAGE_URL" }, { status: 400 });
  }

  const deleteResponse = await fetch(`${supabaseUrl}/storage/v1/object/${SUPABASE_STORAGE_BUCKET}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      apikey: secretKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prefixes: [storagePath] }),
    cache: "no-store",
  }).catch(() => null);

  if (!deleteResponse?.ok) {
    return NextResponse.json({ error: "SUPABASE_DELETE_FAILED" }, { status: 502 });
  }

  return NextResponse.json({ deleted: true }, { status: 200 });
}
