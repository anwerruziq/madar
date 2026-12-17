"use client";

import { useEffect, useRef, useState } from "react";
import { BoxIcon } from "@/components/ui/BoxIcon";
import type { ContactInfo, Locale, SectionCopy, ServiceItem, QuickServiceItem } from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";
import { trackEvent, getAttributionForSubmission } from "@/lib/analytics";
import { CONTACT_SERVICE_OPTIONS, contactSubmissionSchema } from "@/lib/validation";
import { investmentAdvisoryItems } from "@/lib/data/serviceCatalog";
import { submitContactInquiry } from "@/lib/firebase/firestore";
import { Container } from "@/components/ui/Container";
import { MapModal } from "@/components/ui/MapModal";
import { SectionHeading } from "@/components/ui/SectionHeading";

interface ContactSectionProps {
  locale: Locale;
  copy: SectionCopy;
  contact: ContactInfo;
  services?: ServiceItem[];
  preselectedService?: string;
  quickServices?: QuickServiceItem[];
}

type FormField = "fullName" | "phone" | "email" | "service" | "projectLocation" | "projectDescription";

export function ContactSection({
  locale,
  copy,
  contact,
  services = [],
  preselectedService = "",
  quickServices = [],
}: ContactSectionProps) {
  const ui = getUi(locale).contact;
  const cleanPhone = contact.phone.replace(/[^\d+]/g, "");
  const cleanWa = contact.whatsapp.replace(/[^\d]/g, "");

  const baseOptions =
    services.length > 0
      ? services.map((s) => s.title[locale])
      : CONTACT_SERVICE_OPTIONS.map((opt) => opt[locale]);
  const quickOptions = quickServices
    .filter((quick) => quick.active)
    .map((quick) => quick.title[locale]);
  const serviceOptions = Array.from(
    new Set([...baseOptions, ...quickOptions, ...investmentAdvisoryItems.map((i) => i.title[locale])])
  );

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState(preselectedService);
  const [projectLocation, setProjectLocation] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [errors, setErrors] = useState<Partial<Record<FormField, string>>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [mapOpen, setMapOpen] = useState(false);
  const isSubmittingRef = useRef(false);
  const idempotencyKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (preselectedService) {
      setService(preselectedService);
      setErrors((prev) => ({ ...prev, service: undefined }));
      if (status === "success") {
        setStatus("idle");
      }
    }
  }, [preselectedService, status]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmittingRef.current || status === "submitting") return;

    const parsed = contactSubmissionSchema.safeParse({
      fullName,
      phone,
      email,
      service,
      projectLocation,
      projectDescription,
    });

    if (!parsed.success) {
      const nextErrors: Partial<Record<FormField, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as FormField | undefined;
        const msgKey = issue.message as keyof typeof ui.form.validation;
        if (field && !nextErrors[field]) {
          nextErrors[field] = ui.form.validation[msgKey] ?? ui.form.errorGeneric;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setStatus("submitting");
    isSubmittingRef.current = true;

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }

    try {
      const attribution = getAttributionForSubmission();
      const result = await submitContactInquiry(
        {
          fullName: parsed.data.fullName,
          phone: parsed.data.phone,
          ...(parsed.data.email ? { email: parsed.data.email } : {}),
          service: parsed.data.service,
          projectLocation: parsed.data.projectLocation,
          projectDescription: parsed.data.projectDescription,
          locale,
          ...(Object.keys(attribution).length > 0 ? { attribution } : {}),
        },
        { idempotencyKey: idempotencyKeyRef.current }
      );

      if (!result.savedToFirestore) {
        setStatus("error");
        return;
      }

      setStatus("success");
      trackEvent("contact_form_submit", {
        service: parsed.data.service,
        location: parsed.data.projectLocation,
      });
      trackEvent("contact_complete", {
        service: parsed.data.service,
      });
      idempotencyKeyRef.current = null;
      setFullName("");
      setPhone("");
      setEmail("");
      setService("");
      setProjectLocation("");
      setProjectDescription("");
    } catch (err) {
      console.error("Service request submission failed:", err);
      setStatus("error");
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const resetForm = () => {
    setStatus("idle");
    setErrors({});
  };

  return (
    <section id="contact" className="scroll-mt-20 border-t border-hairline bg-section-inquiry-bg py-20 text-ink sm:py-28">
      <Container>
        <SectionHeading
          index="10"
          eyebrow={copy.contactEyebrow[locale]}
          title={locale === "ar" ? "تواصل معنا" : "Contact Us"}
          description={copy.contactDescription[locale]}
        />

        <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left/Start Column: Direct Contact Actions & Details */}
          <div className="space-y-8 lg:col-span-6">
            {/* Quick Direct Contact Actions */}
            <div data-gsap-reveal="true" className="flex flex-wrap gap-3">
              <a
                href={`tel:${cleanPhone}`}
                onClick={() => trackEvent("phone_click", { location: "contact_section" })}
                className="inline-flex min-h-12 items-center justify-center gap-2.5 bg-dark-charcoal px-6 py-3 text-xs font-medium text-bg transition-colors duration-300 hover:bg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-charcoal"
              >
                <BoxIcon name="phone" className="h-5 w-5" />
                <span>{ui.callNow}</span>
              </a>

              {cleanWa && (
                <a
                  href={`https://wa.me/${cleanWa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("whatsapp_click", { location: "contact_section" })}
                  className="inline-flex min-h-12 items-center justify-center gap-2.5 border border-ink/30 bg-surface px-6 py-3 text-xs font-medium text-ink transition-colors duration-300 hover:border-ink hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
                >
                  <BoxIcon name="whatsapp" className="h-5 w-5 text-olive" />
                  <span>{ui.whatsappAction}</span>
                </a>
              )}
            </div>

            {/* Editorial Contact Details Grid */}
            <dl
              data-gsap-reveal="true"
              data-gsap-delay="80"
              className="grid gap-x-8 gap-y-6 sm:grid-cols-2"
            >
              <div className="border-t border-hairline pt-4">
                <dt className="flex items-center gap-2.5 font-mono text-xs text-olive">
                  <BoxIcon name="envelope" className="h-6 w-6 text-ink" />
                  <span>{ui.emailLabel}</span>
                </dt>
                <dd className="mt-2.5 text-base font-medium text-ink sm:text-lg">
                  <a
                    href={`mailto:${contact.email}`}
                    dir="ltr"
                    onClick={() => trackEvent("email_click", { location: "contact_section" })}
                    className="break-all transition-colors hover:text-olive"
                  >
                    {contact.email}
                  </a>
                </dd>
              </div>

              <div className="border-t border-hairline pt-4">
                <dt className="flex items-center gap-2.5 font-mono text-xs text-olive">
                  <BoxIcon name="phone" className="h-6 w-6 text-ink" />
                  <span>{ui.phoneLabel}</span>
                </dt>
                <dd className="mt-2.5 text-base font-medium text-ink sm:text-lg">
                  <a
                    href={`tel:${cleanPhone}`}
                    dir="ltr"
                    onClick={() => trackEvent("phone_click", { location: "contact_section" })}
                    className="transition-colors hover:text-olive"
                  >
                    {contact.phone}
                  </a>
                </dd>
              </div>

              {(cleanWa || contact.socialLinks.instagram) && (
                <div className="border-t border-hairline pt-4">
                  <dt className="font-mono text-xs text-olive">
                    {ui.whatsappLabel}
                  </dt>
                  <dd className="mt-3 flex items-center gap-4">
                    {cleanWa && (
                      <a
                        href={`https://wa.me/${cleanWa}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={ui.whatsappAction}
                        onClick={() => trackEvent("whatsapp_click", { location: "contact_section" })}
                        className="inline-flex h-10 w-10 items-center justify-center text-ink transition-colors hover:text-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
                      >
                        <BoxIcon name="whatsapp" className="h-7 w-7" />
                      </a>
                    )}
                    {contact.socialLinks.instagram && (
                      <a
                        href={contact.socialLinks.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Instagram"
                        className="inline-flex h-10 w-10 items-center justify-center text-ink transition-colors hover:text-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
                      >
                        <BoxIcon name="instagram" className="h-7 w-7" />
                      </a>
                    )}
                  </dd>
                </div>
              )}

              <div className="border-t border-hairline pt-4">
                <dt className="font-mono text-xs text-olive">{ui.hoursLabel}</dt>
                <dd className="mt-2.5 text-sm text-ink-body">{contact.workingHours[locale]}</dd>
              </div>

              <div className="border-t border-hairline pt-4 sm:col-span-2">
                <dt className="flex items-center gap-2.5 font-mono text-xs text-olive">
                  <BoxIcon name="map" className="h-6 w-6 text-ink" />
                  <span>{ui.addressLabel}</span>
                </dt>
                <dd className="mt-2 text-base text-ink-body">
                  <button
                    type="button"
                    onClick={() => setMapOpen(true)}
                    className="inline-flex items-center gap-2 text-start transition-colors hover:text-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
                  >
                    <span>{contact.address[locale]}</span>
                  </button>
                  {contact.mapsUrl && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setMapOpen(true)}
                        className="mt-2 inline-block font-mono text-xs text-ink transition-colors hover:text-olive"
                      >
                        {ui.openMaps}
                      </button>
                    </div>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          {/* Right/End Column: Service Request Form */}
          <div data-gsap-reveal="true" data-gsap-delay="120" className="lg:col-span-6">
            <div className="border border-hairline bg-surface-soft p-6 sm:p-8">
              {status === "success" ? (
                <div className="space-y-4 py-6" role="status" aria-live="polite">
                  <div className="inline-flex h-10 w-10 items-center justify-center bg-olive/15 text-olive">
                    <BoxIcon name="check-circle" className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-medium text-ink">{ui.form.successTitle}</h3>
                  <p className="text-sm leading-relaxed text-ink-body">{ui.form.successBody}</p>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="inline-flex min-h-11 items-center justify-center border border-ink/30 px-5 py-2.5 text-xs font-medium text-ink transition-colors hover:bg-ink hover:text-bg"
                  >
                    {ui.form.sendAnother}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <label htmlFor="madarec-fullname" className="block font-mono text-xs text-ink">
                      {ui.form.fullName} <span className="text-olive">*</span>
                    </label>
                    <input
                      id="madarec-fullname"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      required
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                      placeholder={ui.form.fullNamePlaceholder}
                      aria-invalid={Boolean(errors.fullName)}
                      className="mt-2 w-full border border-hairline bg-surface-soft px-4 py-3 text-sm text-ink placeholder:text-muted/60 focus:border-olive focus:outline-none"
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs text-red-700" role="alert">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="madarec-phone" className="block font-mono text-xs text-ink">
                      {ui.form.phone} <span className="text-olive">*</span>
                    </label>
                    <input
                      id="madarec-phone"
                      name="phone"
                      type="tel"
                      dir="ltr"
                      autoComplete="tel"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      placeholder={ui.form.phonePlaceholder}
                      aria-invalid={Boolean(errors.phone)}
                      className="mt-2 w-full border border-hairline bg-surface-soft px-4 py-3 text-sm text-ink placeholder:text-muted/60 focus:border-olive focus:outline-none"
                    />
                    <p className="mt-1.5 text-[0.72rem] text-muted">{ui.form.phoneHint}</p>
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-700" role="alert">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="madarec-email" className="block font-mono text-xs text-ink">
                      {ui.form.email}
                    </label>
                    <input
                      id="madarec-email"
                      name="email"
                      type="email"
                      dir="ltr"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder={ui.form.emailPlaceholder}
                      aria-invalid={Boolean(errors.email)}
                      className="mt-2 w-full border border-hairline bg-surface-soft px-4 py-3 text-sm text-ink placeholder:text-muted/60 focus:border-olive focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-700" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="madarec-service" className="block font-mono text-xs text-ink">
                      {ui.form.service} <span className="text-olive">*</span>
                    </label>
                    <select
                      id="madarec-service"
                      name="service"
                      required
                      value={service}
                      onChange={(e) => {
                        setService(e.target.value);
                        if (errors.service) setErrors((prev) => ({ ...prev, service: undefined }));
                      }}
                      aria-invalid={Boolean(errors.service)}
                      className="mt-2 w-full border border-hairline bg-surface-soft px-4 py-3 text-sm text-ink focus:border-olive focus:outline-none"
                    >
                      <option value="">{ui.form.servicePlaceholder}</option>
                      {serviceOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    {errors.service && (
                      <p className="mt-1 text-xs text-red-700" role="alert">
                        {errors.service}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="madarec-location" className="block font-mono text-xs text-ink">
                      {ui.form.projectLocation} <span className="text-olive">*</span>
                    </label>
                    <input
                      id="madarec-location"
                      name="projectLocation"
                      type="text"
                      required
                      value={projectLocation}
                      onChange={(e) => {
                        setProjectLocation(e.target.value);
                        if (errors.projectLocation)
                          setErrors((prev) => ({ ...prev, projectLocation: undefined }));
                      }}
                      placeholder={ui.form.projectLocationPlaceholder}
                      aria-invalid={Boolean(errors.projectLocation)}
                      className="mt-2 w-full border border-hairline bg-surface-soft px-4 py-3 text-sm text-ink placeholder:text-muted/60 focus:border-olive focus:outline-none"
                    />
                    {errors.projectLocation && (
                      <p className="mt-1 text-xs text-red-700" role="alert">
                        {errors.projectLocation}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="madarec-description" className="block font-mono text-xs text-ink">
                      {ui.form.projectDescription} <span className="text-olive">*</span>
                    </label>
                    <textarea
                      id="madarec-description"
                      name="projectDescription"
                      rows={4}
                      required
                      value={projectDescription}
                      onChange={(e) => {
                        setProjectDescription(e.target.value);
                        if (errors.projectDescription)
                          setErrors((prev) => ({ ...prev, projectDescription: undefined }));
                      }}
                      placeholder={ui.form.projectDescriptionPlaceholder}
                      aria-invalid={Boolean(errors.projectDescription)}
                      className="mt-2 w-full border border-hairline bg-surface-soft px-4 py-3 text-sm text-ink placeholder:text-muted/60 focus:border-olive focus:outline-none"
                    />
                    {errors.projectDescription && (
                      <p className="mt-1 text-xs text-red-700" role="alert">
                        {errors.projectDescription}
                      </p>
                    )}
                  </div>

                  {status === "error" && (
                    <div
                      role="alert"
                      className="border border-red-700/30 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-800"
                    >
                      {ui.form.errorGeneric}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="inline-flex min-h-14 w-full items-center justify-center gap-3 bg-dark-charcoal px-8 py-4 text-sm font-semibold text-bg transition-colors duration-300 hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-charcoal shadow-sm hover:shadow-md"
                  >
                    {status === "submitting" ? (
                      <>
                        <span className="relative flex h-4 w-4 shrink-0">
                          <span
                            className="animate-spin block h-full w-full rounded-full border-2 border-current border-t-transparent"
                            aria-hidden="true"
                          />
                        </span>
                        <span className="ml-2.5">{ui.form.submitting}</span>
                      </>
                    ) : (
                      <>
                        {locale === "ar" ? "إرسال الطلب" : "Submit Request"}
                        <BoxIcon
                          name={locale === "ar" ? "arrow-left" : "arrow-right"}
                          className="h-4 w-4 text-ink transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                        />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </Container>
      <MapModal
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        locale={locale}
        address={contact.address[locale]}
        mapsUrl={contact.mapsUrl}
      />
    </section>
  );
}
