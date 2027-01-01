"use client";

import { useState } from "react";
import {
  Bot,
  Briefcase,
  Code2,
  GraduationCap,
  KeyRound,
  Layers,
  Music,
  Palette,
  PlaySquare,
  Sparkles,
  Tv,
  Video,
} from "lucide-react";
import {
  siAnthropic,
  siAutodesk,
  siClaude,
  siCoursera,
  siCrunchyroll,
  siCursor,
  siEdx,
  siFigma,
  siGithub,
  siGoogle,
  siGooglegemini,
  siNetflix,
  siNotion,
  siPerplexity,
  siSpotify,
  siUdemy,
  siYoutube,
  siYoutubemusic,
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

  if (key.includes("netflix") || key.includes("youtube")) {
    return {
      panelBg: "bg-[#FFF1F2] border-[#FCA5A5]/40",
      topStrip: "bg-gradient-to-r from-[#1D5FD6] via-[#60A5FA] to-[#3B82F6]",
      badgeTone: "coral",
      categoryColor: "text-[#1D5FD6]",
    };
  }
  if (key.includes("spotify") || key.includes("jiosaavn") || key.includes("gaana")) {
    return {
      panelBg: "bg-[#EFF6FF] border-[#93C5FD]/45",
      topStrip: "bg-gradient-to-r from-[#1D5FD6] to-[#38BDF8]",
      badgeTone: "blue",
      categoryColor: "text-[#1D5FD6]",
    };
  }
  if (key.includes("prime") || key.includes("hotstar") || key.includes("crunchyroll")) {
    return {
      panelBg: "bg-[#EFF6FF] border-[#93C5FD]/45",
      topStrip: "bg-gradient-to-r from-[#2563EB] to-[#60A5FA]",
      badgeTone: "blue",
      categoryColor: "text-[#1D5FD6]",
    };
  }
  if (key.includes("adobe") || key.includes("capcut") || key.includes("photoroom") || key.includes("canva") || key.includes("figma")) {
    return {
      panelBg: "bg-[#EEF2FF] border-[#A5B4FC]/45",
      topStrip: "bg-gradient-to-r from-[#4F46E5] to-[#2563EB]",
      badgeTone: "lavender",
      categoryColor: "text-[#3730A3]",
    };
  }
  if (key.includes("chatgpt") || key.includes("gemini") || key.includes("beautiful") || key.includes("muse") || key.includes("claude")) {
    return {
      panelBg: "bg-[#F0F7FF] border-[#93C5FD]/50",
      topStrip: "bg-gradient-to-r from-[#0284C7] to-[#2563EB]",
      badgeTone: "blue",
      categoryColor: "text-[#0369A1]",
    };
  }
  if (key.includes("udemy") || key.includes("coursera") || key.includes("edx") || key.includes("course") || key.includes("education")) {
    return {
      panelBg: "bg-[#ECFEFF] border-[#67E8F9]/50",
      topStrip: "bg-gradient-to-r from-[#0891B2] to-[#1D5FD6]",
      badgeTone: "mint",
      categoryColor: "text-[#0E7490]",
    };
  }
  if (key.includes("microsoft") || key.includes("windows") || key.includes("autocad") || key.includes("3ds") || key.includes("maya") || key.includes("fusion") || key.includes("autodesk")) {
    return {
      panelBg: "bg-[#EFF6FF] border-[#BFDBFE]/60",
      topStrip: "bg-gradient-to-r from-[#1D5FD6] to-[#475569]",
      badgeTone: "blue",
      categoryColor: "text-[#1E40AF]",
    };
  }

  return {
    panelBg: "bg-[#F1F5F9] border-border",
    topStrip: "bg-gradient-to-r from-[#1D5FD6] to-[#60A5FA]",
    badgeTone: "blue",
    categoryColor: "text-[#1D5FD6]",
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

  if (key.includes("youtube music") || key.includes("youtube-music")) {
    return { path: siYoutubemusic.path, hex: `#${siYoutubemusic.hex}`, title: siYoutubemusic.title };
  }
  if (key.includes("youtube")) {
    return { path: siYoutube.path, hex: `#${siYoutube.hex}`, title: siYoutube.title };
  }
  if (key.includes("spotify")) {
    return { path: siSpotify.path, hex: `#${siSpotify.hex}`, title: siSpotify.title };
  }
  if (key.includes("crunchyroll")) {
    return { path: siCrunchyroll.path, hex: `#${siCrunchyroll.hex}`, title: siCrunchyroll.title };
  }
  if (key.includes("netflix")) {
    return { path: siNetflix.path, hex: `#${siNetflix.hex}`, title: siNetflix.title };
  }
  if (key.includes("gemini")) {
    return { path: siGooglegemini.path, hex: `#${siGooglegemini.hex}`, title: siGooglegemini.title };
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
  if (key.includes("udemy")) {
    return { path: siUdemy.path, hex: `#${siUdemy.hex}`, title: siUdemy.title };
  }
  if (key.includes("coursera")) {
    return { path: siCoursera.path, hex: `#${siCoursera.hex}`, title: siCoursera.title };
  }
  if (key.includes("edx")) {
    return { path: siEdx.path, hex: `#${siEdx.hex}`, title: siEdx.title };
  }
  if (key.includes("autodesk") || key.includes("autocad") || key.includes("3ds") || key.includes("maya") || key.includes("fusion")) {
    return { path: siAutodesk.path, hex: `#${siAutodesk.hex}`, title: siAutodesk.title };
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

  if (text.includes("music") || text.includes("saavn") || text.includes("gaana")) {
    return <Music className={cn(iconSizeClass, "text-[#1D5FD6]")} aria-hidden="true" />;
  }
  if (text.includes("prime") || text.includes("hotstar")) {
    return <PlaySquare className={cn(iconSizeClass, "text-[#1D5FD6]")} aria-hidden="true" />;
  }
  if (text.includes("premiere") || text.includes("capcut")) {
    return <Video className={cn(iconSizeClass, "text-[#3730A3]")} aria-hidden="true" />;
  }
  if (text.includes("microsoft") || text.includes("windows") || text.includes("365")) {
    return <Briefcase className={cn(iconSizeClass, "text-[#1D5FD6]")} aria-hidden="true" />;
  }
  if (text.includes("chatgpt") || text.includes("copilot") || text.includes("muse") || text.includes("beautiful")) {
    return <Bot className={cn(iconSizeClass, "text-[#0369A1]")} aria-hidden="true" />;
  }
  if (text.includes("adobe") || text.includes("canva") || text.includes("photoroom") || text.includes("design")) {
    return <Palette className={cn(iconSizeClass, "text-[#3730A3]")} aria-hidden="true" />;
  }
  if (text.includes("course") || text.includes("education")) {
    return <GraduationCap className={cn(iconSizeClass, "text-[#0E7490]")} aria-hidden="true" />;
  }
  if (text.includes("api")) {
    return <KeyRound className={cn(iconSizeClass, "text-[#1D5FD6]")} aria-hidden="true" />;
  }
  if (text.includes("ott") || text.includes("stream")) {
    return <Tv className={cn(iconSizeClass, "text-[#1D5FD6]")} aria-hidden="true" />;
  }
  if (text.includes("dev") || text.includes("code")) {
    return <Code2 className={cn(iconSizeClass, "text-[#1D5FD6]")} aria-hidden="true" />;
  }
  if (text.includes("ai")) {
    return <Sparkles className={cn(iconSizeClass, "text-[#1D5FD6]")} aria-hidden="true" />;
  }

  return <Layers className={cn(iconSizeClass, "text-[#1D5FD6]")} aria-hidden="true" />;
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
          "flex shrink-0 items-center justify-center border transition-transform duration-200 group-hover/card:scale-105 shadow-xs",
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
          "flex shrink-0 items-center justify-center border transition-transform duration-200 group-hover/card:scale-105 shadow-xs",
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
        "flex shrink-0 items-center justify-center border transition-transform duration-200 group-hover/card:scale-105 shadow-xs",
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
