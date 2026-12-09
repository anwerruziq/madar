import { NextResponse } from "next/server";
import { contactSubmissionSchema } from "@/lib/validation";

export const runtime = "nodejs";

const IDEMPOTENCY_TTL_MS = 5 * 60 * 1000;
const recentSubmissions = new Map<string, number>();

function cleanupRecentSubmissions(now: number) {
  for (const [key, timestamp] of recentSubmissions.entries()) {
    if (now - timestamp > IDEMPOTENCY_TTL_MS) {
      recentSubmissions.delete(key);
    }
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const parsed = contactSubmissionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_FAILED", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const idempotencyKey =
      typeof body.idempotencyKey === "string" && body.idempotencyKey.trim().length > 0
        ? body.idempotencyKey.trim()
        : undefined;

    const now = Date.now();
    cleanupRecentSubmissions(now);

    if (idempotencyKey && recentSubmissions.has(idempotencyKey)) {
      return NextResponse.json(
        { ok: true, deduplicated: true, emailSent: false },
        { status: 200 }
      );
    }

    const firestoreId =
      typeof body.firestoreId === "string" && body.firestoreId.trim().length > 0
        ? body.firestoreId.trim()
        : undefined;

    if (idempotencyKey) {
      recentSubmissions.set(idempotencyKey, now);
    }

    return NextResponse.json(
      { ok: true, emailSent: false, firestoreId },
      { status: firestoreId ? 200 : 201 }
    );
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json(
      { error: "CONTACT_API_FAILED", message: "Unable to process contact request." },
      { status: 500 }
    );
  }
}
