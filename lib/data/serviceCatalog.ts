import type {
  AccreditationItem,
  InvestmentAdvisoryItem,
  LocalizedText,
  ServiceCategoryGroup,
} from "@/types/cms";

export const engineeringCategoryGroups: ServiceCategoryGroup[] = [
  {
    id: "cat-a",
    code: "A",
    slug: "building-permits",
    order: 1,
    title: {
      ar: "تراخيص البناء والخدمات البلدية",
      en: "Building Permits and Municipal Services",
    },
    summary: {
      ar: "إصدار وتعديل تراخيص البناء والترميم والهدم، شهادات الإشغال وإتمام البناء، تصحيح أوضاع المباني القائمة، وفرز الوحدات العقارية والتنسيق الحكومي.",
      en: "Issuance and modification of building, renovation, and demolition permits, occupancy and completion certificates, building regularization, unit subdivision, and municipal coordination.",
    },
    fullDescription: {
      ar: "منظومة متكاملة لإدارة التراخيص والاعتمادات البلدية والحكومية، تشمل إعداد المخططات والملفات الفنية ومتابعة الإجراءات النظامية عبر المنصات المعتمدة حتى استكمال الاعتماد وإصدار الشهادات.",
      en: "Integrated management of municipal and government permits, including technical file preparation, regulatory submissions, and authority coordination through official platforms until final certification.",
    },
    imageUrl: "/image/22.webp",
    iconName: "FileCheck2",
    subServices: [
      {
        slug: "building-renovation-demolition-permits",
        title: {
          ar: "إصدار وتعديل تراخيص البناء والترميم والهدم",
          en: "Issuing and Modifying Building, Renovation & Demolition Permits",
        },
        summary: {
          ar: "إعداد وتقديم المخططات والمتطلبات الفنية لإصدار وتعديل تراخيص البناء والترميم والهدم وفق الأنظمة البلدية المعتمدة.",
          en: "Preparing and submitting drawings and technical files for new, modified, renovation, and demolition permits under municipal regulations.",
        },
      },
      {
        slug: "occupancy-completion-certificates",
        title: {
          ar: "شهادات الإشغال وشهادات إتمام البناء",
          en: "Occupancy Certificates & Building Completion Certificates",
        },
        summary: {
          ar: "فحص المطابقة الميدانية وإعداد تقارير الإشراف النهائية اللازمة لإصدار شهادات الإشغال وإتمام البناء.",
          en: "Field compliance verification and final supervision reporting required for occupancy and building completion certification.",
        },
      },
      {
        slug: "existing-building-regularization",
        title: {
          ar: "تصحيح أوضاع المباني القائمة",
          en: "Regularization of Existing Buildings",
        },
        summary: {
          ar: "دراسة أوضاع المباني القائمة وإعداد المخططات والتقارير الفنية اللازمة لمعالجة الملاحظات واستيفاء الاشتراطات النظامية.",
          en: "Assessing existing properties and preparing technical drawings and compliance reports to resolve violations and meet regulatory codes.",
        },
      },
      {
        slug: "real-estate-unit-subdivision",
        title: {
          ar: "فرز وإعادة فرز الوحدات العقارية",
          en: "Subdivision and Re-Subdivision of Real Estate Units",
        },
        summary: {
          ar: "إعداد المخططات المساحية والهندسية لفرز وإعادة فرز الوحدات والأراضي وفق الاشتراطات التنظيمية المعتمدة.",
          en: "Surveying and engineering plans for subdividing and re-subdividing real estate units and land parcels per approved regulations.",
        },
      },
      {
        slug: "municipal-government-coordination",
        title: {
          ar: "الاعتمادات والتنسيق مع البلديات والجهات الحكومية",
          en: "Municipal & Government Approvals and Coordination",
        },
        summary: {
          ar: "تمثيل العميل فنياً ومتابعة المعاملات والموافقات مع الأمانات والبلديات والجهات التنظيمية ذات العلاقة.",
          en: "Technical representation and follow-up of engineering approvals with municipalities and relevant government authorities.",
        },
      },
    ],
  },
  {
    id: "cat-b",
    code: "B",
    slug: "safety-inspection-studies",
    order: 2,
    title: {
      ar: "السلامة والفحص والدراسات الفنية",
      en: "Safety, Inspection, and Technical Studies",
    },
    summary: {
      ar: "مخططات وخدمات السلامة والدفاع المدني، دراسات كفاءة الطاقة، فحوصات التربة، فحص المباني والسلامة الإنشائية، كشف العيوب، وفحص العقارات قبل الشراء.",
      en: "Fire safety and Civil Defense drawings, energy efficiency studies, geotechnical soil investigations, structural safety inspections, defect detection, and technical due diligence.",
    },
    fullDescription: {
      ar: "دراسات وفحوصات هندسية متخصصة تهدف إلى رفع مستوى السلامة الإنشائية والوقائية، وضمان كفاءة الأداء الفني للمباني القائمة والمشاريع قيد التطوير أو الاستحواذ.",
      en: "Specialized engineering inspections and technical studies focused on structural and fire safety, energy performance, and objective risk verification for existing assets and acquisitions.",
    },
    imageUrl: "/image/25.webp",
    iconName: "ShieldCheck",
    subServices: [
      {
        slug: "fire-safety-civil-defense",
        title: {
          ar: "مخططات وخدمات السلامة من الحريق والدفاع المدني",
          en: "Fire Safety and Civil Defense Drawings & Services",
        },
        summary: {
          ar: "إعداد مخططات أنظمة الوقاية والحماية من الحريق وتنسيق متطلبات السلامة المعتمدة لدى الجهات المختصة.",
          en: "Preparation of fire protection and life-safety drawings and technical compliance coordination.",
        },
      },
      {
        slug: "energy-efficiency-studies",
        title: {
          ar: "دراسات كفاءة الطاقة",
          en: "Energy Efficiency Studies",
        },
        summary: {
          ar: "تحليل الغلاف الحراري وأنظمة المبنى لتحقيق متطلبات كفاءة الطاقة وخفض الأحمال التشغيلية.",
          en: "Building envelope and systems performance analysis to achieve energy efficiency requirements and lower operational loads.",
        },
      },
      {
        slug: "soil-investigations-geotechnical",
        title: {
          ar: "فحوصات التربة والجسات الجيوتقنية",
          en: "Soil Investigations & Geotechnical Boreholes",
        },
        summary: {
          ar: "الإشراف على أعمال الجسات وتنسيق تقارير التربة والتوصيات الجيوتقنية لأساسات المباني والمنشآت.",
          en: "Coordinating geotechnical borehole investigations and soil bearing capacity reports for foundation design.",
        },
      },
      {
        slug: "structural-safety-assessments",
        title: {
          ar: "فحص المباني وتقييم السلامة الإنشائية",
          en: "Building Inspections & Structural Safety Assessments",
        },
        summary: {
          ar: "معاينة العناصر الإنشائية وتقييم حالة المبنى وسلامته التشغيلية مع التوصيات الهندسية اللازمة.",
          en: "On-site structural inspections and safety assessments with actionable engineering recommendations.",
        },
      },
      {
        slug: "engineering-defect-detection",
        title: {
          ar: "كشف العيوب الهندسية",
          en: "Engineering Defect Detection",
        },
        summary: {
          ar: "تشخيص العيوب الإنشائية والمعمارية والخدمية وتحديد مسبباتها الفنية وخطط المعالجة المناسبة.",
          en: "Technical diagnosis of structural, architectural, and MEP defects, root causes, and remediation plans.",
        },
      },
      {
        slug: "pre-purchase-property-inspection",
        title: {
          ar: "فحص العقارات قبل الشراء",
          en: "Property Inspections Before Purchase",
        },
        summary: {
          ar: "فحص فني شامل للعقار قبل إتمام الشراء لتقييم الحالة الإنشائية والأنظمة والتكاليف التقديرية لأي إصلاحات.",
          en: "Pre-acquisition technical property inspection assessing structural condition, systems, and estimated remediation scope.",
        },
      },
      {
        slug: "technical-due-diligence",
        title: {
          ar: "الفحص الفني النافي للجهالة",
          en: "Technical Due Diligence",
        },
        summary: {
          ar: "تقييم فني وقانوني هندسي متكامل للأصول العقارية والمشاريع لدعم قرارات الاستحواذ والتمويل.",
          en: "Comprehensive engineering due diligence covering compliance, physical condition, and technical risks for acquisitions.",
        },
      },
    ],
  },
  {
    id: "cat-c",
    code: "C",
    slug: "engineering-design",
    order: 3,
    title: {
      ar: "التصميم والهندسة",
      en: "Design and Engineering",
    },
    summary: {
      ar: "التصميم المعماري، الإنشائي، الكهربائي والميكانيكي، التصميم الداخلي، اللاندسكيب، البنية التحتية، المخططات التنفيذية، مخططات ما بعد التنفيذ، ونمذجة معلومات المباني (BIM).",
      en: "Architectural, structural, MEP, interior, landscape, and infrastructure design, detailed construction drawings, As-Built documentation, and Building Information Modeling (BIM).",
    },
    fullDescription: {
      ar: "تقديم حلول التصميم الهندسي المتكاملة لجميع التخصصات وفق الأكواد السعودية والعالمية المعتمدة، من الفكرة التصميمية الأولية وحتى المخططات التنفيذية ونماذج الـ BIM ومخططات ما بعد التنفيذ.",
      en: "Integrated multidisciplinary engineering design adhering to Saudi and international codes, spanning concept design through detailed construction documentation, BIM, and As-Built deliverables.",
    },
    imageUrl: "/image/24.webp",
    iconName: "Building2",
    subServices: [
      {
        slug: "architectural-design",
        title: { ar: "التصميم المعماري", en: "Architectural Design" },
        summary: {
          ar: "تصميم معماري متوازن يجمع بين الكفاءة الوظيفية والهوية المعمارية ومتطلبات الكود العمراني.",
          en: "Architectural design balancing functional efficiency, spatial identity, and regulatory compliance.",
        },
      },
      {
        slug: "structural-mep-design",
        title: {
          ar: "التصميم الإنشائي والكهربائي والميكانيكي",
          en: "Structural, Electrical, and Mechanical Design",
        },
        summary: {
          ar: "تصميم الأنظمة الإنشائية وشبكات الكهرباء والإنارة والتكييف والسباكة ومكافحة الحريق بصورة متكاملة.",
          en: "Coordinated structural systems and electrical, HVAC, plumbing, and fire-protection engineering.",
        },
      },
      {
        slug: "interior-design",
        title: { ar: "التصميم الداخلي", en: "Interior Design" },
        summary: {
          ar: "تصميم الفراغات الداخلية واختيار المواد والتشطيبات بما يلائم طبيعة الاستخدام والهوية.",
          en: "Interior space planning, material selection, and finishing schedules tailored to project identity.",
        },
      },
      {
        slug: "landscape-design",
        title: { ar: "تصميم اللاندسكيب وتنسيق المواقع", en: "Landscape Design" },
        summary: {
          ar: "تصميم المساحات الخارجية والمسطحات الخضراء والممرات والبيئة المفتوحة المستدامة.",
          en: "Design of outdoor environments, green areas, hardscape, and sustainable site layouts.",
        },
      },
      {
        slug: "infrastructure-design",
        title: { ar: "تصميم البنية التحتية", en: "Infrastructure Design" },
        summary: {
          ar: "تصميم شبكات الطرق والمياه والصرف الصحي وتصريف السيول وشبكات الخدمات للمخططات والمشاريع.",
          en: "Design of roads, potable water, sewerage, stormwater drainage, and utility networks.",
        },
      },
      {
        slug: "detailed-construction-drawings",
        title: { ar: "المخططات التنفيذية التفصيلية", en: "Detailed Construction Drawings" },
        summary: {
          ar: "إعداد اللوحات والتفاصيل التنفيذية الكاملة الجاهزة للطرح والتنفيذ في الموقع.",
          en: "Complete, coordinated construction drawing packages ready for tendering and site execution.",
        },
      },
      {
        slug: "as-built-drawings",
        title: { ar: "مخططات ما بعد التنفيذ (As-Built)", en: "As-Built Drawings" },
        summary: {
          ar: "توثيق الأعمال المنفذة فعلياً في الموقع وإصدار مخططات مطابقة للواقع لأغراض التشغيل والصيانة.",
          en: "Accurate documentation of final constructed conditions for handover, facility management, and records.",
        },
      },
      {
        slug: "bim-modeling",
        title: {
          ar: "نمذجة معلومات المباني (BIM)",
          en: "Building Information Modeling (BIM)",
        },
        summary: {
          ar: "تطوير نماذج ثلاثية الأبعاد متعددة التخصصات لكشف التعارضات وتحسين التنسيق الهندسي قبل التنفيذ.",
          en: "Multidisciplinary 3D BIM coordination and clash detection prior to construction.",
        },
      },
    ],
  },
  {
    id: "cat-d",
    code: "D",
    slug: "supervision-rehabilitation-support",
    order: 4,
    title: {
      ar: "الإشراف والتأهيل ودعم المشاريع",
      en: "Supervision, Rehabilitation, and Project Support",
    },
    summary: {
      ar: "إشراف مشاريع البيع على الخارطة (وافي وفق التفويض المعتمد)، ترميم وتأهيل المباني، الهندسة القيمية، التقارير والتحكيم الهندسي، وحصر الكميات والمواصفات وتقدير التكاليف.",
      en: "Off-plan supervision (WAFI subject to authorization), building rehabilitation, value engineering, engineering arbitration, and quantity surveying & cost estimation.",
    },
    fullDescription: {
      ar: "خدمات الإشراف الفني وضبط الجودة والتكاليف ودعم مراحل التنفيذ وإعادة التأهيل وفق الأطر التنظيمية والمهنية المعتمدة.",
      en: "Technical supervision, quality and cost control, rehabilitation, and expert advisory supporting construction execution.",
    },
    imageUrl: "/image/18.webp",
    iconName: "FolderKanban",
    subServices: [
      {
        slug: "wafi-off-plan-supervision",
        title: {
          ar: "الإشراف على مشاريع البيع على الخارطة (وافي)",
          en: "Supervision of Off-Plan Real Estate Projects (WAFI)",
        },
        summary: {
          ar: "متابعة نسب الإنجاز وإعداد تقارير الإشراف لمشاريع التطوير العقاري بنظام البيع على الخارطة.",
          en: "Progress monitoring and engineering supervision reporting for off-plan real estate developments.",
        },
        requiresAuthorizationNote: {
          ar: "يُقدّم وفق الاعتماد ونطاق التفويض الرسمي المعتمد لكل مشروع.",
          en: "Subject to confirmed official authorization and project scope.",
        },
      },
      {
        slug: "building-renovation-rehabilitation",
        title: {
          ar: "ترميم وإعادة تأهيل المباني",
          en: "Building Renovation & Rehabilitation",
        },
        summary: {
          ar: "تخطيط وتصميم والإشراف على أعمال ترميم وتأهيل المباني القائمة وإطالة عمرها التشغيلي.",
          en: "Planning, design, and supervision of structural and architectural rehabilitation works.",
        },
      },
      {
        slug: "value-engineering-cost-optimization",
        title: {
          ar: "الهندسة القيمية وتحسين تكاليف المشاريع",
          en: "Value Engineering & Project Cost Optimization",
        },
        summary: {
          ar: "مراجعة البدائل التصميمية والإنشائية لرفع الكفاءة وخفض التكلفة دون المساس بالجودة أو السلامة.",
          en: "Evaluating design and material alternatives to optimize lifecycle cost without compromising quality or safety.",
        },
      },
      {
        slug: "engineering-reports-arbitration",
        title: {
          ar: "التقارير الهندسية والتحكيم الهندسي",
          en: "Engineering Reports & Arbitration",
        },
        summary: {
          ar: "إعداد التقارير الفنية المحايدة وتقديم الخبرة الهندسية في التحكيم وتسوية المنازعات الفنية.",
          en: "Preparation of objective technical expert reports and participation in engineering arbitration.",
        },
      },
      {
        slug: "quantity-surveying-cost-estimation",
        title: {
          ar: "حصر الكميات والمواصفات وتقدير التكاليف",
          en: "Quantity Surveying, Specifications & Cost Estimation",
        },
        summary: {
          ar: "إعداد جداول الكميات (BOQ) والمواصفات الفنية التفصيلية والتقديرات المالية قبل الطرح والتنفيذ.",
          en: "Preparation of bills of quantities (BOQ), detailed technical specifications, and pre-construction cost estimates.",
        },
      },
    ],
  },
  {
    id: "cat-e",
    code: "E",
    slug: "environmental-sustainability",
    order: 5,
    title: {
      ar: "الدراسات البيئية والاستدامة",
      en: "Environmental and Sustainability",
    },
    summary: {
      ar: "دراسات الأثر البيئي ودراسات الاستدامة للمشاريع العمرانية والتنموية والصناعية وفق المتطلبات النظامية والمعايير البيئية.",
      en: "Environmental impact assessments and sustainability studies for urban, commercial, and industrial developments.",
    },
    fullDescription: {
      ar: "إعداد دراسات الأثر البيئي والاستدامة لتقييم التوافق البيئي للمشاريع واقتراح حلول التخفيف وكفاءة الموارد بما ينسجم مع التوجهات البيئية والتنموية الحديثة.",
      en: "Environmental impact and sustainability assessments evaluating regulatory compliance, resource efficiency, and mitigation strategies.",
    },
    imageUrl: "/image/32.webp",
    iconName: "Compass",
    subServices: [
      {
        slug: "environmental-impact-studies",
        title: {
          ar: "دراسات الأثر البيئي",
          en: "Environmental Impact Studies",
        },
        summary: {
          ar: "تقييم الآثار البيئية المحتملة للمشاريع واقتراح إجراءات الحد منها واستيفاء متطلبات الجهات البيئية.",
          en: "Evaluating potential environmental impacts and defining mitigation measures per regulatory standards.",
        },
      },
      {
        slug: "sustainability-studies",
        title: {
          ar: "دراسات الاستدامة",
          en: "Sustainability Studies",
        },
        summary: {
          ar: "دراسة حلول الاستدامة البيئية والمعمارية وكفاءة استهلاك الطاقة والمياه والمواد في المشاريع.",
          en: "Assessing sustainable design strategies, resource efficiency, and lifecycle environmental performance.",
        },
      },
    ],
  },
];

