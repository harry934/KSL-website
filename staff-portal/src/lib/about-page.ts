import { safeImageUrl } from "@/lib/site-image-url";

const clip = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

export const ABOUT_PAGE_VERSION = 1;

export const VALUE_THEMES = ["integrity", "professionalism", "team", "excellence"] as const;
export type ValueTheme = (typeof VALUE_THEMES)[number];

export const FLOW_ICONS = ["build", "refit", "maintain", "repair"] as const;
export type FlowIcon = (typeof FLOW_ICONS)[number];

export const VALUE_THEME_STYLE: Record<
  ValueTheme,
  { bar: string; number: string; fold: string; ink: string; copy: string; icon: string }
> = {
  integrity: { bar: "#14213d", number: "#0A3E95", fold: "#082d70", ink: "#fff", copy: "#dfe5ee", icon: "#fff" },
  professionalism: { bar: "#0A3E95", number: "#14213d", fold: "#09152e", ink: "#fff", copy: "#dfe5ee", icon: "#fff" },
  team: { bar: "#C4A35A", number: "#E2C985", fold: "#9b7c3d", ink: "#14213d", copy: "#25314a", icon: "#14213d" },
  excellence: { bar: "#eef2f8", number: "#dfe5ee", fold: "#c9d3e2", ink: "#14213d", copy: "#3d4a63", icon: "#0A3E95" },
};

export type AboutMediaPair = {
  image: string;
  hoverImage: string;
  imageAlt: string;
  hoverAlt: string;
  imageSlot: string;
};

export type AboutIncorpDate = {
  id: string;
  isoDate: string;
  dayLabel: string;
  monthLabel: string;
  title: string;
  summary: string;
};

export type AboutPurposeItem = {
  id: string;
  label: string;
  text: string;
  image: string;
  imageAlt: string;
  imageSlot: string;
};

export type AboutFlowItem = {
  id: string;
  icon: FlowIcon;
  title: string;
  text: string;
};

export type AboutValueItem = {
  id: string;
  title: string;
  text: string;
  theme: ValueTheme;
};

export type AboutPillarItem = {
  id: string;
  title: string;
  text: string;
};

export type AboutYardMetric = { strong: string; label: string };
export type AboutYardSpec = { term: string; detail: string };

export type AboutYardItem = {
  id: string;
  place: string;
  title: string;
  text: string;
  image: string;
  imageAlt: string;
  imageSlot: string;
  metrics: AboutYardMetric[];
  specs: AboutYardSpec[];
};

export type AboutPageDocument = {
  version: typeof ABOUT_PAGE_VERSION;
  hero: {
    kicker: string;
    title: string;
    lead: string;
    badges: string[];
    media: AboutMediaPair[];
  };
  incorporation: {
    kicker: string;
    title: string;
    body: string;
    dates: AboutIncorpDate[];
  };
  purpose: AboutPurposeItem[];
  flow: AboutFlowItem[];
  valuesTitle: string;
  values: AboutValueItem[];
  pillars: {
    title: string;
    lead: string;
    planHref: string;
    planLabel: string;
    items: AboutPillarItem[];
  };
  yards: {
    title: string;
    lead: string;
    items: AboutYardItem[];
  };
};

function cleanImage(value: unknown) {
  const url = safeImageUrl(value);
  return url ?? "";
}

function cleanSlot(value: unknown) {
  const text = clip(value, 96);
  return /^about\.\d{1,3}-[a-z0-9-]{1,80}$/i.test(text) ? text : "";
}

function cleanFlowIcon(value: unknown): FlowIcon {
  const id = clip(value, 20).toLowerCase();
  return (FLOW_ICONS as readonly string[]).includes(id) ? (id as FlowIcon) : "build";
}

function cleanValueTheme(value: unknown): ValueTheme {
  const id = clip(value, 20).toLowerCase();
  return (VALUE_THEMES as readonly string[]).includes(id) ? (id as ValueTheme) : "integrity";
}

