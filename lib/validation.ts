import { z } from "zod";
import type { LocalizedText } from "@/types/cms";

export const CONTACT_SERVICE_OPTIONS: ReadonlyArray<LocalizedText> = [
  { ar: "التصميم الهندسي", en: "Engineering Design" },
  { ar: "الخدمات الاستشارية", en: "Consultancy Services" },
  { ar: "الدراسات والتخطيط", en: "Studies & Planning" },
  { ar: "التراخيص والاعتمادات", en: "Licensing & Approvals" },
  { ar: "الخدمات المساحية", en: "Surveying Services" },
  { ar: "إدارة المشاريع والتنفيذ", en: "Project & Construction Management" },
  {
    ar: "حصر الكميات والمواصفات وتقدير التكاليف",
    en: "Quantity Surveying, Specifications & Cost Estimation",
  },
  { ar: "إدارة المنافسات والعقود", en: "Tendering & Contract Management" },
  { ar: "خدمات التطوير العقاري", en: "Real Estate Development Services" },
];

const ARABIC_DIGIT_MAP: Record<string, string> = {
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
  "۰": "0",
  "۱": "1",
  "۲": "2",
  "۳": "3",
  "۴": "4",
  "۵": "5",
  "۶": "6",
  "۷": "7",
  "۸": "8",
  "۹": "9",
};

/** Normalize Arabic/Persian numerals and strip formatting whitespace/dashes for Saudi mobile checks. */
export function normalizeSaudiPhoneInput(value: string): string {
  const ascii = value.replace(/[٠-٩۰-۹]/g, (ch) => ARABIC_DIGIT_MAP[ch] ?? ch);
  return ascii.replace(/[\s\-().]/g, "").trim();
}

const SAUDI_MOBILE_REGEX = /^(?:(?:\+|00)?966|0)5\d{8}$/;

function sanitizeText(value: string): string {
  return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim();
}

export const contactSubmissionSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "name_min")
    .max(120, "name_max")
    .transform(sanitizeText),
  phone: z
    .string()
    .trim()
    .min(1, "phone_required")
    .max(25, "phone_max")
    .refine((val) => /^[+\d\s().\-٠-٩۰-۹]+$/.test(val), "phone_invalid")
    .refine((val) => SAUDI_MOBILE_REGEX.test(normalizeSaudiPhoneInput(val)), "phone_saudi_invalid")
    .transform((val) => normalizeSaudiPhoneInput(val)),
  email: z
    .string()
    .trim()
    .max(160, "email_invalid")
    .refine((val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), "email_invalid")
    .optional()
    .default(""),
  service: z
    .string()
    .trim()
    .min(1, "service_required")
    .max(120, "service_required")
    .transform(sanitizeText),
  projectLocation: z
    .string()
    .trim()
    .min(2, "location_min")
    .max(160, "location_min")
    .transform(sanitizeText),
  projectDescription: z
    .string()
    .trim()
    .min(10, "description_min")
    .max(2000, "description_min")
    .transform(sanitizeText),
});

export type ContactFormValues = z.infer<typeof contactSubmissionSchema>;
