import Link from "next/link";
import { cn } from "cn";
import { SITE_NAME } from "@/lib/constants";

interface ServeLogoProps {
  href?: string;
  showWordmark?: boolean;
  className?: string;
  size?: "sm" | "md";
}

export function ServeLogo({
  href = "/",
  showWordmark = true,
  className,
  size = "md",
}: ServeLogoProps) {
  const iconDimensions = size === "sm" ? "size-8" : "size-9";

  const content = (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-xl border border-[#7296D4]/25 bg-gradient-to-br from-[#7296D4] to-[#5E82C4] text-white shadow-[4px_4px_12px_rgba(114,150,212,0.28),-2px_-2px_8px_rgba(255,255,255,0.9)]",
          iconDimensions
        )}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={size === "sm" ? "size-4" : "size-4.5"}
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M5 7.5C5 6.11929 6.11929 5 7.5 5H16.5C17.8807 5 19 6.11929 19 7.5C19 8.88071 17.8807 10 16.5 10H9.5C7.01472 10 5 12.0147 5 14.5V16.5C5 17.8807 6.11929 19 7.5 19H16.5C17.8807 19 19 17.8807 19 16.5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <circle cx="16.5" cy="14.5" r="1.5" fill="currentColor" />
        </svg>
      </span>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="text-[15px] font-semibold tracking-tight text-foreground">
            {SITE_NAME}
          </span>
        </span>
      )}
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link
      href={href}
      className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {content}
    </Link>
  );
}
