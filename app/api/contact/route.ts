import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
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

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function sendContactEmail(body: Record<string, unknown>): Promise<boolean> {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from = process.env.SMTP_FROM?.trim() || user;
  const recipient = process.env.SERVICE_REQUEST_TO_EMAIL?.trim() || "madar.e.c@hotmail.com";

  if (!host || !user || !pass || !from) {
    console.warn("Contact email notification skipped: SMTP is not configured.");
    return false;
  }

  const port = Number(process.env.SMTP_PORT?.trim() || "465");
  const secure = (process.env.SMTP_SECURE?.trim() || "true") === "true";

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    const fullName = typeof body.fullName === "string" ? body.fullName : "—";
    const phone = typeof body.phone === "string" ? body.phone : "—";
    const email = typeof body.email === "string" && body.email ? body.email : "—";
    const service = typeof body.service === "string" ? body.service : "—";
    const projectLocation = typeof body.projectLocation === "string" ? body.projectLocation : "—";
    const projectDescription = typeof body.projectDescription === "string" ? body.projectDescription : "—";
    const locale = typeof body.locale === "string" ? body.locale : "—";
    const firestoreId = typeof body.firestoreId === "string" ? body.firestoreId : "—";

    await transporter.sendMail({
      from,
      to: recipient,
      subject: `طلب استشارة هندسية جديد — ${fullName}`,
      replyTo: email !== "—" ? email : undefined,
      text: [
        `الاسم: ${fullName}`,
        `الجوال: ${phone}`,
        `البريد: ${email}`,
        `الخدمة: ${service}`,
        `موقع المشروع: ${projectLocation}`,
        `الوصف: ${projectDescription}`,
        `اللغة: ${locale}`,
        `رقم الطلب: ${firestoreId}`,
      ].join("\n"),
      html: `
        <div dir="rtl" style="font-family:Arial,sans-serif">
          <h2>طلب استشارة هندسية جديد</h2>
          <p><strong>الاسم:</strong> ${escapeHtml(fullName)}</p>
          <p><strong>الجوال:</strong> ${escapeHtml(phone)}</p>
          <p><strong>البريد:</strong> ${escapeHtml(email)}</p>
          <p><strong>الخدمة:</strong> ${escapeHtml(service)}</p>
          <p><strong>موقع المشروع:</strong> ${escapeHtml(projectLocation)}</p>
          <p><strong>الوصف:</strong></p>
          <p>${escapeHtml(projectDescription).replace(/\n/g, "<br>")}</p>
          <p><strong>رقم الطلب:</strong> ${escapeHtml(firestoreId)}</p>
        </div>
      `,
    });

    return true;
  } catch (error) {
    console.error("Contact email notification failed:", {
      name: error instanceof Error ? error.name : "UnknownError",
      message: error instanceof Error ? error.message : "Unable to send contact notification",
      firestoreId: typeof body.firestoreId === "string" ? body.firestoreId : undefined,
    });
    return false;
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

    if (!firestoreId) {
      console.warn("Contact email API called without a persisted Firestore submission.");
      return NextResponse.json(
        { ok: true, emailSent: false, reason: "FIRESTORE_SAVE_REQUIRED" },
        { status: 200 }
      );
    }

    const emailSent = await sendContactEmail(body);

    return NextResponse.json(
      { ok: true, emailSent, firestoreId },
      { status: 200 }
    );
  } catch (error) {
    console.error("Contact API failed while processing notification:", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
    return NextResponse.json(
      { ok: true, emailSent: false, reason: "NOTIFICATION_FAILED" },
      { status: 200 }
    );
  }
}
