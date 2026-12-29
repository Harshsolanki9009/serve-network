"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Megaphone, X } from "lucide-react";

interface AnnouncementBarProps {
  enabled?: boolean;
  text?: string | null;
  href?: string | null;
}

export function AnnouncementBar({
  enabled = false,
  text,
  href,
}: AnnouncementBarProps) {
  const [dismissed, setDismissed] = useState(false);

  if (!enabled || !text?.trim() || dismissed) {
    return null;
  }

  return (
    <div className="border-b border-border bg-[#EEF2FA] text-xs text-foreground">
      <div className="container-page flex min-h-9 items-center justify-between gap-3 py-1.5">
        <div className="flex min-w-0 flex-1 items-center justify-center gap-2 text-center">
          <Megaphone className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
          {href ? (
            <Link
              href={href}
              className="inline-flex min-w-0 items-center gap-1 truncate font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
            >
              <span className="truncate">{text}</span>
              <ArrowUpRight className="size-3 shrink-0 text-primary" aria-hidden="true" />
            </Link>
          ) : (
            <span className="truncate font-medium text-foreground">{text}</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement"
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
