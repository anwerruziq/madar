export type Locale = "ar" | "en";

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface HeroContent {
  eyebrow: LocalizedText;
  locationTag: LocalizedText;
  headlineLine1: LocalizedText;
  headlineLine2: LocalizedText;
  headlineLine3Accent: LocalizedText;
  description: LocalizedText;
  primaryCta: LocalizedText;
  secondaryCta: LocalizedText;
  sidebarLocationLabel: LocalizedText;
  sidebarLocationValue: LocalizedText;
  sidebarCoordinates: string;
  sidebarDisciplinesLabel: LocalizedText;
  sidebarDisciplinesValue: LocalizedText;
}

export interface AboutHighlight {
  id: string;
  label: LocalizedText;
  value: LocalizedText;
}

export interface AboutContent {
  sectionIndex: string;
  eyebrow: LocalizedText;
  title: LocalizedText;
  leadStatement: LocalizedText;
  paragraph1: LocalizedText;
  paragraph2: LocalizedText;
  philosophyNote: LocalizedText;
  imageUrl: string;
  imageAlt: LocalizedText;
  ctaLabel: LocalizedText;
  highlights: AboutHighlight[];
}

export type EngineeringCategoryCode = "A" | "B" | "C" | "D" | "E";

export interface EngineeringSubService {
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  requiresAuthorizationNote?: LocalizedText;
}

export interface ServiceCategoryGroup {
  id: string;
  code: EngineeringCategoryCode;
  slug: string;
  order: number;
  title: LocalizedText;
  summary: LocalizedText;
  fullDescription: LocalizedText;
  imageUrl: string;
  iconName: string;
  subServices: EngineeringSubService[];
}

export interface InvestmentAdvisoryItem {
  id: string;
  slug: string;
  order: number;
  title: LocalizedText;
  summary: LocalizedText;
  deliverables: LocalizedText[];
}

export type AccreditationCategory =
  | "accreditation"
  | "qualification"
  | "local_alliance"
  | "international_partnership"
  | "partner_delivery";

export interface AccreditationItem {
  id: string;
  slug: string;
  order: number;
  category: AccreditationCategory;
  title: LocalizedText;
  description: LocalizedText;
  verificationStatus: "verified" | "pending_client_documentation";
  evidenceNote?: LocalizedText;
  visible: boolean;
}

export interface ServiceItem {
  id: string;
  slug: string;
  order: number;
  categoryGroup?: EngineeringCategoryCode;
  title: LocalizedText;
  shortDescription: LocalizedText;
  fullDescription: LocalizedText;
  deliverables: LocalizedText[];
  imageUrl: string;
  iconName: string;
  active: boolean;
  seoTitle?: LocalizedText;
  seoDescription?: LocalizedText;
}

export interface QuickServiceItem {
  id: string;
  order: number;
  title: LocalizedText;
  description: LocalizedText;
  iconName: string;
  active: boolean;
}

export interface ProjectCategory {
  id: string;
  slug: string;
  name: LocalizedText;
}

export interface ProjectItem {
  id: string;
  slug: string;
  code: string;
  order: number;
  featured: boolean;
  heroShowcase: boolean;
  visible?: boolean;
  title: LocalizedText;
  categorySlug: string;
  categoryLabel: LocalizedText;
  sectorSlug: "commercial" | "residential" | "hospitality" | "cultural" | "urban";
  sectorLabel: LocalizedText;
  location: LocalizedText;
  year: string;
  area?: LocalizedText;
  clientLabel?: LocalizedText;
  summary: LocalizedText;
  challenge: LocalizedText;
  solution: LocalizedText;
  disciplines: LocalizedText[];
  coverImage: string;
  gallery: string[];
}

export interface StatItem {
  id: string;
  order: number;
  /** Numeric value when real verified data is supplied; null/undefined displays editable placeholder */
  numericValue: number | null;
  suffix: string;
  placeholderDisplay: LocalizedText;
  label: LocalizedText;
}

