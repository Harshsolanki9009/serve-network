import type { AvailabilityStatus } from "@/types/marketplace";

export const SITE_NAME = "SERVE NETWORK";
export const SITE_DISPLAY_NAME = "Serve Network";
export const SITE_TAGLINE = "Your One-Stop Digital Store";
export const HERO_HEADING = "Everything Digital, All in One Place.";
export const HERO_SUPPORTING_TEXT =
  "Explore Premium Digital Tools, Entertainment, AI Subscriptions and Online Learning.";
export const SITE_SUPPORTING_TAGLINE = HERO_SUPPORTING_TEXT;

export const ABOUT_DESCRIPTION =
  "Serve Network is your one-stop digital marketplace for software subscriptions, OTT & music plans, design & editing utilities, AI productivity tools, and online learning resources—backed by clear pricing, WhatsApp order enquiries, and dedicated customer support.";

export const DEFAULT_SUPPORT_EMAIL = "lodhiboss99@gmail.com";
export const DEFAULT_COMMUNITY_INVITE_URL =
  "https://chat.whatsapp.com/EDmcyXkPnOK26Oe62BN2Pu?s=cl&p=a&iam=2";
export const DEFAULT_COMMUNITY_QR_IMAGE = "/images/whatsapp-community-qr.jpg";
export const DEFAULT_WHATSAPP_SUPPORT_CHAT_URL =
  "https://wa.me/message/PWS4KUFR5FVXM1?src=qr";
export const DEFAULT_WHATSAPP_SUPPORT_QR_IMAGE =
  "/images/whatsapp-support-qr.png";
export const OFFICIAL_LOGO_IMAGE = "/images/serve-network-logo.jpg";

export const PRIMARY_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Marketplace", href: "/marketplace" },
  { label: "Categories", href: "/categories" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Cart", href: "/cart" },
] as const;

export const LEGAL_NAV_LINKS = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Refund Policy", href: "/refund-policy" },
] as const;

export const COMPLIANCE_DISCLOSURE =
  "Serve Network displays catalog plans managed by the store administrator. Unverified draft listings require licensing and distribution confirmation before active publication. Third-party trademarks belong to their respective owners and do not imply official endorsement or partnership.";

export const AVAILABILITY_LABELS: Record<AvailabilityStatus, string> = {
  available: "Available",
  limited: "Limited Slots",
  unavailable: "Unavailable",
};

export type CategoryAccentKey =
  | "blue"
  | "indigo"
  | "sky"
  | "cyan"
  | "slate";

export interface CategoryBlueprint {
  name: string;
  slug: string;
  description: string;
  highlights: string[];
  accent: CategoryAccentKey;
  iconKey:
    | "ott"
    | "design"
    | "ai"
    | "courses"
    | "software";
}

export const STOREFRONT_CATEGORIES: CategoryBlueprint[] = [
  {
    name: "OTT, Music & Streaming",
    slug: "ott-music-streaming",
    description:
      "Entertainment, music streaming, and anime subscription plans across monthly and multi-month durations.",
    highlights: ["Video & music platforms", "1M / 3M / 6M durations"],
    accent: "blue",
    iconKey: "ott",
  },
  {
    name: "Design & Editing",
    slug: "design-editing",
    description:
      "Creative design, video editing, photo retouching, and UI prototyping tools.",
    highlights: ["Creator & editing tools", "Annual & extended plans"],
    accent: "indigo",
    iconKey: "design",
  },
  {
    name: "AI Tools",
    slug: "ai-tools",
    description:
      "AI assistants, presentation creators, and generation workspaces with clear plan notes.",
    highlights: ["Conversational & slide AI", "Clear warranty & card notes"],
    accent: "sky",
    iconKey: "ai",
  },
  {
    name: "Courses & Education",
    slug: "courses-education",
    description:
      "Online learning platforms and professional course access plans.",
    highlights: ["Self-paced learning", "Annual & monthly access"],
    accent: "cyan",
    iconKey: "courses",
  },
  {
    name: "Other Software",
    slug: "other-software",
    description:
      "Productivity suites, operating systems, CAD engineering tools, and software bundles.",
    highlights: ["Office, OS & CAD utilities", "Multi-year & suite options"],
    accent: "slate",
    iconKey: "software",
  },
];
