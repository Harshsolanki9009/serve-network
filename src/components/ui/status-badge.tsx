import { cn } from "cn";
import { AVAILABILITY_LABELS } from "@/lib/constants";
import type { AvailabilityStatus } from "@/types/marketplace";

interface AvailabilityBadgeProps {
  status: AvailabilityStatus;
  className?: string;
}

export function AvailabilityBadge({ status, className }: AvailabilityBadgeProps) {
  const styles: Record<AvailabilityStatus, { wrapper: string; dot: string }> = {
    available: {
      wrapper: "border-[#A7CFC0]/45 bg-[#EFF7F4] text-[#225949]",
      dot: "bg-[#3C8E75]",
    },
    limited: {
      wrapper: "border-[#F5B78D]/55 bg-[#FDF4EC] text-[#7A441F]",
      dot: "bg-[#DF7E3E]",
    },
    unavailable: {
      wrapper: "border-border bg-surface-secondary text-muted-foreground",
      dot: "bg-subtle-foreground",
    },
  };

  const current = styles[status] ?? styles.available;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight",
        current.wrapper,
        className
      )}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", current.dot)} aria-hidden="true" />
      <span>{AVAILABILITY_LABELS[status]}</span>
    </span>
  );
}

interface DraftStatusBadgeProps {
  mode?: "draft" | "demo";
  className?: string;
}

export function DraftStatusBadge({
  mode = "draft",
  className,
}: DraftStatusBadgeProps) {
  const isDemo = mode === "demo";

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight",
        isDemo
          ? "border-[#A995E8]/45 bg-[#F4F1FC] text-[#4C3988]"
          : "border-[#F5B78D]/60 bg-[#FDF5EE] text-[#7D4620]",
        className
      )}
    >
      <span
        className={cn(
          "size-1.5 shrink-0 rounded-full",
          isDemo ? "bg-[#7C6FD6]" : "bg-[#DF8E56]"
        )}
        aria-hidden="true"
      />
      <span>{isDemo ? "Demo Preview" : "Draft / Pending Review"}</span>
    </span>
  );
}

export type BadgeTone =
  | "primary"
  | "secondary"
  | "blue"
  | "lavender"
  | "coral"
  | "peach"
  | "mint"
  | "neutral"
  | "demo";

interface OfferBadgeProps {
  label: string;
  tone?: BadgeTone;
  isStudent?: boolean;
  className?: string;
}

export function OfferBadge({
  label,
  tone,
  isStudent = false,
  className,
}: OfferBadgeProps) {
  const resolvedTone: BadgeTone = tone ?? (isStudent ? "coral" : "lavender");

  const toneClasses: Record<BadgeTone, string> = {
    primary: "border-[#6D9FE8]/35 bg-[#6D9FE8] text-white",
    blue: "border-[#6D9FE8]/35 bg-[#EBF2FD] text-[#23549C]",
    secondary: "border-[#A995E8]/40 bg-[#F2EFFB] text-[#4C3988]",
    lavender: "border-[#A995E8]/40 bg-[#F2EFFB] text-[#4C3988]",
    coral: "border-[#F28D83]/45 bg-[#FDF0EE] text-[#8F332B]",
    peach: "border-[#F5B78D]/50 bg-[#FDF4EC] text-[#7D4620]",
    mint: "border-[#A7CFC0]/50 bg-[#EFF7F4] text-[#225949]",
    neutral: "border-border bg-surface-secondary text-foreground",
    demo: "border-[#A995E8]/45 bg-[#F4F1FC] text-[#4C3988]",
  };

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[9.5px] leading-3.5 font-bold tracking-wide uppercase",
        toneClasses[resolvedTone],
        className
      )}
    >
      {label}
    </span>
  );
}
