import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { contactSubmissionSchema } from "@/lib/validation";

export const runtime = "nodejs";

const DEFAULT_OFFICIAL_RECIPIENT = "madar.e.c@hotmail.com";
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
  return `${formatted} (Asia/Riyadh, UTC+3) | ${date.toISOString()}`;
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
  const subject = `MADAREC — طلب خدمة جديد | New Service Request (${params.service})`;

  const text = [
    "MADAREC — إشعار طلب خدمة جديد / New Service Request",
    "====================================================",
    `اسم مقدم الطلب / Applicant Name: ${params.fullName}`,
    `رقم الهاتف / Phone Number: ${params.phone}`,
    params.email ? `البريد الإلكتروني / Email: ${params.email}` : "",
    `الخدمة المطلوبة / Requested Service: ${params.service}`,
    `موقع المشروع / Project Location: ${params.projectLocation}`,
    `تفاصيل الطلب / Request Details: ${params.projectDescription}`,
    `تاريخ ووقت الإرسال / Submission Date & Time: ${formattedTime}`,
    `اللغة / Language: ${params.locale === "ar" ? "العربية (ar)" : "English (en)"}`,
    params.firestoreId ? `Firestore ID: ${params.firestoreId}` : "",
    `مراجعة الطلب في لوحة التحكم / Review in Admin Dashboard: ${adminUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #1f2421; border: 1px solid #e2e0da; padding: 24px; background: #faf9f6;">
      <h2 style="margin: 0 0 16px; font-size: 18px; color: #1f2421;">
        MADAREC — طلب خدمة جديد / New Service Request
      </h2>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <tr>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da; font-weight: bold; width: 40%;">اسم مقدم الطلب / Applicant Name</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da;">${escapeHtml(params.fullName)}</td>
        </tr>
        <tr>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da; font-weight: bold;">رقم الهاتف / Phone Number</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da;" dir="ltr">${escapeHtml(params.phone)}</td>
        </tr>
        ${
          params.email
            ? `<tr><td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da; font-weight: bold;">البريد الإلكتروني / Email</td><td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da;" dir="ltr">${escapeHtml(params.email)}</td></tr>`
            : ""
        }
        <tr>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da; font-weight: bold;">الخدمة المطلوبة / Requested Service</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da;">${escapeHtml(params.service)}</td>
        </tr>
        <tr>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da; font-weight: bold;">موقع المشروع / Project Location</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da;">${escapeHtml(params.projectLocation)}</td>
        </tr>
        <tr>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da; font-weight: bold; vertical-align: top;">تفاصيل الطلب / Request Details</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da; white-space: pre-wrap;">${escapeHtml(params.projectDescription)}</td>
        </tr>
        <tr>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da; font-weight: bold;">تاريخ ووقت الإرسال / Submitted At</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e0da;" dir="ltr">${escapeHtml(formattedTime)}</td>
        </tr>
        <tr>
          <td style="padding: 10px 8px; font-weight: bold;">اللغة / Language</td>
          <td style="padding: 10px 8px;">${params.locale === "ar" ? "العربية (ar)" : "English (en)"}</td>
        </tr>
        ${
          params.firestoreId
            ? `<tr><td style="padding: 10px 8px; border-top: 1px solid #e2e0da; font-weight: bold;">Firestore ID</td><td style="padding: 10px 8px; border-top: 1px solid #e2e0da;" dir="ltr">${escapeHtml(params.firestoreId)}</td></tr>`
            : ""
        }
      </table>
      <div style="margin-top: 20px; text-align: center;">
        <a href="${adminUrl}" style="display: inline-block; background: #1f2421; color: #faf9f6; text-decoration: none; padding: 10px 20px; font-size: 13px; font-weight: bold;">
          مراجعة الطلب في لوحة التحكم / Review in Admin Dashboard
        </a>
      </div>
    </div>
  `;

  return { subject, text, html };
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

    const toEmail =
      process.env.SERVICE_REQUEST_TO_EMAIL?.trim() || DEFAULT_OFFICIAL_RECIPIENT;
    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const smtpHost = process.env.SMTP_HOST?.trim();
    const smtpPort = Number(process.env.SMTP_PORT || "465");
    const smtpSecure = process.env.SMTP_SECURE !== "false";
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASS?.trim();
    const smtpOAuthClientId = process.env.SMTP_OAUTH_CLIENT_ID?.trim();
    const smtpOAuthClientSecret = process.env.SMTP_OAUTH_CLIENT_SECRET?.trim();
    const smtpOAuthRefreshToken = process.env.SMTP_OAUTH_REFRESH_TOKEN?.trim();
    const hasSmtpOAuth = Boolean(
      smtpUser && smtpOAuthClientId && smtpOAuthClientSecret && smtpOAuthRefreshToken
    );
    const hasSmtpBasic = Boolean(smtpHost && smtpUser && smtpPass);
    const smtpFrom = process.env.SMTP_FROM?.trim() || smtpUser;

    const firestoreId =
      typeof body.firestoreId === "string" && body.firestoreId.trim().length > 0
        ? body.firestoreId.trim()
        : undefined;

    if (!resendApiKey && !hasSmtpOAuth && !hasSmtpBasic) {
      console.warn(
        "Email service credentials are not configured (set SMTP_HOST/SMTP_USER/SMTP_PASS or RESEND_API_KEY)."
      );
      if (firestoreId) {
        return NextResponse.json(
          {
            ok: true,
            emailSent: false,
            reason: "EMAIL_SERVICE_NOT_CONFIGURED",
            firestoreId,
          },
          { status: 200 }
        );
      }
      return NextResponse.json(
        {
          error: "EMAIL_SERVICE_NOT_CONFIGURED",
          message:
            "Server email service credentials are not configured (set SMTP_HOST/SMTP_USER/SMTP_PASS or RESEND_API_KEY).",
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
        const errText = await resendRes.text().catch(() => "Resend API error");
        console.error("Resend delivery failed:", errText);
        return NextResponse.json(
          { error: "EMAIL_DELIVERY_FAILED", message: "Failed to deliver email via Resend." },
          { status: 502 }
        );
      }
    } else if (hasSmtpOAuth && smtpUser) {
      const transporter = nodemailer.createTransport({
        host: smtpHost || "smtp-mail.outlook.com",
        port: Number.isFinite(smtpPort) && process.env.SMTP_PORT ? smtpPort : 587,
        secure: false,
        requireTLS: true,
        auth: {
          type: "OAuth2",
          user: smtpUser,
          clientId: smtpOAuthClientId,
          clientSecret: smtpOAuthClientSecret,
          refreshToken: smtpOAuthRefreshToken,
          accessUrl:
            process.env.SMTP_OAUTH_ACCESS_URL?.trim() ||
            "https://login.microsoftonline.com/common/oauth2/v2.0/token",
        },
      });

      await transporter.sendMail({
        from: smtpFrom || smtpUser,
        to: toEmail,
        subject,
        text,
        html,
      });
    } else if (hasSmtpBasic && smtpHost && smtpUser && smtpPass) {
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
    }

    if (idempotencyKey) {
      recentSubmissions.set(idempotencyKey, now);
    }

    return NextResponse.json(
      { ok: true, emailSent: true, recipient: toEmail },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json(
      { error: "EMAIL_DELIVERY_FAILED", message: "Unable to send service request email." },
      { status: 502 }
    );
  }
}
