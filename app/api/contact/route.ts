import { NextResponse } from "next/server";
import { contactSubmissionSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactSubmissionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // When Firebase client SDK env vars are configured, ContactSection writes directly to Firestore.
    // This endpoint handles validated submissions cleanly in environments without Firebase credentials.
    return NextResponse.json(
      {
        ok: true,
        id: `local-${Date.now()}`,
        receivedAt: new Date().toISOString(),
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
