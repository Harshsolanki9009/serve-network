import type { Category, Product } from "@/types/marketplace";

const DRAFT_TIMESTAMP = "2027-01-01T00:00:00.000Z";

export const DRAFT_CATEGORIES: Record<string, Category> = {
  ott: {
    id: "draft-cat-ott",
    name: "OTT, Music & Streaming",
    slug: "ott-music-streaming",
    description:
      "Video streaming, music subscriptions, and entertainment plans across multiple durations.",
    sort_order: 1,
    is_active: true,
    created_at: DRAFT_TIMESTAMP,
    updated_at: DRAFT_TIMESTAMP,
  },
  design: {
    id: "draft-cat-design",
    name: "Design & Editing",
    slug: "design-editing",
    description:
      "Creative graphic design, photo retouching, and video editing software listings.",
    sort_order: 2,
    is_active: true,
    created_at: DRAFT_TIMESTAMP,
    updated_at: DRAFT_TIMESTAMP,
  },
  ai: {
    id: "draft-cat-ai",
    name: "AI Tools",
    slug: "ai-tools",
    description:
      "AI writing assistants, presentation generators, and productivity AI plans.",
    sort_order: 3,
    is_active: true,
    created_at: DRAFT_TIMESTAMP,
    updated_at: DRAFT_TIMESTAMP,
  },
  courses: {
    id: "draft-cat-courses",
    name: "Courses & Education",
    slug: "courses-education",
    description:
      "Online learning platforms and professional certification access plans.",
    sort_order: 4,
    is_active: true,
    created_at: DRAFT_TIMESTAMP,
    updated_at: DRAFT_TIMESTAMP,
  },
  software: {
    id: "draft-cat-software",
    name: "Other Software",
    slug: "other-software",
    description:
      "Office suites, OS editions, and CAD / 3D engineering software listings.",
    sort_order: 5,
    is_active: true,
    created_at: DRAFT_TIMESTAMP,
    updated_at: DRAFT_TIMESTAMP,
  },
};

export interface DraftListingSeed {
  id: string;
  categoryKey: keyof typeof DRAFT_CATEGORIES;
  name: string;
  slug: string;
  validity: string;
  priceInr: number;
  shortDescription: string;
  description: string;
  activationMethod: string;
  warrantyInfo: string;
  importantNotes?: string;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  popularityScore: number;
  offerLabel?: string | null;
}

