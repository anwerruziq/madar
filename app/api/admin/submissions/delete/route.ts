import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_DELETE_COUNT = 400;

type AdminCheck = { ok: true; token: string; projectId: string } | { ok: false; status: number; error: string };

async function verifyAdmin(request: Request): Promise<AdminCheck> {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return { ok: false, status: 401, error: "UNAUTHORIZED" };
  }

  const token = authorization.slice(7).trim();
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  if (!token) return { ok: false, status: 401, error: "UNAUTHORIZED" };
  if (!apiKey || !projectId) {
    return { ok: false, status: 503, error: "FIREBASE_NOT_CONFIGURED" };
  }

  try {
    const identityResponse = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: token }),
        cache: "no-store",
      }
    );
    if (!identityResponse.ok) {
      return { ok: false, status: 401, error: "INVALID_TOKEN" };
    }

    const identity = (await identityResponse.json()) as {
      users?: Array<{ localId?: string; customAttributes?: string }>;
    };
    const user = identity.users?.[0];
    const uid = user?.localId;
    if (!uid) return { ok: false, status: 401, error: "INVALID_TOKEN" };

    let hasAdminClaim = false;
    if (user.customAttributes) {
      try {
        hasAdminClaim = (JSON.parse(user.customAttributes) as { admin?: boolean }).admin === true;
      } catch {
        // Fall back to the Firestore admin registry for malformed attributes.
      }
    }

    if (!hasAdminClaim) {
      const adminDocument = await fetch(
        `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/admins/${encodeURIComponent(uid)}`,
        { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }
      );
      if (!adminDocument.ok) {
        return { ok: false, status: 403, error: "FORBIDDEN" };
      }
    }

    return { ok: true, token, projectId };
  } catch {
    return { ok: false, status: 503, error: "AUTH_VERIFICATION_FAILED" };
  }
}

export async function POST(request: Request) {
  const auth = await verifyAdmin(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });
  }

  const ids = (body as { ids?: unknown } | null)?.ids;
  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    ids.length > MAX_DELETE_COUNT ||
    ids.some((id) => typeof id !== "string" || id.length === 0 || id.length > 1500 || id.includes("/"))
  ) {
    return NextResponse.json(
      { error: ids && Array.isArray(ids) && ids.length > MAX_DELETE_COUNT ? "TOO_MANY_IDS" : "INVALID_IDS" },
      { status: 400 }
    );
  }

  const uniqueIds = [...new Set(ids as string[])];
  if (uniqueIds.length !== ids.length) {
    return NextResponse.json({ error: "DUPLICATE_IDS" }, { status: 400 });
  }

  const documentPrefix = `projects/${auth.projectId}/databases/(default)/documents/contactSubmissions/`;
  const commitResponse = await fetch(
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(auth.projectId)}/databases/(default)/documents:commit`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${auth.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        writes: uniqueIds.map((id) => ({ delete: `${documentPrefix}${encodeURIComponent(id)}` })),
      }),
      cache: "no-store",
    }
  ).catch(() => null);

  if (!commitResponse) {
    return NextResponse.json({ error: "DELETE_FAILED" }, { status: 502 });
  }
  if (!commitResponse.ok) {
    const status = commitResponse.status === 401 ? 401 : commitResponse.status === 403 ? 403 : 502;
    return NextResponse.json(
      { error: status === 401 ? "INVALID_TOKEN" : status === 403 ? "FORBIDDEN" : "DELETE_FAILED" },
      { status }
    );
  }

  return NextResponse.json({ deletedCount: uniqueIds.length });
}
