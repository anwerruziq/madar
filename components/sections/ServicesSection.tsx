"use client";

import type { Locale, QuickServiceItem, SectionCopy, ServiceItem } from "@/types/cms";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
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
    id: "grp-surveying",
    code: "03",
    icon: "map",
    title: {
      ar: "الأعمال المساحية وفرز الوحدات",
      en: "Surveying & Unit Subdivision",
    },
    subServices: [
      {
        ar: "الرفع المساحي",
        en: "Land and topographic surveying",
      },
      {
        ar: "فرز الوحدات والأراضي",
        en: "Unit and land subdivision",
      },
      {
        ar: "التسجيل العيني",
        en: "Real estate registration",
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
  const arrowName = locale === "ar" ? "arrow-left" : "arrow-right";

  return (
    <section
      id="services"
      className="scroll-mt-20 border-t border-hairline bg-section-services-bg py-20 text-ink sm:py-28"
    >
      <Container>
        <div className="text-center">
          <h2 className="text-3xl font-bold text-olive sm:text-4xl">
            {locale === "ar" ? "خدماتنا الهندسية" : "Our Engineering Services"}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-ink-body">
            {copy.servicesDescription[locale]}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {UNIFIED_SERVICES.map((group, index) => (
            <button
              key={group.id}
              type="button"
              data-gsap-reveal="true"
              data-gsap-delay={index * 70}
              onClick={() => onQuickServiceSelect(group.title[locale])}
              className="group flex h-full flex-col items-start rounded-2xl border border-hairline bg-surface-soft p-5 text-start shadow-[0_2px_10px_rgba(41,45,50,0.03)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-olive hover:shadow-[0_16px_36px_rgba(41,45,50,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive sm:items-center sm:p-8 sm:text-center"
            >
              <div className="flex w-full items-center gap-3.5 sm:flex-col sm:gap-0">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-hairline bg-surface text-olive transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:-rotate-3 group-hover:border-olive group-hover:bg-olive group-hover:text-bg sm:h-16 sm:w-16 sm:rounded-2xl">
                  <BoxIcon name={group.icon} className="h-6 w-6 sm:h-10 sm:w-10" aria-hidden="true" />
                </span>

                <h3 className="text-base font-semibold leading-[1.35] text-ink sm:mt-5 sm:text-xl">
                  {group.title[locale]}
                </h3>
              </div>

              <ul className="mt-5 w-full space-y-2.5 border-t border-hairline/70 pt-5 text-start">
                {group.subServices.map((sub, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm leading-[1.7] text-ink-body sm:text-[0.95rem]"
                  >
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-olive" />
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
