import Link from "next/link";
import { cn } from "cn";
import { OFFICIAL_LOGO_IMAGE, SITE_NAME } from "@/lib/constants";

interface ServeLogoProps {
  href?: string;
  showWordmark?: boolean;
  className?: string;
  size?: "sm" | "md";
}

export function ServeLogo({
  href = "/",
  className,
  size = "md",
}: ServeLogoProps) {
  // Maintain original horizontal logo proportions (~16:9 / wide mark) without distortion
  const imgClass =
    size === "sm"
      ? "h-8 w-auto max-w-[138px] object-contain"
      : "h-9 w-auto max-w-[158px] object-contain sm:h-10 sm:max-w-[176px]";

  const content = (
    <span
      className={cn(
        "inline-flex items-center rounded-xl bg-white px-1.5 py-0.5 select-none",
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={OFFICIAL_LOGO_IMAGE}
        alt={`${SITE_NAME} Official Logo`}
        className={imgClass}
      />
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link
      href={href}
      aria-label={`${SITE_NAME} Home`}
      className="inline-flex items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {content}
    </Link>
  );
}