const DRAFT_SEEDS: DraftListingSeed[] = [
  // OTT, Music & Streaming (10)
  {
    id: "draft-jiohotstar-super-1m",
    categoryKey: "ott",
    name: "JioHotstar Super",
    slug: "draft-jiohotstar-super-1m",
    validity: "1 Month",
    priceInr: 79,
    shortDescription: "OTT streaming plan — 1 Month validity (client draft listing).",
    description:
      "- Plan duration: 1 Month\n- Client-provided draft entry pending licensing confirmation.\n- Contact Serve Network via WhatsApp to confirm current slot availability.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification — do not assume official warranty",
    isFeatured: true,
    isBestSeller: true,
    popularityScore: 95,
  },
  {
    id: "draft-jiosaavn-1m",
    categoryKey: "ott",
    name: "JioSaavn",
    slug: "draft-jiosaavn-1m",
    validity: "1 Month",
    priceInr: 49,
    shortDescription: "Music streaming plan — 1 Month validity (client draft listing).",
    description:
      "- Plan duration: 1 Month\n- Client-provided draft entry pending authorization check.\n- Enquire on WhatsApp for availability.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 76,
  },
  {
    id: "draft-youtube-premium-1m",
    categoryKey: "ott",
    name: "YouTube Premium",
    slug: "draft-youtube-premium-1m",
    validity: "1 Month",
    priceInr: 79,
    shortDescription: "Video & streaming plan — 1 Month validity (client draft listing).",
    description:
      "- Plan duration: 1 Month\n- Draft catalog entry pending reseller verification.\n- Reach out via WhatsApp before placing an order.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    isFeatured: true,
    isBestSeller: true,
    popularityScore: 98,
  },
  {
    id: "draft-youtube-music-1m",
    categoryKey: "ott",
    name: "YouTube Music",
    slug: "draft-youtube-music-1m",
    validity: "1 Month",
    priceInr: 49,
    shortDescription: "Music streaming subscription — 1 Month validity (draft listing).",
    description:
      "- Plan duration: 1 Month\n- Client-provided draft catalog entry.\n- Confirm exact delivery terms via WhatsApp support.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 80,
  },
  {
    id: "draft-amazon-prime-video-6m",
    categoryKey: "ott",
    name: "Amazon Prime Video (6 Months)",
    slug: "draft-amazon-prime-video-6m",
    validity: "6 Months",
    priceInr: 299,
    shortDescription: "Prime Video access — 6 Months duration (client draft listing).",
    description:
      "- Plan duration: 6 Months\n- Client-submitted draft catalog item.\n- Enquire on WhatsApp for activation method and slot check.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    isBestSeller: true,
    popularityScore: 91,
  },
  {
    id: "draft-amazon-prime-video-1m",
    categoryKey: "ott",
    name: "Amazon Prime Video (1 Month)",
    slug: "draft-amazon-prime-video-1m",
    validity: "1 Month",
    priceInr: 99,
    shortDescription: "Prime Video access — 1 Month duration (client draft listing).",
    description:
      "- Plan duration: 1 Month\n- Client-submitted draft catalog item.\n- Enquire on WhatsApp to confirm current stock.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 84,
  },
  {
    id: "draft-amazon-music-1m",
    categoryKey: "ott",
    name: "Amazon Music",
    slug: "draft-amazon-music-1m",
    validity: "1 Month",
    priceInr: 89,
    shortDescription: "Music streaming subscription — 1 Month validity (draft listing).",
    description:
      "- Plan duration: 1 Month\n- Client-submitted draft catalog item.\n- Details shared after enquiry.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 70,
  },
  {
    id: "draft-gaana-plus-3m",
    categoryKey: "ott",
    name: "Gaana Plus",
    slug: "draft-gaana-plus-3m",
    validity: "3 Months",
    priceInr: 149,
    shortDescription: "Audio streaming subscription — 3 Months validity (draft listing).",
    description:
      "- Plan duration: 3 Months\n- Client-provided draft entry.\n- Confirm availability via WhatsApp support.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 72,
  },
  {
    id: "draft-spotify-3m",
    categoryKey: "ott",
    name: "Spotify",
    slug: "draft-spotify-3m",
    validity: "3 Months",
    priceInr: 199,
    shortDescription: "Music streaming plan — 3 Months validity (client draft listing).",
    description:
      "- Plan duration: 3 Months\n- Draft catalog listing pending distributor verification.\n- Enquire on WhatsApp for slot status.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    isBestSeller: true,
    popularityScore: 93,
  },
  {
    id: "draft-crunchyroll-1m",
    categoryKey: "ott",
    name: "Crunchyroll",
    slug: "draft-crunchyroll-1m",
    validity: "1 Month",
    priceInr: 49,
    shortDescription: "Anime streaming plan — 1 Month validity (client draft listing).",
    description:
      "- Plan duration: 1 Month\n- Client-submitted draft entry.\n- Enquire on WhatsApp for terms and availability.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 81,
  },

  // Design & Editing (7)
  {
    id: "draft-adobe-express-1y",
    categoryKey: "design",
    name: "Adobe Express",
    slug: "draft-adobe-express-1y",
    validity: "1 Year",
    priceInr: 399,
    shortDescription: "Design tool listing — 1 Year validity (client draft listing).",
    description:
      "- Duration: 1 Year\n- Draft catalog item pending licensing review.\n- Contact support via WhatsApp for confirmation.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 78,
  },
  {
    id: "draft-adobe-photoshop-lt",
    categoryKey: "design",
    name: "Adobe Photoshop",
    slug: "draft-adobe-photoshop-lt",
    validity: "Lifetime",
    priceInr: 299,
    shortDescription: "Image editing listing — Lifetime duration note (draft listing).",
    description:
      "- Listed duration: Lifetime (per client draft sheet)\n- Unpublished draft pending distribution and licensing review.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification — verify license terms in Admin",
    isBestSeller: true,
    popularityScore: 89,
  },
  {
    id: "draft-adobe-premiere-pro-lt",
    categoryKey: "design",
    name: "Adobe Premiere Pro",
    slug: "draft-adobe-premiere-pro-lt",
    validity: "Lifetime",
    priceInr: 299,
    shortDescription: "Video editing listing — Lifetime duration note (draft listing).",
    description:
      "- Listed duration: Lifetime (per client draft sheet)\n- Unpublished draft pending licensing verification.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 86,
  },
  {
    id: "draft-canva-pro-3y",
    categoryKey: "design",
    name: "Canva Pro",
    slug: "draft-canva-pro-3y",
    validity: "3 Years",
    priceInr: 199,
    shortDescription: "Creative design plan — 3 Years validity (client draft listing).",
    description:
      "- Duration: 3 Years\n- Draft catalog entry awaiting team verification.\n- Enquire on WhatsApp before ordering.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    isFeatured: true,
    isBestSeller: true,
    popularityScore: 97,
  },
  {
    id: "draft-capcut-pro-lt",
    categoryKey: "design",
    name: "CapCut Pro",
    slug: "draft-capcut-pro-lt",
    validity: "Lifetime",
    priceInr: 299,
    shortDescription: "Video editing software — Lifetime duration note (draft listing).",
    description:
      "- Listed duration: Lifetime (per client draft sheet)\n- Draft listing pending admin confirmation.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 85,
  },
  {
    id: "draft-photoroom-1m",
    categoryKey: "design",
    name: "Photoroom",
    slug: "draft-photoroom-1m",
    validity: "1 Month",
    priceInr: 499,
    shortDescription: "Background & studio photo editor — 1 Month validity (draft listing).",
    description:
      "- Duration: 1 Month\n- Draft catalog item pending fulfillment setup.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 73,
  },
  {
    id: "draft-figma-education-pro-2y",
    categoryKey: "design",
    name: "Figma Education Pro",
    slug: "draft-figma-education-pro-2y",
    validity: "2 Years",
    priceInr: 999,
    shortDescription: "UI prototyping workspace — 2 Years validity (draft listing).",
    description:
      "- Duration: 2 Years\n- Draft listing pending verification.\n- Contact Serve Network via WhatsApp to confirm eligibility requirements.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    isFeatured: true,
    popularityScore: 87,
  },

  // AI Tools (7)
  {
    id: "draft-beautiful-ai-1y",
    categoryKey: "ai",
    name: "Beautiful.ai",
    slug: "draft-beautiful-ai-1y",
    validity: "1 Year",
    priceInr: 499,
    shortDescription: "AI presentation builder — 1 Year validity (client draft listing).",
    description:
      "- Duration: 1 Year\n- Draft AI subscription listing awaiting verification.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 77,
  },
  {
    id: "draft-gemini-plus-12m",
    categoryKey: "ai",
    name: "Gemini Plus",
    slug: "draft-gemini-plus-12m",
    validity: "12 Months",
    priceInr: 299,
    shortDescription: "AI assistant plan — 12 Months · Card Required (draft listing).",
    description:
      "- Duration: 12 Months\n- Client note: Card Required\n- Unpublished draft pending verification before active sale.",
    activationMethod: "Card Required (confirm on WhatsApp)",
    warrantyInfo: "Pending admin verification",
    importantNotes: "Card Required per client listing notes.",
    offerLabel: "Card Required",
    isFeatured: true,
    popularityScore: 90,
  },
  {
    id: "draft-chatgpt-business-1m",
    categoryKey: "ai",
    name: "ChatGPT Business",
    slug: "draft-chatgpt-business-1m",
    validity: "1 Month",
    priceInr: 199,
    shortDescription: "Workspace AI plan — 1 Month · Card Required (draft listing).",
    description:
      "- Duration: 1 Month\n- Client note: Card Required\n- Unpublished draft listing pending confirmation.",
    activationMethod: "Card Required (confirm on WhatsApp)",
    warrantyInfo: "Pending admin verification",
    importantNotes: "Card Required per client listing notes.",
    offerLabel: "Card Required",
    popularityScore: 88,
  },
  {
    id: "draft-chatgpt-plus-warranty-1m",
    categoryKey: "ai",
    name: "ChatGPT Plus (Warranty)",
    slug: "draft-chatgpt-plus-warranty-1m",
    validity: "1 Month",
    priceInr: 899,
    shortDescription: "AI assistant subscription — 1 Month · Warranty tier (draft listing).",
    description:
      "- Duration: 1 Month\n- Variant: Warranty tier (per client sheet)\n- Unpublished draft pending admin verification of exact warranty terms.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Warranty tier (exact terms set by admin before publishing)",
    offerLabel: "Warranty",
    isFeatured: true,
    isBestSeller: true,
    popularityScore: 96,
  },
  {
    id: "draft-chatgpt-plus-no-warranty-1m",
    categoryKey: "ai",
    name: "ChatGPT Plus (No Warranty)",
    slug: "draft-chatgpt-plus-no-warranty-1m",
    validity: "1 Month",
    priceInr: 499,
    shortDescription: "AI assistant subscription — 1 Month · No Warranty tier (draft listing).",
    description:
      "- Duration: 1 Month\n- Variant: No Warranty (per client sheet)\n- Unpublished draft pending admin review.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "No Warranty (as specified in draft listing)",
    offerLabel: "No Warranty",
    popularityScore: 92,
  },
  {
    id: "draft-muse-ai-1b",
    categoryKey: "ai",
    name: "Muse AI (1 Billion)",
    slug: "draft-muse-ai-1b",
    validity: "1 Billion",
    priceInr: 149,
    shortDescription: "AI platform tier — 1 Billion quota tier (client draft listing).",
    description:
      "- Tier: 1 Billion\n- Unpublished draft listing pending admin configuration.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 74,
  },
  {
    id: "draft-muse-ai-2b",
    categoryKey: "ai",
    name: "Muse AI (2 Billion)",
    slug: "draft-muse-ai-2b",
    validity: "2 Billion",
    priceInr: 199,
    shortDescription: "AI platform tier — 2 Billion quota tier (client draft listing).",
    description:
      "- Tier: 2 Billion\n- Unpublished draft listing pending admin configuration.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 75,
  },

  // Courses & Education (3)
  {
    id: "draft-udemy-1m",
    categoryKey: "courses",
    name: "Udemy",
    slug: "draft-udemy-1m",
    validity: "1 Month",
    priceInr: 499,
    shortDescription: "Online learning plan — 1 Month · Full Mail Access (draft listing).",
    description:
      "- Duration: 1 Month\n- Client note: Full Mail Access\n- Draft listing awaiting admin verification before active release.",
    activationMethod: "Full Mail Access (confirm on WhatsApp)",
    warrantyInfo: "Pending admin verification",
    importantNotes: "Full Mail Access noted on client draft sheet.",
    offerLabel: "Full Mail Access",
    isFeatured: true,
    isBestSeller: true,
    popularityScore: 88,
  },
  {
    id: "draft-coursera-pro-1y",
    categoryKey: "courses",
    name: "Coursera Pro",
    slug: "draft-coursera-pro-1y",
    validity: "1 Year",
    priceInr: 999,
    shortDescription: "Course & specialization catalog — 1 Year validity (draft listing).",
    description:
      "- Duration: 1 Year\n- Draft education subscription awaiting admin review.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    isFeatured: true,
    popularityScore: 86,
  },
  {
    id: "draft-edx-pro-12m",
    categoryKey: "courses",
    name: "edX Pro",
    slug: "draft-edx-pro-12m",
    validity: "12 Months",
    priceInr: 799,
    shortDescription: "Online university courses — 12 Months validity (draft listing).",
    description:
      "- Duration: 12 Months\n- Draft catalog entry pending admin verification.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 82,
  },

  // Other Software (8)
  {
    id: "draft-microsoft-copilot-1m",
    categoryKey: "software",
    name: "Microsoft Copilot",
    slug: "draft-microsoft-copilot-1m",
    validity: "1 Month",
    priceInr: 199,
    shortDescription: "AI productivity add-on — 1 Month validity (client draft listing).",
    description:
      "- Duration: 1 Month\n- Draft catalog listing awaiting verification.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 84,
  },
  {
    id: "draft-microsoft-365-plus-1y",
    categoryKey: "software",
    name: "Microsoft 365 Plus",
    slug: "draft-microsoft-365-plus-1y",
    validity: "1 Year",
    priceInr: 499,
    shortDescription: "Office suite subscription — 1 Year validity (client draft listing).",
    description:
      "- Duration: 1 Year\n- Draft productivity software listing awaiting admin verification.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    isFeatured: true,
    isBestSeller: true,
    popularityScore: 94,
  },
  {
    id: "draft-windows-11-pro",
    categoryKey: "software",
    name: "Windows 11 Pro",
    slug: "draft-windows-11-pro",
    validity: "Standard Listing",
    priceInr: 499,
    shortDescription: "Desktop OS software listing — ₹499 (client draft listing).",
    description:
      "- Listed price: ₹499\n- Draft software listing pending distributor licensing verification.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification — confirm license type before publishing",
    isBestSeller: true,
    popularityScore: 91,
  },
  {
    id: "draft-autocad-3y",
    categoryKey: "software",
    name: "AutoCAD",
    slug: "draft-autocad-3y",
    validity: "3 Years",
    priceInr: 499,
    shortDescription: "CAD drafting software — 3 Years validity (client draft listing).",
    description:
      "- Duration: 3 Years\n- Draft engineering software listing pending licensing confirmation.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 87,
  },
  {
    id: "draft-3ds-max-3y",
    categoryKey: "software",
    name: "3ds Max",
    slug: "draft-3ds-max-3y",
    validity: "3 Years",
    priceInr: 499,
    shortDescription: "3D modeling & rendering — 3 Years validity (client draft listing).",
    description:
      "- Duration: 3 Years\n- Draft 3D software listing awaiting admin verification.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 79,
  },
  {
    id: "draft-maya-3y",
    categoryKey: "software",
    name: "Maya",
    slug: "draft-maya-3y",
    validity: "3 Years",
    priceInr: 499,
    shortDescription: "3D animation & VFX suite — 3 Years validity (client draft listing).",
    description:
      "- Duration: 3 Years\n- Draft 3D animation listing pending admin verification.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 78,
  },
  {
    id: "draft-fusion-3y",
    categoryKey: "software",
    name: "Fusion",
    slug: "draft-fusion-3y",
    validity: "3 Years",
    priceInr: 499,
    shortDescription: "CAD/CAM design software — 3 Years validity (client draft listing).",
    description:
      "- Duration: 3 Years\n- Draft CAD software listing pending admin verification.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    popularityScore: 76,
  },
  {
    id: "draft-autodesk-plans-3y",
    categoryKey: "software",
    name: "Autodesk Plans",
    slug: "draft-autodesk-plans-3y",
    validity: "3 Years",
    priceInr: 1999,
    shortDescription: "Autodesk multi-tool suite plan — 3 Years validity (draft listing).",
    description:
      "- Duration: 3 Years\n- Draft bundle listing awaiting admin licensing & distribution review.",
    activationMethod: "Configured after WhatsApp verification",
    warrantyInfo: "Pending admin verification",
    isFeatured: true,
    popularityScore: 85,
  },
];

