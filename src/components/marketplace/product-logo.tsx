"use client";

import { useState } from "react";
import {
  Bot,
  Briefcase,
  Code2,
  KeyRound,
  Layers,
  Palette,
  PlaySquare,
  Sparkles,
  Tv,
} from "lucide-react";
import {
  siAnthropic,
  siClaude,
  siCursor,
  siFigma,
  siGithub,
  siGoogle,
  siNetflix,
  siNotion,
  siPerplexity,
} from "simple-icons";
import { cn } from "cn";

export interface ProductAccentTheme {
  panelBg: string;
  topStrip: string;
  badgeTone: "blue" | "lavender" | "coral" | "peach" | "mint" | "neutral";
  categoryColor: string;
}

export function getProductAccentTheme(
  slug?: string | null,
  name?: string | null,
  categorySlug?: string | null
): ProductAccentTheme {
  const key = `${slug ?? ""} ${name ?? ""} ${categorySlug ?? ""}`.toLowerCase();

  if (key.includes("netflix")) {
    return {
      panelBg: "bg-[#FCECED] border-[#F28D83]/30",
      topStrip: "bg-gradient-to-r from-[#F28D83] via-[#F5B78D] to-[#F28D83]/70",
      badgeTone: "coral",
      categoryColor: "text-[#A03B33]",
    };
  }
  if (key.includes("prime")) {
    return {
      panelBg: "bg-[#EBF4FD] border-[#6D9FE8]/30",
      topStrip: "bg-gradient-to-r from-[#6D9FE8] via-[#A7CFC0] to-[#6D9FE8]/75",
      badgeTone: "blue",
      categoryColor: "text-[#29589E]",
    };
  }
  if (key.includes("microsoft") || key.includes("365") || key.includes("office")) {
    return {
      panelBg: "bg-[#ECF3FD] border-[#6D9FE8]/30",
      topStrip: "bg-gradient-to-r from-[#6D9FE8] to-[#94B9EE]",
      badgeTone: "blue",
      categoryColor: "text-[#29589E]",
    };
  }
  if (key.includes("chatgpt") || key.includes("openai")) {
    return {
      panelBg: "bg-[#F3F0FC] border-[#A995E8]/30",
      topStrip: "bg-gradient-to-r from-[#A995E8] to-[#6D9FE8]",
      badgeTone: "lavender",
      categoryColor: "text-[#513D91]",
    };
  }
  if (key.includes("claude") || key.includes("anthropic")) {
    return {
      panelBg: "bg-[#FDF3EC] border-[#F5B78D]/35",
      topStrip: "bg-gradient-to-r from-[#F5B78D] to-[#F28D83]",
      badgeTone: "peach",
      categoryColor: "text-[#854A22]",
    };
  }
  if (key.includes("canva")) {
    return {
      panelBg: "bg-[#EEF1FD] border-[#A995E8]/30",
      topStrip: "bg-gradient-to-r from-[#6D9FE8] to-[#A995E8]",
      badgeTone: "lavender",
      categoryColor: "text-[#4D3B8C]",
    };
  }
  if (key.includes("figma")) {
    return {
      panelBg: "bg-[#FDF1EF] border-[#F28D83]/30",
      topStrip: "bg-gradient-to-r from-[#F28D83] to-[#A995E8]",
      badgeTone: "coral",
      categoryColor: "text-[#9A3A32]",
    };
  }
  if (key.includes("github")) {
    return {
      panelBg: "bg-[#F1F2F4] border-[#D5D6D1]",
      topStrip: "bg-gradient-to-r from-[#747780] to-[#6D9FE8]",
      badgeTone: "neutral",
      categoryColor: "text-[#464952]",
    };
  }
  if (key.includes("api") || key.includes("dev")) {
    return {
      panelBg: "bg-[#EDF6F2] border-[#A7CFC0]/45",
      topStrip: "bg-gradient-to-r from-[#A7CFC0] to-[#6D9FE8]",
      badgeTone: "mint",
      categoryColor: "text-[#225949]",
    };
  }
  if (key.includes("stream")) {
    return {
      panelBg: "bg-[#FDF4EC] border-[#F5B78D]/35",
      topStrip: "bg-gradient-to-r from-[#F5B78D] to-[#F28D83]",
      badgeTone: "peach",
      categoryColor: "text-[#854A22]",
    };
  }
  if (key.includes("ai")) {
    return {
      panelBg: "bg-[#F3F0FC] border-[#A995E8]/30",
      topStrip: "bg-gradient-to-r from-[#A995E8] to-[#6D9FE8]",
      badgeTone: "lavender",
      categoryColor: "text-[#513D91]",
    };
  }
  if (key.includes("design") || key.includes("creative")) {
    return {
      panelBg: "bg-[#FDF1F0] border-[#F28D83]/30",
      topStrip: "bg-gradient-to-r from-[#F28D83] to-[#F5B78D]",
      badgeTone: "coral",
      categoryColor: "text-[#9A3A32]",
    };
  }
  if (key.includes("productiv")) {
    return {
      panelBg: "bg-[#EFF5FD] border-[#6D9FE8]/30",
      topStrip: "bg-gradient-to-r from-[#6D9FE8] to-[#A7CFC0]",
      badgeTone: "blue",
      categoryColor: "text-[#29589E]",
    };
  }

  return {
    panelBg: "bg-[#F3F4F6] border-border",
    topStrip: "bg-gradient-to-r from-[#6D9FE8] to-[#A995E8]",
    badgeTone: "blue",
    categoryColor: "text-[#29589E]",
  };
}

interface BrandVectorMatch {
  path: string;
  hex: string;
  title: string;
}

