"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  Users,
} from "lucide-react";
import { cn } from "cn";
import { PRIMARY_NAV_LINKS } from "@/lib/constants";
import { ServeLogo } from "@/components/brand/serve-logo";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

function isRouteActive(currentPath: string | undefined, href: string): boolean {
  if (!currentPath) return false;
  return href === "/"
    ? currentPath === "/"
    : currentPath === href || currentPath.startsWith(`${href}/`);
}

function DesktopNavLinks({ currentPath }: { currentPath?: string }) {
  return (
    <nav
      aria-label="Primary navigation"
      className="hidden items-center gap-1 lg:flex xl:gap-1.5"
    >
      {PRIMARY_NAV_LINKS.map((item) => {
        const isActive = isRouteActive(currentPath, item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "rounded-xl px-3 py-2 text-xs font-semibold tracking-wide uppercase transition-all duration-200 xl:px-3.5",
              isActive
                ? "bg-[#6D9FE8] text-white shadow-[3px_4px_12px_rgba(109,159,232,0.3)]"
                : "border border-transparent text-muted-foreground hover:border-border hover:bg-[#F7F6F2] hover:text-foreground"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function DesktopNavActive() {
  const pathname = usePathname();
  return <DesktopNavLinks currentPath={pathname} />;
}

function MobileNavLinks({
  currentPath,
  onNavigate,
}: {
  currentPath?: string;
  onNavigate: () => void;
}) {
  return (
    <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
      {PRIMARY_NAV_LINKS.map((item) => {
        const isActive = isRouteActive(currentPath, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200",
              isActive
                ? "bg-[#6D9FE8] text-white shadow-[3px_4px_12px_rgba(109,159,232,0.3)]"
                : "text-foreground hover:bg-surface"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function MobileNavActive({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  return <MobileNavLinks currentPath={pathname} onNavigate={onNavigate} />;
}

interface SiteHeaderProps {
  communityInviteUrl?: string | null;
}

export function SiteHeader({ communityInviteUrl }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { itemCount, hydrated, setDrawerOpen } = useCart();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-white/94 shadow-[0_4px_20px_rgba(30,35,45,0.035)] backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-2 sm:gap-4">
        {/* LEFT: Logo & Brand Name */}
        <div className="min-w-0 shrink-0">
          <ServeLogo />
        </div>

        {/* CENTER: Desktop Navigation Tabs */}
        <Suspense fallback={<DesktopNavLinks />}>
          <DesktopNavActive />
        </Suspense>

        {/* RIGHT: Search, Cart, Admin & Mobile Hamburger */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Button
            variant="outline"
            size="icon"
            asChild
            aria-label="Search marketplace"
            title="Search marketplace"
            className="hidden sm:inline-flex"
          >
            <Link href="/marketplace">
              <Search className="size-4 text-muted-foreground" />
            </Link>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open shopping cart"
            className="min-h-11 gap-1.5 border-[#6D9FE8]/25 bg-[#EFF5FD] px-2.5 text-[#23549C] hover:bg-[#E4EEFB] sm:min-h-9 sm:gap-2 sm:px-3"
          >
            <ShoppingBag className="size-4 text-[#23549C] sm:size-3.5" />
            <span className="hidden font-semibold sm:inline">Cart</span>
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#6D9FE8] px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
              {hydrated ? itemCount : 0}
            </span>
          </Button>

          <div
            className="hidden h-5 w-px bg-border lg:block"
            aria-hidden="true"
          />

          <Button
            variant="outline"
            size="sm"
            asChild
            className="hidden border-[#A995E8]/35 bg-[#F4F1FC] text-[#4C3988] hover:bg-[#EAE3FA] lg:inline-flex"
          >
            <Link href="/admin">
              <ShieldCheck className="size-3.5" />
              <span className="font-semibold">Admin</span>
            </Link>
          </Button>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label="Open navigation menu"
                className="size-11 lg:hidden"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[min(86vw,340px)] border-l border-border bg-background p-0 text-foreground"
            >
              <SheetHeader className="border-b border-border bg-surface px-5 py-4 text-left">
                <SheetTitle>
                  <ServeLogo href="/" size="sm" />
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-4">
                <Suspense
                  fallback={
                    <MobileNavLinks onNavigate={() => setMobileOpen(false)} />
                  }
                >
                  <MobileNavActive onNavigate={() => setMobileOpen(false)} />
                </Suspense>

                <Link
                  href="/marketplace"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
                >
                  <Search className="size-4" />
                  <span>Search Marketplace</span>
                </Link>

                <div className="my-2 h-px bg-border" />

                {communityInviteUrl ? (
                  <a
                    href={communityInviteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-11 items-center gap-2.5 rounded-xl bg-[#EFF7F4] px-4 py-2.5 text-sm font-semibold text-[#225949]"
                  >
                    <Users className="size-4" />
                    <span>WhatsApp Community</span>
                  </a>
                ) : null}

                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 items-center gap-2.5 rounded-xl bg-[#F4F1FC] px-4 py-2.5 text-sm font-semibold text-[#4C3988]"
                >
                  <ShieldCheck className="size-4" />
                  <span>Admin Dashboard</span>
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
