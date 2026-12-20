export type AdminVerification =
  | { ok: true; token: string; projectId: string }
  | { ok: false; status: number; error: string };

/**
 * Verify a Firebase ID token and the project's existing admin authorization
 * without requiring a Firebase Admin SDK service-account secret.
 */
export async function verifyAdminRequest(request: Request): Promise<AdminVerification> {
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
        // Fall through to the Firestore admin registry.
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
