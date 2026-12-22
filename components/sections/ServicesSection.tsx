"use client";

import type { Locale, QuickServiceItem, SectionCopy, ServiceItem } from "@/types/cms";
import { Container } from "@/components/ui/Container";
import { BoxIcon, type BoxIconName } from "@/components/ui/BoxIcon";

interface ServicesSectionProps {
  locale: Locale;
  copy: SectionCopy;
  services: ServiceItem[];
  quickServices?: QuickServiceItem[];
  onSelectService: (service: ServiceItem) => void;
  onQuickServiceSelect: (serviceTitle: string) => void;
}

interface UnifiedServiceGroup {
  id: string;
  code: string;
  icon: BoxIconName;
  title: { ar: string; en: string };
  subServices: Array<{ ar: string; en: string }>;
}

const UNIFIED_SERVICES: UnifiedServiceGroup[] = [
  {
    id: "grp-design",
    code: "01",
    icon: "compass",
    title: {
      ar: "التصميم الهندسي والمعماري",
      en: "Architectural & Engineering Design",
    },
    subServices: [
      {
        ar: "التصميم المعماري والإنشائي والكهروميكانيكي",
        en: "Architectural, structural, and MEP engineering design",
      },
      {
        ar: "تصميم اللاندسكيب والواجهات",
        en: "Landscape and facade design",
      },
      {
        ar: "المخططات التنفيذية وكفاءة الطاقة",
        en: "Shop drawings and energy efficiency",
      },
    ],
  },
  {
    id: "grp-permits",
    code: "02",
    icon: "shield-check",
    title: {
      ar: "التراخيص والاعتمادات والسلامة",
      en: "Permits, Approvals & Safety",
    },
    subServices: [
      {
        ar: "رخص البناء والترميم",
        en: "Building and renovation permits",
      },
      {
        ar: "شهادات الإشغال",
        en: "Occupancy and completion certificates",
      },
      {
        ar: "السلامة والدفاع المدني",
        en: "Safety and Civil Defense approvals",
      },
    ],
  },
  {
    id: "grp-studies",
    code: "04",
    icon: "compass",
    title: {
      ar: "الدراسات والتخطيط والتقارير الفنية",
      en: "Studies, Planning & Technical Reports",
    },
    subServices: [
      {
        ar: "التخطيط العمراني",
        en: "Urban planning and masterplans",
      },
      {
        ar: "الدراسات المرورية",
        en: "Traffic impact and safety studies",
      },
      {
        ar: "الفحص والتقارير الفنية",
        en: "Technical inspection and engineering reports",
      },
    ],
  },
  {
    id: "grp-surveying",
    code: "03",
    icon: "ruler",
    title: {
      ar: "الخدمات المساحية",
      en: "Surveying Services",
    },
    subServices: [
      {
        ar: "الرفع المساحي وإعداد المخططات باستخدام الأجهزة الحديثة",
        en: "Land surveys and survey maps using modern equipment",
      },
      {
        ar: "إعداد مخططات تقسيم وفرز الأراضي وفق الأنظمة المعتمدة",
        en: "Land subdivision plans in accordance with regulatory requirements",
      },
      {
        ar: "إعداد التقارير المساحية المعتمدة للمشاريع المختلفة",
        en: "Preparation of certified survey reports",
      },
    ],
  },
  {
    id: "grp-supervision",
    code: "05",
    icon: "briefcase",
    title: {
      ar: "الإشراف وإدارة المشاريع والعقود",
      en: "Supervision, Project Management & Contracts",
    },
    subServices: [
      {
        ar: "الإشراف الهندسي وإدارة المشاريع",
        en: "Engineering supervision and project management",
      },
      {
        ar: "حصر الكميات والمواصفات",
        en: "Quantity surveying and technical specifications",
      },
      {
        ar: "المناقصات والعقود",
        en: "Tendering and contract management",
      },
    ],
  },
  {
    id: "grp-investment",
    code: "06",
    icon: "buildings",
    title: {
      ar: "الاستشارات الاستثمارية والتطوير العقاري",
      en: "Investment Advisory & Real Estate Development",
    },
    subServices: [
      {
        ar: "دراسات الجدوى",
        en: "Economic and technical feasibility studies",
      },
      {
        ar: "الاستخدام الأعلى والأفضل",
        en: "Highest and best use (HBU) studies",
      },
      {
        ar: "تقييم الفرص الاستثمارية",
        en: "Investment opportunity evaluation",
      },
    ],
  },
];

export function ServicesSection({
  locale,
  copy,
  onQuickServiceSelect,
}: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="scroll-mt-20 border-t border-hairline bg-section-services-bg py-20 text-ink sm:py-28"
    >
      <Container>
        <div className="text-center">
          <h2 className="text-3xl font-bold text-bronze sm:text-4xl">
            {locale === "ar" ? "خدماتنا الهندسية" : "Engineering Services"}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-ink-body">
            {copy.servicesDescription[locale]}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 min-[360px]:gap-3.5 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {UNIFIED_SERVICES.map((group, index) => (
            <button
              key={group.id}
              type="button"
              data-gsap-reveal="true"
              data-gsap-delay={index * 70}
              onClick={() => onQuickServiceSelect(group.title[locale])}
              className="group flex h-full flex-col items-start rounded-2xl border border-hairline bg-surface-soft p-3 text-start shadow-[0_2px_10px_rgba(183,165,142,0.03)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-bronze hover:shadow-[0_16px_36px_rgba(183,165,142,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze min-[360px]:items-center min-[360px]:p-3 min-[360px]:text-center sm:p-6"
            >
              <div className="flex w-full items-center gap-3.5 min-[360px]:flex-col min-[360px]:gap-0 sm:flex-col sm:gap-0">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-hairline bg-surface text-bronze transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:-rotate-3 group-hover:border-bronze group-hover:bg-bronze group-hover:text-ink min-[360px]:h-12 min-[360px]:w-12 sm:h-16 sm:w-16 sm:rounded-2xl">
                  <BoxIcon name={group.icon} className="h-5 w-5 min-[360px]:h-6 min-[360px]:w-6 sm:h-10 sm:w-10" aria-hidden="true" />
                </span>

                <h3 className="t-card-title mt-0 text-bronze min-[360px]:mt-2 sm:mt-5">
                  {group.title[locale]}
                </h3>
              </div>

              <ul className="mt-3 w-full space-y-1.5 border-t border-hairline/70 pt-3 text-start min-[360px]:mt-3 min-[360px]:pt-3 sm:mt-4 sm:space-y-2.5 sm:pt-4">
                {group.subServices.map((sub, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-[0.82rem] leading-[1.6] text-ink-body sm:gap-2.5 sm:text-[0.95rem] sm:leading-[1.7]"
                  >
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-bronze" />
                    <span>{sub[locale]}</span>
                  </li>
                ))}
              </ul>
            </button>
          ))}
        </div>
      </Container>
    </section>
  );
}