function cleanHref(value: unknown) {
  const href = clip(value, 500);
  if (!href || href.includes("..") || href.includes(":") || /[\s<>"'`]/.test(href)) return "";
  if (/^docs\/[A-Za-z0-9][\w.-]*\.(pdf|docx?)$/i.test(href)) return href;
  return "";
}

function cleanId(value: unknown, fallback: string) {
  const id = clip(value, 64);
  return /^[a-z0-9-]{1,64}$/i.test(id) ? id : fallback;
}

function cleanIsoDate(value: unknown) {
  const text = clip(value, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : "";
}

export const SHIPPED_ABOUT_PAGE: AboutPageDocument = {
  version: ABOUT_PAGE_VERSION,
  hero: {
    kicker: "Who we are",
    title: "The Kenya Shipyards story",
    lead:
      "Kenya Shipyards Limited (KSL) is a state corporation under the Ministry of Defence (MOD), established to lead and catalyze shipbuilding in Eastern Africa.",
    badges: ["Incorporated · 29 Sep 2020", "Shipyards · Mombasa & Kisumu"],
    media: [
      {
        image: "img/ksl/gallery/dsc_5580-scaled.jpg",
        hoverImage: "img/ksl/gallery/repair-1.jpg",
        imageAlt: "Patrol vessel stern and propellers in the Mombasa construction hall",
        hoverAlt: "",
        imageSlot: "about.1-mombasa-shipyard-aerial-view",
      },
      {
        image: "img/ksl/linkspan.webp",
        hoverImage: "img/ksl/gallery/mv-uhuru-2-scaled.jpg",
        imageAlt: "Linkspan engineered by Kenya Shipyards Limited",
        hoverAlt: "",
        imageSlot: "about.2-marine-infrastructure-by-ksl",
      },
    ],
  },
  incorporation: {
    kicker: "Companies Act",
    title: "Incorporation",
    body:
      "Kenya Shipyards Limited (KSL) is a State Corporation incorporated as a public limited company under the Companies Act on 29 September 2020.",
    dates: [
      {
        id: "incorp-2020",
        isoDate: "2020-09-29",
        dayLabel: "29",
        monthLabel: "Sep 2020",
        title: "Company incorporated",
        summary: "Public limited company under the Companies Act",
      },
    ],
  },
  purpose: [
    {
      id: "vision",
      label: "Vision",
      text: "To be the leading catalyst in the development of the shipbuilding industry in Eastern Africa.",
      image: "img/ksl/ferry.jpg",
      imageAlt: "Passenger vessel built by Kenya Shipyards Limited",
      imageSlot: "about.4-passenger-vessel-built-by-kenya-shipyards-limite",
    },
    {
      id: "mission",
      label: "Mission",
      text: "Establish the industry through world class construction, refit, maintenance, and repair, done in a sustainable way.",
      image: "img/ksl/yard.jpg",
      imageAlt: "Work under way in the shipyard",
      imageSlot: "about.5-work-under-way-in-the-shipyard",
    },
    {
      id: "mandate",
      label: "Mandate",
      text: "Meet demand from the Kenya Navy, ministries and agencies with boats, and other public and private clients.",
      image: "img/ksl/linkspan.webp",
      imageAlt: "Marine infrastructure built by Kenya Shipyards Limited",
      imageSlot: "about.6-marine-infrastructure-built-by-kenya-shipyards-l",
    },
  ],
  flow: [
    { id: "build", icon: "build", title: "Build", text: "New vessels for the Navy, agencies, and private clients." },
    { id: "refit", icon: "refit", title: "Refit", text: "Bring a hull up to date with new systems and layouts." },
    { id: "maintain", icon: "maintain", title: "Maintain", text: "Planned servicing that keeps a vessel in class." },
    { id: "repair", icon: "repair", title: "Repair", text: "Damage fixed fast so the vessel returns to service." },
  ],
  valuesTitle: "Our Core Values",
  values: [
    { id: "integrity", title: "Integrity", text: "Ethics, honesty, and accountability. Decisions and records stay open to scrutiny.", theme: "integrity" },
    { id: "professionalism", title: "Professionalism", text: "Quality with rigor and efficiency. Work follows a method and a standard.", theme: "professionalism" },
    { id: "team", title: "Team Spirit", text: "Creativity and mutual respect. Hull, workshop, and yard crews share one job.", theme: "team" },
    { id: "excellence", title: "Excellence", text: "Continuous improvement. Each vessel or repair is a chance to do the next one better.", theme: "excellence" },
  ],
  pillars: {
    title: "Strategic Pillars",
    lead: "Five ways the strategy is carried out.",
    planHref: "docs/KSL-Strategic-Business-Plan-2024-v21-26022025-wo.pdf",
    planLabel: "Strategic Plan",
    items: [
      { id: "p1", title: "Quality", text: "ISO 9001:2015. Each job is planned, checked, recorded, and improved." },
      { id: "p2", title: "Technical Partnerships", text: "Agreements that bring technology, building assistance, and yard upgrades." },
      { id: "p3", title: "Cost Effectiveness", text: "Global quality delivered in Kenya, with local suppliers and a local team." },
      { id: "p4", title: "Research and Development", text: "Designs studied and changed for the lake, the coast, and the client." },
      { id: "p5", title: "Customer Focus", text: "The Navy, a county, or a port chooses KSL again for the next vessel." },
    ],
  },
  yards: {
    title: "Shipyard/Workshop Specifications",
    lead:
      "Mombasa Shipyard next to Kenya Navy Base, Mtongwe; Kisumu Shipyard next to Kisumu Port along Marine Drive; and Nairobi Workshop, contracted by Kenya Railways Corporation (KRC) to rehabilitate shunting locomotives.",
    items: [
      {
        id: "mombasa",
        place: "Indian Ocean · Mtongwe",
        title: "Mombasa Shipyard",
        text: "Strategic location from the Port of Mombasa lets local and foreign vessels be drawn from the water for repair and maintenance.",
        image: "img/ksl/mombasa.webp",
        imageAlt: "Mombasa Shipyard",
        imageSlot: "about.14-mombasa-shipyard",
        metrics: [
          { strong: "4,000T", label: "vessel weight" },
          { strong: "150m", label: "vessel length" },
          { strong: "6m", label: "draft" },
        ],
        specs: [
          { term: "Slipway", detail: "4000T × 150m" },
          { term: "Buildings", detail: "120m × 30m × 20m · 150m × 30m × 30m" },
          { term: "Workshops", detail: "4 workshops, batching plant" },
          { term: "Cranes", detail: "Manito 4T · 30T, 50T, 130T" },
        ],
      },
      {
        id: "kisumu",
        place: "Lake Victoria · Marine Drive",
        title: "Kisumu Shipyard",
        text: "A 106m graving dock for 10,000 DWT, two slipways for 1,300 tons, quay walls totaling 315m, and three mobile cranes.",
        image: "img/ksl/kisumu.webp",
        imageAlt: "Kisumu Shipyard",
        imageSlot: "about.15-kisumu-shipyard",
        metrics: [
          { strong: "106m", label: "graving dock" },
          { strong: "10,000 DWT", label: "dock capacity" },
          { strong: "315m", label: "quay walls" },
        ],
        specs: [
          { term: "Dry dock", detail: "106m × 10,000 DWT" },
          { term: "Slipways", detail: "84m and 42m" },
          { term: "Quay", detail: "315m, plus a workshop" },
          { term: "Cranes", detail: "60T, 130T, 260T" },
        ],
      },
      {
        id: "nairobi-hq",
        place: "Nairobi · Headquarters",
        title: "Nairobi HQ",
        text: "Main headquarters at Herufi House, Treasury Buildings. This is the office of the Managing Director and the point of contact for the company.",
        image: "img/ksl/yard.jpg",
        imageAlt: "Kenya Shipyards Limited headquarters at Herufi House",
        imageSlot: "about.17-nairobi-hq",
        metrics: [],
        specs: [],
      },
      {
        id: "nairobi-workshop",
        place: "Nairobi · Workshop",
        title: "Nairobi Workshop",
        text: "The Nairobi workshop, working with Kenya Railways Corporation, rehabilitates shunting locomotives and remanufactures locomotives with modern rail technology.",
        image: "img/ksl/yard.jpg",
        imageAlt: "Nairobi Workshop locomotive facilities",
        imageSlot: "about.16-kenya-railways-workshop",
        metrics: [],
        specs: [],
      },
    ],
  },
};

function cleanMediaPair(row: unknown, index: number): AboutMediaPair | null {
  if (!row || typeof row !== "object") return null;
  const r = row as Record<string, unknown>;
  const image = cleanImage(r.image);
  if (!image) return null;
  return {
    image,
    hoverImage: cleanImage(r.hoverImage ?? r.hover_image),
    imageAlt: clip(r.imageAlt ?? r.image_alt, 200),
    hoverAlt: clip(r.hoverAlt ?? r.hover_alt, 200),
    imageSlot: cleanSlot(r.imageSlot ?? r.image_slot),
  };
}

function cleanDate(row: unknown, index: number): AboutIncorpDate | null {
  if (!row || typeof row !== "object") return null;
  const r = row as Record<string, unknown>;
  const title = clip(r.title, 120);
  const summary = clip(r.summary, 240);
  const isoDate = cleanIsoDate(r.isoDate ?? r.iso_date);
  if (!title && !summary && !isoDate) return null;
  return {
    id: cleanId(r.id, `date-${index}`),
    isoDate,
    dayLabel: clip(r.dayLabel ?? r.day_label, 4),
    monthLabel: clip(r.monthLabel ?? r.month_label, 24),
    title,
    summary,
  };
}

function cleanPurpose(row: unknown, index: number): AboutPurposeItem | null {
  if (!row || typeof row !== "object") return null;
  const r = row as Record<string, unknown>;
  const label = clip(r.label, 40);
  const text = clip(r.text, 500);
  const image = cleanImage(r.image);
  if (!label && !text) return null;
  return {
    id: cleanId(r.id, `purpose-${index}`),
    label,
    text,
    image,
    imageAlt: clip(r.imageAlt ?? r.image_alt, 200),
    imageSlot: cleanSlot(r.imageSlot ?? r.image_slot),
  };
}

function cleanFlow(row: unknown, index: number): AboutFlowItem | null {
  if (!row || typeof row !== "object") return null;
  const r = row as Record<string, unknown>;
  const title = clip(r.title, 80);
  const text = clip(r.text, 300);
  if (!title && !text) return null;
  return {
    id: cleanId(r.id, `flow-${index}`),
    icon: cleanFlowIcon(r.icon),
    title,
    text,
  };
}

function cleanValue(row: unknown, index: number): AboutValueItem | null {
  if (!row || typeof row !== "object") return null;
  const r = row as Record<string, unknown>;
  const title = clip(r.title, 80);
  const text = clip(r.text, 400);
  if (!title && !text) return null;
  return {
    id: cleanId(r.id, `value-${index}`),
    title,
    text,
    theme: cleanValueTheme(r.theme),
  };
}

function cleanPillar(row: unknown, index: number): AboutPillarItem | null {
  if (!row || typeof row !== "object") return null;
  const r = row as Record<string, unknown>;
  const title = clip(r.title, 100);
  const text = clip(r.text, 400);
  if (!title && !text) return null;
  return { id: cleanId(r.id, `pillar-${index}`), title, text };
}

function cleanMetric(row: unknown): AboutYardMetric | null {
  if (!row || typeof row !== "object") return null;
  const r = row as Record<string, unknown>;
  const strong = clip(r.strong, 40);
  const label = clip(r.label, 80);
  if (!strong && !label) return null;
  return { strong, label };
}

function cleanSpec(row: unknown): AboutYardSpec | null {
  if (!row || typeof row !== "object") return null;
  const r = row as Record<string, unknown>;
  const term = clip(r.term ?? r.dt, 80);
  const detail = clip(r.detail ?? r.dd, 200);
  if (!term && !detail) return null;
  return { term, detail };
}

function cleanYard(row: unknown, index: number): AboutYardItem | null {
  if (!row || typeof row !== "object") return null;
  const r = row as Record<string, unknown>;
  const title = clip(r.title, 120);
  const text = clip(r.text, 600);
  if (!title && !text) return null;
  const metrics = Array.isArray(r.metrics)
    ? r.metrics.map(cleanMetric).filter((m): m is AboutYardMetric => Boolean(m)).slice(0, 8)
    : [];
  const specs = Array.isArray(r.specs)
    ? r.specs.map(cleanSpec).filter((s): s is AboutYardSpec => Boolean(s)).slice(0, 12)
    : [];
  return {
    id: cleanId(r.id, `yard-${index}`),
    place: clip(r.place, 80),
    title,
    text,
    image: cleanImage(r.image),
    imageAlt: clip(r.imageAlt ?? r.image_alt, 200),
    imageSlot: cleanSlot(r.imageSlot ?? r.image_slot),
    metrics,
    specs,
  };
}

/** Normalise admin input before save or preview. */
export function cleanAboutPage(input: unknown): AboutPageDocument {
  const base = SHIPPED_ABOUT_PAGE;
  if (!input || typeof input !== "object") return structuredClone(base);
  const raw = input as Record<string, unknown>;
  const heroRaw = (raw.hero ?? {}) as Record<string, unknown>;
  const incRaw = (raw.incorporation ?? {}) as Record<string, unknown>;
  const pillarsRaw = (raw.pillars ?? {}) as Record<string, unknown>;
  const yardsRaw = (raw.yards ?? {}) as Record<string, unknown>;

  const badges = Array.isArray(heroRaw.badges)
    ? heroRaw.badges.map((b) => clip(b, 80)).filter(Boolean).slice(0, 6)
    : base.hero.badges;
  const media = Array.isArray(heroRaw.media)
    ? heroRaw.media.map(cleanMediaPair).filter((m): m is AboutMediaPair => Boolean(m)).slice(0, 4)
    : base.hero.media;

  const dates = Array.isArray(incRaw.dates)
    ? incRaw.dates.map(cleanDate).filter((d): d is AboutIncorpDate => Boolean(d)).slice(0, 12)
    : base.incorporation.dates;

  const purpose = Array.isArray(raw.purpose)
    ? raw.purpose.map(cleanPurpose).filter((p): p is AboutPurposeItem => Boolean(p)).slice(0, 8)
    : base.purpose;
  const flow = Array.isArray(raw.flow)
    ? raw.flow.map(cleanFlow).filter((f): f is AboutFlowItem => Boolean(f)).slice(0, 8)
    : base.flow;
  const values = Array.isArray(raw.values)
    ? raw.values.map(cleanValue).filter((v): v is AboutValueItem => Boolean(v)).slice(0, 12)
    : base.values;
  const pillarItems = Array.isArray(pillarsRaw.items)
    ? pillarsRaw.items.map(cleanPillar).filter((p): p is AboutPillarItem => Boolean(p)).slice(0, 12)
    : base.pillars.items;
  const yardItems = Array.isArray(yardsRaw.items)
    ? yardsRaw.items.map(cleanYard).filter((y): y is AboutYardItem => Boolean(y)).slice(0, 12)
    : base.yards.items;

  return {
    version: ABOUT_PAGE_VERSION,
    hero: {
      kicker: clip(heroRaw.kicker, 60) || base.hero.kicker,
      title: clip(heroRaw.title, 120) || base.hero.title,
      lead: clip(heroRaw.lead, 500) || base.hero.lead,
      badges: badges.length ? badges : base.hero.badges,
      media: media.length ? media : base.hero.media,
    },
    incorporation: {
      kicker: clip(incRaw.kicker, 60) || base.incorporation.kicker,
      title: clip(incRaw.title, 120) || base.incorporation.title,
      body: clip(incRaw.body, 800) || base.incorporation.body,
      dates: dates.length ? dates : base.incorporation.dates,
    },
    purpose: purpose.length ? purpose : base.purpose,
    flow: flow.length ? flow : base.flow,
    valuesTitle: clip(raw.valuesTitle ?? raw.values_title, 120) || base.valuesTitle,
    values: values.length ? values : base.values,
    pillars: {
      title: clip(pillarsRaw.title, 120) || base.pillars.title,
      lead: clip(pillarsRaw.lead, 300) || base.pillars.lead,
      planHref: cleanHref(pillarsRaw.planHref ?? pillarsRaw.plan_href) || base.pillars.planHref,
      planLabel: clip(pillarsRaw.planLabel ?? pillarsRaw.plan_label, 80) || base.pillars.planLabel,
      items: pillarItems.length ? pillarItems : base.pillars.items,
    },
    yards: {
      title: clip(yardsRaw.title, 120) || base.yards.title,
      lead: clip(yardsRaw.lead, 600) || base.yards.lead,
      items: yardItems.length ? yardItems : base.yards.items,
    },
  };
}

export function aboutPageIsLive(value: unknown): value is AboutPageDocument {
  return Boolean(value && typeof value === "object" && (value as AboutPageDocument).version === ABOUT_PAGE_VERSION);
}