function getSimpleIconMatch(
  slug?: string | null,
  name?: string | null
): BrandVectorMatch | null {
  const key = `${slug ?? ""} ${name ?? ""}`.toLowerCase();

  if (key.includes("netflix")) {
    return { path: siNetflix.path, hex: `#${siNetflix.hex}`, title: siNetflix.title };
  }
  if (key.includes("claude")) {
    return { path: siClaude.path, hex: `#${siClaude.hex}`, title: siClaude.title };
  }
  if (key.includes("anthropic")) {
    return { path: siAnthropic.path, hex: `#${siAnthropic.hex}`, title: siAnthropic.title };
  }
  if (key.includes("perplexity")) {
    return { path: siPerplexity.path, hex: `#${siPerplexity.hex}`, title: siPerplexity.title };
  }
  if (key.includes("cursor")) {
    return { path: siCursor.path, hex: `#${siCursor.hex}`, title: siCursor.title };
  }
  if (key.includes("github")) {
    return { path: siGithub.path, hex: `#${siGithub.hex}`, title: siGithub.title };
  }
  if (key.includes("figma")) {
    return { path: siFigma.path, hex: `#${siFigma.hex}`, title: siFigma.title };
  }
  if (key.includes("notion")) {
    return { path: siNotion.path, hex: `#${siNotion.hex}`, title: siNotion.title };
  }
  if (key.includes("google")) {
    return { path: siGoogle.path, hex: `#${siGoogle.hex}`, title: siGoogle.title };
  }

  return null;
}

function FallbackBrandGlyph({
  slug,
  name,
  categorySlug,
  iconSizeClass,
}: {
  slug?: string | null;
  name?: string | null;
  categorySlug?: string | null;
  iconSizeClass: string;
}) {
  const text = `${slug ?? ""} ${name ?? ""} ${categorySlug ?? ""}`.toLowerCase();

  if (text.includes("prime")) {
    return <PlaySquare className={cn(iconSizeClass, "text-[#22599E]")} aria-hidden="true" />;
  }
  if (text.includes("microsoft") || text.includes("365") || text.includes("office")) {
    return <Briefcase className={cn(iconSizeClass, "text-[#29589E]")} aria-hidden="true" />;
  }
  if (text.includes("chatgpt") || text.includes("openai")) {
    return <Bot className={cn(iconSizeClass, "text-[#4D3B8C]")} aria-hidden="true" />;
  }
  if (text.includes("canva") || text.includes("design") || text.includes("creative")) {
    return <Palette className={cn(iconSizeClass, "text-[#4D3B8C]")} aria-hidden="true" />;
  }
  if (text.includes("api")) {
    return <KeyRound className={cn(iconSizeClass, "text-[#225949]")} aria-hidden="true" />;
  }
  if (text.includes("stream") || text.includes("entertain")) {
    return <Tv className={cn(iconSizeClass, "text-[#854A22]")} aria-hidden="true" />;
  }
  if (text.includes("dev") || text.includes("code")) {
    return <Code2 className={cn(iconSizeClass, "text-[#225949]")} aria-hidden="true" />;
  }
  if (text.includes("ai")) {
    return <Sparkles className={cn(iconSizeClass, "text-[#4D3B8C]")} aria-hidden="true" />;
  }

  return <Layers className={cn(iconSizeClass, "text-[#29589E]")} aria-hidden="true" />;
}

interface ProductLogoProps {
  name: string;
  slug?: string | null;
  logoUrl?: string | null;
  categorySlug?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function ProductLogo({
  name,
  slug,
  logoUrl,
  categorySlug,
  size = "md",
  className,
}: ProductLogoProps) {
  const [imageError, setImageError] = useState(false);

  const boxClass =
    size === "sm"
      ? "size-10 rounded-xl p-2"
      : size === "lg"
        ? "size-16 rounded-2xl p-3"
        : "size-13 rounded-2xl p-2.5";

  const iconSizeClass =
    size === "sm" ? "size-5" : size === "lg" ? "size-8" : "size-6";

  const accent = getProductAccentTheme(slug, name, categorySlug);
  const simpleMatch = getSimpleIconMatch(slug, name);

  if (logoUrl && !imageError) {
    return (
      <div
        className={cn(
          "flex shrink-0 items-center justify-center border transition-transform duration-200 group-hover/card:scale-105 shadow-[3px_4px_12px_rgba(30,35,45,0.05),-2px_-2px_8px_rgba(255,255,255,0.92)]",
          accent.panelBg,
          boxClass,
          className
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={`${name} logo`}
          loading="lazy"
          onError={() => setImageError(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  if (simpleMatch) {
    return (
      <div
        className={cn(
          "flex shrink-0 items-center justify-center border transition-transform duration-200 group-hover/card:scale-105 shadow-[3px_4px_12px_rgba(30,35,45,0.05),-2px_-2px_8px_rgba(255,255,255,0.92)]",
          accent.panelBg,
          boxClass,
          className
        )}
      >
        <svg
          role="img"
          viewBox="0 0 24 24"
          aria-label={`${name} logo`}
          className={iconSizeClass}
          fill={simpleMatch.hex}
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d={simpleMatch.path} />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center border transition-transform duration-200 group-hover/card:scale-105 shadow-[3px_4px_12px_rgba(30,35,45,0.05),-2px_-2px_8px_rgba(255,255,255,0.92)]",
        accent.panelBg,
        boxClass,
        className
      )}
    >
      <FallbackBrandGlyph
        slug={slug}
        name={name}
        categorySlug={categorySlug}
        iconSizeClass={iconSizeClass}
      />
    </div>
  );
}