export const INITIAL_DRAFT_PRODUCTS: Product[] = DRAFT_SEEDS.map((seed, idx) => {
  const category = DRAFT_CATEGORIES[seed.categoryKey];
  return {
    id: seed.id,
    category_id: category.id,
    name: seed.name,
    slug: seed.slug,
    short_description: seed.shortDescription,
    description: seed.description,
    logo_url: null,
    availability_status: "available",
    is_featured: Boolean(seed.isFeatured),
    is_best_seller: Boolean(seed.isBestSeller),
    popularity_score: seed.popularityScore,
    is_student_offer: false,
    offer_label: seed.offerLabel ?? null,
    authorization_note:
      "Client-provided draft listing. Licensing and distribution rights are unverified until confirmed and published by the Serve Network administrator.",
    activation_method: seed.activationMethod,
    activation_instructions:
      "Click Buy via WhatsApp or contact Serve Network support to confirm exact delivery and activation steps once verified.",
    warranty_info: seed.warrantyInfo,
    important_notes: seed.importantNotes ?? null,
    external_links: [],
    is_published: false,
    sort_order: idx + 1,
    created_at: DRAFT_TIMESTAMP,
    updated_at: DRAFT_TIMESTAMP,
    category,
    plans: [],
    offers: [],
    isDemo: true,
    isDraftListing: true,
    draftPriceInr: seed.priceInr,
    draftValidity: seed.validity,
  };
});

export function getDraftProductBySlug(slug: string): Product | null {
  return INITIAL_DRAFT_PRODUCTS.find((p) => p.slug === slug) ?? null;
}

export { DRAFT_SEEDS };
