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

    // Server-side lead delivery (e.g. email/CRM webhook) is not configured in this environment.
    // Never return 201 fake success when the submission is not persisted or delivered.
    return NextResponse.json(
      {
        error: "DELIVERY_NOT_CONFIGURED",
        message: "Lead delivery destination is not configured.",
      },
      { status: 503 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