export const investmentAdvisoryCopy: {
  eyebrow: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
} = {
  eyebrow: {
    ar: "استشارات الاستثمار والتطوير العقاري",
    en: "Real Estate Investment & Development Consultancy",
  },
  title: {
    ar: "حلول استشارية متكاملة للمستثمرين والمطورين وملاك الأراضي",
    en: "Strategic Advisory for Investors, Developers & Landowners",
  },
  description: {
    ar: "نربط الخبرة الهندسية بالتحليل الاقتصادي والمالي لدعم قرارات الاستثمار والتطوير العقاري وتعظيم الجدوى والعائد المستدام.",
    en: "Combining engineering expertise with economic and financial analysis to support real estate investment decisions and maximize sustainable returns.",
  },
};

export const investmentAdvisoryItems: InvestmentAdvisoryItem[] = [
  {
    id: "inv-1",
    slug: "economic-real-estate-feasibility",
    order: 1,
    title: {
      ar: "دراسات الجدوى الاقتصادية والعقارية",
      en: "Economic and Real Estate Feasibility Studies",
    },
    summary: {
      ar: "تقييم الجدوى الشاملة للمشاريع العقارية من الجوانب السوقية والفنية والمالية قبل اتخاذ قرار الاستثمار.",
      en: "Comprehensive market, technical, and financial viability evaluations prior to capital commitment.",
    },
    deliverables: [
      { ar: "تحليل التكاليف الرأسمالية والتشغيلية", en: "CAPEX and OPEX modeling" },
      { ar: "اختبار حساسية المشروع وتقدير المخاطر", en: "Sensitivity and risk scenario analysis" },
    ],
  },
  {
    id: "inv-2",
    slug: "market-supply-demand-studies",
    order: 2,
    title: {
      ar: "دراسات السوق وتحليل العرض والطلب",
      en: "Market Studies & Supply-Demand Analysis",
    },
    summary: {
      ar: "رصد وتحليل الفجوات السوقية والأسعار والمنافسين والطلب الفعلي في القطاعات السكنية والتجارية والضيافية.",
      en: "Analyzing market gaps, absorption rates, pricing benchmarks, and demand drivers across asset classes.",
    },
    deliverables: [
      { ar: "تحليل العرض القائم والمستقبلي", en: "Existing and pipeline supply mapping" },
      { ar: "توصيات المزيج التسويقي والتسعيري", en: "Product mix and pricing recommendations" },
    ],
  },
  {
    id: "inv-3",
    slug: "highest-and-best-use",
    order: 3,
    title: {
      ar: "دراسات الاستخدام الأعلى والأفضل (HBU)",
      en: "Highest and Best Use (HBU) Studies",
    },
    summary: {
      ar: "تحديد الاستخدام العمراني والاستثماري الأمثل للأرض وفق الأنظمة والموقع وجاذبية السوق والعائد المتوقع.",
      en: "Determining the legally permissible, physically possible, and financially optimal use for land parcels.",
    },
    deliverables: [
      { ar: "مقارنة البدائل التطويرية للأرض", en: "Comparative development scenario modeling" },
      { ar: "توصية التموضع الاستثماري الأمثل", en: "Optimal asset positioning strategy" },
    ],
  },
  {
    id: "inv-4",
    slug: "investment-opportunity-assessment",
    order: 4,
    title: {
      ar: "تقييم الفرص الاستثمارية",
      en: "Investment Opportunity Assessment",
    },
    summary: {
      ar: "مراجعة موضوعية للفرص العقارية المعروضة للاستحواذ أو الشراكة وقياس مواطن القوة والمخاطر.",
      en: "Objective screening of acquisition and joint-venture opportunities, upside potential, and downside risks.",
    },
    deliverables: [
      { ar: "مذكرة تقييم الفرصة والمخاطر", en: "Opportunity screening & risk brief" },
      { ar: "مراجعة الافتراضات الفنية والمالية", en: "Technical and financial assumption audit" },
    ],
  },
  {
    id: "inv-5",
    slug: "real-estate-development-strategies",
    order: 5,
    title: {
      ar: "استراتيجيات التطوير العقاري",
      en: "Real Estate Development Strategies",
    },
    summary: {
      ar: "صياغة خرائط طريق التطوير العقاري ومراحل التنفيذ والتموضع التنافسي للمشاريع والمحافظ العقارية.",
      en: "Formulating development roadmaps, phasing strategies, and competitive positioning for projects and portfolios.",
    },
    deliverables: [
      { ar: "هيكلة مراحل التطوير والطرح", en: "Development phasing & rollout strategy" },
      { ar: "تحديد الفئة المستهدفة ومقومات القيمة", en: "Target segment and value proposition" },
    ],
  },
  {
    id: "inv-6",
    slug: "financial-feasibility-roi-irr-npv",
    order: 6,
    title: {
      ar: "الجدوى المالية وتحليل العائد (ROI, IRR, NPV)",
      en: "Financial Feasibility & Return Analysis (ROI, IRR, NPV)",
    },
    summary: {
      ar: "بناء النماذج المالية التفصيلية والتدفقات النقدية وحساب مؤشرات العائد الداخلي وصافي القيمة الحالية.",
      en: "Detailed cash-flow modeling and return metrics including ROI, Internal Rate of Return (IRR), and Net Present Value (NPV).",
    },
    deliverables: [
      { ar: "نموذج التدفقات النقدية المرحلية", en: "Phased cash-flow projection model" },
      { ar: "تحليل ROI وIRR وNPV وفترة الاسترداد", en: "ROI, IRR, NPV, and payback analysis" },
    ],
  },
  {
    id: "inv-7",
    slug: "major-project-master-planning",
    order: 7,
    title: {
      ar: "التخطيط العام للمشاريع الكبرى (Master Planning)",
      en: "Master Planning for Major Projects",
    },
    summary: {
      ar: "إعداد المخططات الرئيسية للمشاريع التطويرية الكبرى بما يوازن بين الاستعمالات والكثافات والبنية التحتية والجدوى.",
      en: "Comprehensive master planning for large-scale developments balancing land use, density, circulation, and commercial viability.",
    },
    deliverables: [
      { ar: "توزيع استعمالات الأراضي والكثافات", en: "Land-use distribution & density framework" },
      { ar: "ربط المخطط العام بمراحل الاستثمار", en: "Alignment of master plan with investment phases" },
    ],
  },
  {
    id: "inv-8",
    slug: "real-estate-development-management",
    order: 8,
    title: {
      ar: "إدارة التطوير العقاري",
      en: "Real Estate Development Management",
    },
    summary: {
      ar: "تمثيل المالك والمستثمر في إدارة دورة التطوير الكاملة وتنسيق الاستشاريين والمقاولين والجدول والميزانية.",
      en: "End-to-end owner representation coordinating consultants, approvals, schedules, budgets, and delivery milestones.",
    },
    deliverables: [
      { ar: "حوكمة المشروع وإدارة نطاق الاستشاريين", en: "Project governance & consultant coordination" },
      { ar: "متابعة الجدول الزمني والميزانية المعتمدة", en: "Schedule and budget control" },
    ],
  },
  {
    id: "inv-9",
    slug: "advisory-technical-due-diligence",
    order: 9,
    title: {
      ar: "الفحص الفني النافي للجهالة للاستثمار",
      en: "Investment Technical Due Diligence",
    },
    summary: {
      ar: "مراجعة الجاهزية النظامية والهندسية والتراخيص والمخاطر الفنية للأصول والمشاريع قبل الاستحواذ أو التمويل.",
      en: "Pre-acquisition and pre-financing technical audit of permits, physical condition, compliance, and CapEx exposure.",
    },
    deliverables: [
      { ar: "تدقيق التراخيص والمطابقة النظامية", en: "Permit and code compliance audit" },
      { ar: "تقدير الالتزامات الفنية وتكاليف المعالجة", en: "Technical liability & CapEx estimate" },
    ],
  },
];

