import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { contactSubmissionSchema } from "@/lib/validation";

export const runtime = "nodejs";

const DEFAULT_OFFICIAL_RECIPIENT = "info@madarec.com";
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
    .replace(/'/g, "&#39;");
}

function formatRiyadhTimestamp(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  const formatted = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Riyadh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
  return `${formatted} (Asia/Riyadh, UTC+3)`;
}

function buildEmailContent(params: {
  fullName: string;
  phone: string;
  email?: string;
  service: string;
  projectLocation: string;
  projectDescription: string;
  submittedAt: string;
  locale: "ar" | "en";
  firestoreId?: string;
}) {
  const formattedTime = formatRiyadhTimestamp(params.submittedAt);
  const adminUrl = "https://admin.madarec.com";
  const subject = `طلب خدمة جديد – MADAREC (${params.service})`;

  const text = [
    "طلب خدمة جديد – MADAREC",
    "==========================================",
    `اسم العميل: ${params.fullName}`,
    `رقم الهاتف: ${params.phone}`,
    params.email ? `البريد الإلكتروني: ${params.email}` : "",
    `الخدمة المطلوبة: ${params.service}`,
    `موقع المشروع: ${params.projectLocation}`,
    `تفاصيل الرسالة: ${params.projectDescription}`,
    `تاريخ ووقت الاستلام: ${formattedTime}`,
    `اللغة: ${params.locale === "ar" ? "العربية" : "English"}`,
    params.firestoreId ? `Firestore ID: ${params.firestoreId}` : "",
    `مراجعة الطلب في لوحة الإدارة: ${adminUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  const html = `
    <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #1f2421; border: 1px solid #e2e0da; padding: 24px; background: #faf9f6;">
      <div style="border-bottom: 2px solid #a68b68; padding-bottom: 12px; margin-bottom: 16px;">
        <h2 style="margin: 0; font-size: 18px; color: #1f2421;">طلب خدمة جديد – MADAREC</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #6b6862;">المدار للاستشارات الهندسية</p>
      </div>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <tr>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da; font-weight: bold; width: 38%;">اسم العميل</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da;">${escapeHtml(params.fullName)}</td>
        </tr>
        <tr>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da; font-weight: bold;">رقم الهاتف</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da;" dir="ltr">${escapeHtml(params.phone)}</td>
        </tr>
        ${params.email
      ? `<tr><td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da; font-weight: bold;">البريد الإلكتروني</td><td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da;" dir="ltr">${escapeHtml(params.email)}</td></tr>`
      : ""
    }
        <tr>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da; font-weight: bold;">الخدمة المطلوبة</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da;">${escapeHtml(params.service)}</td>
        </tr>
        <tr>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da; font-weight: bold;">موقع المشروع</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da;">${escapeHtml(params.projectLocation)}</td>
        </tr>
        <tr>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da; font-weight: bold; vertical-align: top;">تفاصيل الرسالة</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da; white-space: pre-wrap;">${escapeHtml(params.projectDescription)}</td>
        </tr>
        <tr>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da; font-weight: bold;">تاريخ ووقت الاستلام</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da;" dir="ltr">${escapeHtml(formattedTime)}</td>
        </tr>
        ${params.firestoreId
      ? `<tr><td style="padding: 10px 8px; font-weight: bold;">معرّف الطلب (Firestore)</td><td style="padding: 10px 8px;" dir="ltr">${escapeHtml(params.firestoreId)}</td></tr>`
      : ""
    }
      </table>
      <div style="margin-top: 20px; text-align: center;">
        <a href="${adminUrl}" style="display: inline-block; background: #1f2421; color: #faf9f6; text-decoration: none; padding: 10px 22px; font-size: 13px; font-weight: bold;">
          مراجعة الطلب في لوحة الإدارة
        </a>
      </div>
    </div>
  `;

  const themedHtml = html
    .replaceAll("#1f2421", "#292D32")
    .replaceAll("#e2e0da", "#F3F0E9")
    .replaceAll("#faf9f6", "#F3F0E9")
    .replaceAll("#a68b68", "#A68B68")
    .replaceAll("#6b6862", "#292D32");

  return { subject, text, html: themedHtml };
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
        { ok: true, deduplicated: true, emailSent: true },
        { status: 200 }
      );
    }

    const firestoreId =
      typeof body.firestoreId === "string" && body.firestoreId.trim().length > 0
        ? body.firestoreId.trim()
        : undefined;

    const toEmail =
      process.env.SERVICE_REQUEST_TO_EMAIL?.trim() || DEFAULT_OFFICIAL_RECIPIENT;
    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const smtpHost = process.env.SMTP_HOST?.trim();
    const smtpPort = Number(process.env.SMTP_PORT || "465");
    const smtpSecure = process.env.SMTP_SECURE !== "false";
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASS?.trim();
    const smtpFrom = process.env.SMTP_FROM?.trim() || smtpUser;

    if (!resendApiKey && !(smtpHost && smtpUser && smtpPass)) {
      console.warn("Contact email skipped:", {
        provider: "none",
        reason: "EMAIL_SERVICE_NOT_CONFIGURED",
        hasFirestoreId: Boolean(firestoreId),
      });
      if (firestoreId) {
        return NextResponse.json(
          { ok: true, emailSent: false, reason: "EMAIL_SERVICE_NOT_CONFIGURED", firestoreId },
          { status: 200 }
        );
      }
      return NextResponse.json(
        {
          error: "EMAIL_SERVICE_NOT_CONFIGURED",
          message: "Server email credentials are not configured.",
        },
        { status: 503 }
      );
    }

    const locale: "ar" | "en" = body.locale === "en" ? "en" : "ar";
    const submittedAt =
      typeof body.createdAt === "string" && body.createdAt.trim().length > 0
        ? body.createdAt.trim()
        : new Date().toISOString();

    const { subject, text, html } = buildEmailContent({
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      email: parsed.data.email || undefined,
      service: parsed.data.service,
      projectLocation: parsed.data.projectLocation,
      projectDescription: parsed.data.projectDescription,
      submittedAt,
      locale,
      firestoreId,
    });

    if (resendApiKey) {
      const fromEmail =
        process.env.RESEND_FROM_EMAIL?.trim() || "MADAREC <onboarding@resend.dev>";
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          subject,
          text,
          html,
        }),
      });

      if (!resendRes.ok) {
        console.error("Contact email failed:", {
          provider: "resend",
          status: resendRes.status,
          hasFirestoreId: Boolean(firestoreId),
        });
        if (firestoreId) {
          return NextResponse.json(
            { ok: true, emailSent: false, reason: "EMAIL_DELIVERY_FAILED", firestoreId },
            { status: 200 }
          );
        }
        return NextResponse.json(
          { error: "EMAIL_DELIVERY_FAILED" },
          { status: 502 }
        );
      }
      console.info("Contact email sent:", { provider: "resend", status: resendRes.status });
    } else if (smtpHost && smtpUser && smtpPass) {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: Number.isFinite(smtpPort) ? smtpPort : 465,
        secure: smtpSecure,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: smtpFrom || smtpUser,
        to: toEmail,
        subject,
        text,
        html,
      });
      console.info("Contact email sent:", { provider: "smtp", host: smtpHost, port: smtpPort });
    }

    if (idempotencyKey) {
      recentSubmissions.set(idempotencyKey, now);
    }

    return NextResponse.json(
      { ok: true, emailSent: true, recipient: toEmail, firestoreId },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact API error:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "EMAIL_DELIVERY_FAILED" },
      { status: 502 }
    );
  }
}
