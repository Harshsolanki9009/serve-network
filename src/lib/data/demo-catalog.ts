import type { Category, Product } from "@/types/marketplace";
import { getDraftProductBySlug } from "@/lib/data/initial-draft-catalog";

const DEMO_TIMESTAMP = "2026-01-01T00:00:00.000Z";

export const DEMO_CATEGORIES: Record<string, Category> = {
  streaming: {
    id: "demo-cat-streaming",
    name: "Streaming & Entertainment",
    slug: "streaming-entertainment",
    description: "Video, music, and digital entertainment subscriptions.",
    sort_order: 1,
    is_active: true,
    created_at: DEMO_TIMESTAMP,
    updated_at: DEMO_TIMESTAMP,
  },
  productivity: {
    id: "demo-cat-productivity",
    name: "Productivity & Office Software",
    slug: "productivity-office-software",
    description: "Office suites, cloud workspaces, and collaboration tools.",
    sort_order: 2,
    is_active: true,
    created_at: DEMO_TIMESTAMP,
    updated_at: DEMO_TIMESTAMP,
  },
  ai: {
    id: "demo-cat-ai",
    name: "AI Tools & Subscriptions",
    slug: "ai-tools-subscriptions",
    description: "AI assistants, research copilot tools, and creative AI.",
    sort_order: 3,
    is_active: true,
    created_at: DEMO_TIMESTAMP,
    updated_at: DEMO_TIMESTAMP,
  },
  developer: {
    id: "demo-cat-developer",
    name: "Developer Tools & APIs",
    slug: "developer-tools-apis",
    description: "Coding suites, repositories, and metered API access.",
    sort_order: 4,
    is_active: true,
    created_at: DEMO_TIMESTAMP,
    updated_at: DEMO_TIMESTAMP,
  },
  design: {
    id: "demo-cat-design",
    name: "Design & Creative Software",
    slug: "design-creative-software",
    description: "Design editors, prototyping tools, and visual assets.",
    sort_order: 5,
    is_active: true,
    created_at: DEMO_TIMESTAMP,
    updated_at: DEMO_TIMESTAMP,
  },
  services: {
    id: "demo-cat-services",
    name: "Digital Services",
    slug: "digital-services",
    description: "Additional digital tools and software services.",
    sort_order: 6,
    is_active: true,
    created_at: DEMO_TIMESTAMP,
    updated_at: DEMO_TIMESTAMP,
  },
};

/**
 * Presentation-only demo catalog.
 * Kept strictly separate from Supabase live records:
 * - Never inserted into the database
 * - Always badged "DEMO"
 * - Never displays invented selling prices
 * - Add to Cart and Checkout are strictly disabled
 */
