import type { AvailabilityStatus } from "@/types/marketplace";

export const SITE_NAME = "Serve Network";
export const SITE_TAGLINE = "Your Digital World. One Marketplace.";
export const SITE_SUPPORTING_TAGLINE =
  "Premium Digital Products & Services at Affordable Prices.";
export const HERO_SUPPORTING_TEXT =
  "Discover premium software, subscriptions, AI tools and digital services in one convenient place.";

export const ABOUT_DESCRIPTION =
  "Serve Network is a digital marketplace offering software subscriptions, premium digital services, AI tools, productivity solutions, and developer APIs. We aim to make digital products accessible through transparent pricing, clear plans, and reliable customer support.";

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
  "Serve Network lists only authorized digital products, subscriptions, and API plans. Third-party brand names and trademarks belong to their respective owners and do not imply official partnership or endorsement unless documented authorization exists.";

export const AVAILABILITY_LABELS: Record<AvailabilityStatus, string> = {
  available: "Available",
  limited: "Limited Slots",
  unavailable: "Currently Unavailable",
};

export type CategoryAccentKey =
  | "peach"
  | "blue"
  | "lavender"
  | "mint"
  | "coral"
  | "slate";

export interface CategoryBlueprint {
  name: string;
  slug: string;
  description: string;
  highlights: string[];
  accent: CategoryAccentKey;
  iconKey:
    | "streaming"
    | "productivity"
    | "ai"
    | "developer"
    | "design"
    | "services";
}

export const STOREFRONT_CATEGORIES: CategoryBlueprint[] = [
  {
    name: "Streaming & Entertainment",
    slug: "streaming-entertainment",
    description:
      "Video, music, and digital entertainment subscription plans for everyday viewing.",
    highlights: ["Video & OTT plans", "Flexible billing durations"],
    accent: "peach",
    iconKey: "streaming",
  },
  {
    name: "Productivity & Office Software",
    slug: "productivity-office-software",
    description:
      "Office suites, cloud storage, note workspaces, and document workflows.",
    highlights: ["Office & document tools", "Team-ready workspaces"],
    accent: "blue",
    iconKey: "productivity",
  },
  {
    name: "AI Tools & Subscriptions",
    slug: "ai-tools-subscriptions",
    description:
      "Conversational AI assistants, research tools, and creative AI subscriptions.",
    highlights: ["Assistant & research plans", "Clear duration options"],
    accent: "lavender",
    iconKey: "ai",
  },
  {
    name: "Developer Tools & APIs",
    slug: "developer-tools-apis",
    description:
      "Coding environments, version control plans, and metered API access.",
    highlights: ["Scoped API quotas", "Server-side delivery specs"],
    accent: "mint",
    iconKey: "developer",
  },
  {
    name: "Design & Creative Software",
    slug: "design-creative-software",
    description:
      "Visual design platforms, UI prototyping seats, and brand creation suites.",
    highlights: ["Design & brand kits", "Collaborative workspaces"],
    accent: "coral",
    iconKey: "design",
  },
  {
    name: "Digital Services",
    slug: "digital-services",
    description:
      "Additional digital tools, utilities, and verified software services.",
    highlights: ["Curated software utilities", "Manual verification support"],
    accent: "slate",
    iconKey: "services",
  },
];