export interface PrincipleItem {
  id: string;
  order: number;
  title: LocalizedText;
  description: LocalizedText;
}

export interface TeamMember {
  id: string;
  order: number;
  name: LocalizedText;
  position: LocalizedText;
  bio: LocalizedText;
  imageUrl: string;
  isPlaceholder?: boolean;
  visible?: boolean;
}

export interface PartnerItem {
  id: string;
  order: number;
  name: LocalizedText;
  logoUrl: string;
  websiteUrl?: string;
  isPlaceholder?: boolean;
  visible?: boolean;
}

export interface ArticleItem {
  id: string;
  slug: string;
  publishedAt: string;
  readTime: LocalizedText;
  category: LocalizedText;
  title: LocalizedText;
  excerpt: LocalizedText;
  content: LocalizedText;
  coverImage: string;
  published: boolean;
}

export interface ContactInfo {
  email: string;
  phone: string;
  whatsapp: string;
  address: LocalizedText;
  mapsUrl: string;
  workingHours: LocalizedText;
  socialLinks: {
    linkedin?: string;
    instagram?: string;
    x?: string;
  };
}

export interface SeoSettings {
  homeTitle: LocalizedText;
  homeDescription: LocalizedText;
  ogImage: string;
}

export interface SectionCopy {
  projectsEyebrow: LocalizedText;
  projectsTitle: LocalizedText;
  projectsDescription: LocalizedText;
  projectsAllLabel: LocalizedText;
  servicesEyebrow: LocalizedText;
  servicesTitle: LocalizedText;
  servicesDescription: LocalizedText;
  quickServicesTitle: LocalizedText;
  quickServicesDescription: LocalizedText;
  statsEyebrow: LocalizedText;
  approachEyebrow: LocalizedText;
  approachTitle: LocalizedText;
  approachDescription: LocalizedText;
  teamEyebrow: LocalizedText;
  teamTitle: LocalizedText;
  teamDescription: LocalizedText;
  partnersEyebrow: LocalizedText;
  insightsEyebrow: LocalizedText;
  insightsTitle: LocalizedText;
  insightsAllLabel: LocalizedText;
  ctaEyebrow: LocalizedText;
  ctaTitle: LocalizedText;
  ctaDescription: LocalizedText;
  ctaButton: LocalizedText;
  ctaBackgroundImage: string;
  contactEyebrow: LocalizedText;
  contactTitle: LocalizedText;
  contactDescription: LocalizedText;
  footerTagline: LocalizedText;
  footerCopyright: LocalizedText;
}

export interface SiteData {
  hero: HeroContent;
  about: AboutContent;
  sectionCopy: SectionCopy;
  services: ServiceItem[];
  quickServices: QuickServiceItem[];
  projectCategories: ProjectCategory[];
  projects: ProjectItem[];
  stats: StatItem[];
  principles: PrincipleItem[];
  team: TeamMember[];
  partners: PartnerItem[];
  articles: ArticleItem[];
  contact: ContactInfo;
  seo: SeoSettings;
}

export interface SubmissionAttribution {
  platform?: string;
  source?: string;
  medium?: string;
  campaign?: string;
  content?: string;
  term?: string;
  landingPage?: string;
  submissionPage?: string;
  referrer?: string;
  gclid?: string;
  fbclid?: string;
  ttclid?: string;
  scCid?: string;
  firstTouchSource?: string;
  firstTouchCampaign?: string;
}

export interface ContactSubmission {
  id?: string;
  phone: string;
  locale: Locale;
  status: "new" | "reviewed" | "archived";
  createdAt: string;
  /** Legacy fields preserved optionally for historical inquiries in Firestore */
  service?: string;
  projectLocation?: string;
  projectDescription?: string;
  fullName?: string;
  email?: string;
  attribution?: SubmissionAttribution;
}