export const DEMO_PRODUCTS: Product[] = [
  {
    id: "demo-netflix",
    category_id: DEMO_CATEGORIES.streaming.id,
    category: DEMO_CATEGORIES.streaming,
    name: "Netflix",
    slug: "demo-netflix",
    short_description:
      "Digital entertainment streaming subscription showcase for movies, series, and multi-device playback.",
    description:
      "Demonstration listing illustrating how streaming subscriptions appear once configured by the Serve Network administrator.\nMulti-device HD/4K streaming support depending on authorized tier\nDuration and pricing managed strictly in Admin",
    logo_url: null,
    availability_status: "available",
    is_featured: true,
    is_student_offer: false,
    offer_label: null,
    authorization_note:
      "Demo showcase item. Serve Network implies no official affiliation with Netflix.",
    is_published: true,
    sort_order: 1,
    created_at: DEMO_TIMESTAMP,
    updated_at: DEMO_TIMESTAMP,
    plans: [],
    offers: [],
    isDemo: true,
    demoFeatures: [
      "Multiple duration tiers configurable from the Admin Dashboard",
      "Clear availability indicator and fulfillment overview",
      "Demo preview only — live pricing is published from Supabase",
    ],
  },
  {
    id: "demo-prime-video",
    category_id: DEMO_CATEGORIES.streaming.id,
    category: DEMO_CATEGORIES.streaming,
    name: "Amazon Prime Video",
    slug: "demo-amazon-prime-video",
    short_description:
      "Entertainment streaming showcase supporting curated shows, cinema releases, and offline viewing.",
    description:
      "Demonstration listing for streaming entertainment plans.\nSupports flexible subscription durations when published in Supabase\nZero fabricated pricing or checkout in demo mode",
    logo_url: null,
    availability_status: "available",
    is_featured: false,
    is_student_offer: false,
    offer_label: null,
    authorization_note:
      "Demo showcase item. Serve Network implies no official affiliation with Amazon.",
    is_published: true,
    sort_order: 2,
    created_at: DEMO_TIMESTAMP,
    updated_at: DEMO_TIMESTAMP,
    plans: [],
    offers: [],
    isDemo: true,
    demoFeatures: [
      "Supports monthly, quarterly, or annual admin-configured plans",
      "Zero third-party password or OTP collection at checkout",
      "Demo preview only — checkout disabled",
    ],
  },
  {
    id: "demo-microsoft-365",
    category_id: DEMO_CATEGORIES.productivity.id,
    category: DEMO_CATEGORIES.productivity,
    name: "Microsoft 365",
    slug: "demo-microsoft-365",
    short_description:
      "Office applications, spreadsheets, presentations, and cloud collaboration workspace showcase.",
    description:
      "Demonstration listing for office and productivity software.\nWord, Excel, PowerPoint, and cloud file sync\nConfigured by admin with verified plan durations and pricing",
    logo_url: null,
    availability_status: "available",
    is_featured: true,
    is_student_offer: false,
    offer_label: null,
    authorization_note:
      "Demo showcase item. Serve Network implies no official affiliation with Microsoft.",
    is_published: true,
    sort_order: 3,
    created_at: DEMO_TIMESTAMP,
    updated_at: DEMO_TIMESTAMP,
    plans: [],
    offers: [],
    isDemo: true,
    demoFeatures: [
      "Desktop and web office suite presentation",
      "Supports personal or business plan tiers via Supabase",
      "Demo preview only — live plans managed in Admin",
    ],
  },
  {
    id: "demo-chatgpt",
    category_id: DEMO_CATEGORIES.ai.id,
    category: DEMO_CATEGORIES.ai,
    name: "ChatGPT",
    slug: "demo-chatgpt",
    short_description:
      "AI assistant subscription showcase for writing, coding assistance, research, and analysis.",
    description:
      "Demonstration listing for AI assistant tools and subscriptions.\nConversational workflows, drafting, and structured analysis\nActual selling prices and plans appear once published in Supabase",
    logo_url: null,
    availability_status: "available",
    is_featured: true,
    is_student_offer: false,
    offer_label: null,
    authorization_note:
      "Demo showcase item. Serve Network implies no official affiliation with OpenAI.",
    is_published: true,
    sort_order: 4,
    created_at: DEMO_TIMESTAMP,
    updated_at: DEMO_TIMESTAMP,
    plans: [],
    offers: [],
    isDemo: true,
    demoFeatures: [
      "AI writing, code explanation, and workflow assistance",
      "Supports single-user subscription durations",
      "Demo preview only — not purchasable",
    ],
  },
  {
    id: "demo-claude",
    category_id: DEMO_CATEGORIES.ai.id,
    category: DEMO_CATEGORIES.ai,
    name: "Claude Pro",
    slug: "demo-claude-pro",
    short_description:
      "Long-context AI reasoning, writing, and software engineering assistant showcase.",
    description:
      "Demonstration listing for AI productivity and research tools.\nDocument synthesis, structured writing, and coding workflows\nLive plan pricing configured via Admin Dashboard",
    logo_url: null,
    availability_status: "available",
    is_featured: false,
    is_student_offer: false,
    offer_label: null,
    authorization_note:
      "Demo showcase item. Serve Network implies no official affiliation with Anthropic.",
    is_published: true,
    sort_order: 5,
    created_at: DEMO_TIMESTAMP,
    updated_at: DEMO_TIMESTAMP,
    plans: [],
    offers: [],
    isDemo: true,
    demoFeatures: [
      "Long-context reasoning and document workflows",
      "Authentic Simple Icons brand vector",
      "Demo preview only — live plans configured in Supabase",
    ],
  },
  {
    id: "demo-canva",
    category_id: DEMO_CATEGORIES.design.id,
    category: DEMO_CATEGORIES.design,
    name: "Canva",
    slug: "demo-canva",
    short_description:
      "Visual design, social templates, presentations, and brand kit collaboration showcase.",
    description:
      "Demonstration listing for creative and visual design subscriptions.\nTemplates, brand kits, and presentation exports\nAvailable for creators, professionals, and teams once published",
    logo_url: null,
    availability_status: "available",
    is_featured: true,
    is_student_offer: false,
    offer_label: null,
    authorization_note:
      "Demo showcase item. Serve Network implies no official affiliation with Canva.",
    is_published: true,
    sort_order: 6,
    created_at: DEMO_TIMESTAMP,
    updated_at: DEMO_TIMESTAMP,
    plans: [],
    offers: [],
    isDemo: true,
    demoFeatures: [
      "Brand kits, presentation decks, and social graphic tools",
      "Supports creator and team seat tiers",
      "Demo preview only — checkout disabled",
    ],
  },
  {
    id: "demo-figma",
    category_id: DEMO_CATEGORIES.design.id,
    category: DEMO_CATEGORIES.design,
    name: "Figma",
    slug: "demo-figma",
    short_description:
      "Collaborative UI design, design systems, and interactive prototyping software showcase.",
    description:
      "Demonstration listing for UI/UX design subscriptions.\nComponent libraries, multiplayer canvas, and dev handoff\nManaged by Serve Network admin via Supabase",
    logo_url: null,
    availability_status: "available",
    is_featured: false,
    is_student_offer: false,
    offer_label: null,
    authorization_note:
      "Demo showcase item. Serve Network implies no official affiliation with Figma.",
    is_published: true,
    sort_order: 7,
    created_at: DEMO_TIMESTAMP,
    updated_at: DEMO_TIMESTAMP,
    plans: [],
    offers: [],
    isDemo: true,
    demoFeatures: [
      "Interactive prototyping and shared component libraries",
      "Authentic Simple Icons brand vector",
      "Demo preview only — checkout disabled",
    ],
  },
  {
    id: "demo-github",
    category_id: DEMO_CATEGORIES.developer.id,
    category: DEMO_CATEGORIES.developer,
    name: "GitHub",
    slug: "demo-github",
    short_description:
      "Developer code hosting, CI/CD workflows, and AI coding plan showcase.",
    description:
      "Demonstration listing for developer tools and repository plans.\nPrivate workflows, automation minutes, and code review tooling\nLive pricing configured via Admin Dashboard",
    logo_url: null,
    availability_status: "available",
    is_featured: false,
    is_student_offer: false,
    offer_label: null,
    authorization_note:
      "Demo showcase item. Serve Network implies no official affiliation with GitHub.",
    is_published: true,
    sort_order: 8,
    created_at: DEMO_TIMESTAMP,
    updated_at: DEMO_TIMESTAMP,
    plans: [],
    offers: [],
    isDemo: true,
    demoFeatures: [
      "Repository collaboration and workflow automation",
      "Authentic Simple Icons brand vector",
      "Demo preview only — not purchasable",
    ],
  },
  {
    id: "demo-generic-api",
    category_id: DEMO_CATEGORIES.developer.id,
    category: DEMO_CATEGORIES.developer,
    name: "Generic API Access",
    slug: "demo-generic-api-access",
    short_description:
      "Structured developer API access showcase detailing access model, validity, usage limits, and server-side delivery.",
    description:
      "Demonstration listing illustrating how developer API products are presented on Serve Network.\nScoped API token provisioning after manual payment verification\nClear quota and validity window per plan tier\nNo private API keys exposed in client code",
    logo_url: null,
    availability_status: "available",
    is_featured: false,
    is_student_offer: false,
    offer_label: null,
    authorization_note:
      "Demo showcase item. API delivery is handled securely server-side after verification.",
    is_published: true,
    sort_order: 9,
    created_at: DEMO_TIMESTAMP,
    updated_at: DEMO_TIMESTAMP,
    plans: [],
    offers: [],
    isDemo: true,
    demoFeatures: [
      "Server-side scoped credential provisioning",
      "Explicit rate limits and token validity per plan",
      "Demo preview only — live plans published in Supabase",
    ],
    apiDeliveryDetails: {
      accessMethod: "Scoped API key / server-side endpoint provisioning",
      validity: "Defined per active plan duration (e.g. 30 days / 12 months)",
      usageLimits: "Explicit request or token quota configured per plan tier",
      deliveryMethod:
        "Secure server-side delivery post manual UPI verification (never exposed in frontend code)",
    },
  },
  {
    id: "demo-generic-productivity",
    category_id: DEMO_CATEGORIES.productivity.id,
    category: DEMO_CATEGORIES.productivity,
    name: "Generic Productivity Suite",
    slug: "demo-generic-productivity-suite",
    short_description:
      "All-in-one notes, task tracking, and team knowledge base workspace showcase.",
    description:
      "Demonstration listing for digital productivity and knowledge software.\nStructured documents, databases, and shared team spaces\nActual selling prices are configured in Admin",
    logo_url: null,
    availability_status: "available",
    is_featured: false,
    is_student_offer: false,
    offer_label: null,
    authorization_note: "Demo showcase item for catalog presentation.",
    is_published: true,
    sort_order: 10,
    created_at: DEMO_TIMESTAMP,
    updated_at: DEMO_TIMESTAMP,
    plans: [],
    offers: [],
    isDemo: true,
    demoFeatures: [
      "Organized team wikis, tasks, and knowledge bases",
      "Clean claymorphism product presentation",
      "Demo preview only — not purchasable",
    ],
  },
];

export function getDemoProductBySlug(slug: string): Product | null {
  return (
    DEMO_PRODUCTS.find((item) => item.slug === slug) ??
    getDraftProductBySlug(slug)
  );
}