/**
 * Accreditations & Strategic Partnerships Registry.
 * CRITICAL POLICY: Items with `verificationStatus: "pending_client_documentation"` remain
 * hidden (`visible: false`) on public pages until official client documentation is provided.
 */
export const accreditationRegistry: AccreditationItem[] = [
  {
    id: "acc-1",
    slug: "professional-accreditations",
    order: 1,
    category: "accreditation",
    title: {
      ar: "الاعتمادات المهنية",
      en: "Professional Accreditations",
    },
    description: {
      ar: "سجل الاعتمادات المهنية والهندسية الرسمية المعتمدة للمكتب.",
      en: "Official professional and engineering accreditations registry.",
    },
    verificationStatus: "pending_client_documentation",
    evidenceNote: {
      ar: "بانتظار إرفاق نسخ التراخيص المهنية المعتمدة وأرقامها من العميل قبل النشر.",
      en: "Pending official license numbers and supporting documentation from client prior to publication.",
    },
    visible: false,
  },
  {
    id: "acc-2",
    slug: "wafi-accreditation",
    order: 2,
    category: "qualification",
    title: {
      ar: "اعتماد وافي",
      en: "WAFI Accreditation",
    },
    description: {
      ar: "تأهيل واعتماد الإشراف على مشاريع البيع على الخارطة (وافي).",
      en: "Off-plan real estate supervision accreditation (WAFI).",
    },
    verificationStatus: "pending_client_documentation",
    evidenceNote: {
      ar: "بانتظار شهادة اعتماد وافي الرسمية ونطاق التأهيل المعتمد من العميل.",
      en: "Pending official WAFI accreditation certificate and approved scope from client.",
    },
    visible: false,
  },
  {
    id: "acc-3",
    slug: "balady-business-qualification",
    order: 3,
    category: "qualification",
    title: {
      ar: "تأهيل بلدي أعمال",
      en: "Balady Business Qualification",
    },
    description: {
      ar: "التأهيل عبر منصة بلدي أعمال لتقديم الخدمات الهندسية والبلدية.",
      en: "Qualification via Balady Business platform for municipal engineering services.",
    },
    verificationStatus: "pending_client_documentation",
    evidenceNote: {
      ar: "بانتظار مستند تأهيل بلدي أعمال وفئة التصنيف من العميل.",
      en: "Pending Balady Business qualification record and classification tier from client.",
    },
    visible: false,
  },
  {
    id: "acc-4",
    slug: "local-strategic-alliances",
    order: 4,
    category: "local_alliance",
    title: {
      ar: "التحالفات الاستراتيجية المحلية",
      en: "Local Strategic Alliances",
    },
    description: {
      ar: "شراكات وتحالفات هندسية واستشارية مع مكاتب وشركات محلية متخصصة.",
      en: "Strategic engineering and consulting alliances with specialized local firms.",
    },
    verificationStatus: "pending_client_documentation",
    evidenceNote: {
      ar: "بانتظار أسماء الشركاء المحليين المعتمدين وموافقة النشر.",
      en: "Pending approved local partner names and publication sign-off.",
    },
    visible: false,
  },
  {
    id: "acc-5",
    slug: "international-strategic-partnerships",
    order: 5,
    category: "international_partnership",
    title: {
      ar: "الشراكات الاستراتيجية الدولية",
      en: "International Strategic Partnerships",
    },
    description: {
      ar: "تعاون وشراكات دولية في التخصصات الهندسية والتطويرية المتقدمة.",
      en: "International consulting partnerships in specialized engineering and development domains.",
    },
    verificationStatus: "pending_client_documentation",
    evidenceNote: {
      ar: "بانتظار تفاصيل الشراكات الدولية الموثقة وموافقة النشر.",
      en: "Pending documented international partner details and approval.",
    },
    visible: false,
  },
  {
    id: "acc-6",
    slug: "approved-consulting-partner-delivery",
    order: 6,
    category: "partner_delivery",
    title: {
      ar: "خدمات تُقدّم عبر شركاء استشاريين معتمدين",
      en: "Services Delivered Through Approved Consulting Partners",
    },
    description: {
      ar: "نطاقات تخصصية محددة تُنفذ بالتكامل مع شركاء استشاريين معتمدين وفق متطلبات كل مشروع.",
      en: "Specialized scopes delivered in collaboration with approved consulting partners per project requirements.",
    },
    verificationStatus: "pending_client_documentation",
    evidenceNote: {
      ar: "بانتظار قائمة الشركاء الاستشاريين المعتمدين ونطاق كل شريك.",
      en: "Pending approved consulting partner roster and defined delivery scopes.",
    },
    visible: false,
  },
];
