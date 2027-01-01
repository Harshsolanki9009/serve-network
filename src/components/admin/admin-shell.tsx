"use client";

import { Suspense, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgeCheck,
  ExternalLink,
  FolderTree,
  Layers,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Package,
  Percent,
  Settings,
  ShoppingCart,
  Users,
} from "lucide-react";
import { cn } from "cn";
import { ServeLogo } from "@/components/brand/serve-logo";
import { AdminLogoutButton } from "@/components/admin/admin-logout-button";
import { AdminToastProvider } from "@/components/admin/admin-toast";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export const ADMIN_NAV_ITEMS = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Categories", href: "/admin/categories", icon: FolderTree },
  { label: "Subscription Plans", href: "/admin/plans", icon: Layers },
  { label: "Offers & Discounts", href: "/admin/offers", icon: Percent },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Enquiries", href: "/admin/enquiries", icon: MessageSquare },
  { label: "Payment Verification", href: "/admin/payments", icon: BadgeCheck },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Website Settings", href: "/admin/settings", icon: Settings },
] as const;

function SidebarNav({
  currentPath,
  onNavigate,
}: {
  currentPath?: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Admin sections" className="space-y-1">
      {ADMIN_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          currentPath !== undefined &&
          (item.href === "/admin"
            ? currentPath === "/admin"
            : currentPath.startsWith(item.href));

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-200",
              isActive
                ? "bg-primary font-semibold text-white shadow-[4px_6px_14px_rgba(29,95,214,0.28)]"
                : "text-muted-foreground hover:bg-[#F4F7FC] hover:text-foreground"
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function ActiveSidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return <SidebarNav currentPath={pathname} onNavigate={onNavigate} />;
}

interface AdminShellProps {
  adminEmail: string;
  title: string;
  description?: string;
  children: ReactNode;
}

export function AdminShell({
  adminEmail,
  title,
  description,
  children,
}: AdminShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <AdminToastProvider>
      <div className="flex min-h-screen w-full min-w-0 overflow-x-clip bg-background text-foreground">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-white/95 lg:flex">
          <div className="flex h-16 items-center border-b border-border px-5">
            <ServeLogo href="/admin" size="sm" />
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-5">
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-subtle-foreground uppercase">
              Administration
            </p>
            <Suspense fallback={<SidebarNav />}>
              <ActiveSidebarNav />
            </Suspense>
          </div>
          <div className="border-t border-border p-4 text-xs text-muted-foreground">
            <p className="truncate font-mono text-[11px] font-medium text-foreground">
              {adminEmail}
            </p>
            <p className="mt-0.5 text-[11px] text-subtle-foreground">
              Single Authorized Admin
            </p>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-white/88 px-4 backdrop-blur-md sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Open admin menu"
                    className="size-11 lg:hidden"
                  >
                    <Menu className="size-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="left"
                  className="w-[min(86vw,300px)] border-r border-border bg-white p-0 text-foreground"
                >
                  <SheetHeader className="border-b border-border px-5 py-4 text-left">
                    <SheetTitle>
                      <ServeLogo href="/admin" size="sm" />
                    </SheetTitle>
                  </SheetHeader>
                  <div className="p-3">
                    <Suspense
                      fallback={
                        <SidebarNav onNavigate={() => setMobileOpen(false)} />
                      }
                    >
                      <ActiveSidebarNav
                        onNavigate={() => setMobileOpen(false)}
                      />
                    </Suspense>
                  </div>
                </SheetContent>
              </Sheet>

              <div className="min-w-0">
                <h1 className="truncate text-base font-bold text-foreground sm:text-lg">
                  {title}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <Button
                variant="ghost"
                size="sm"
                asChild
                className="hidden sm:inline-flex"
              >
                <Link href="/" target="_blank" rel="noopener noreferrer">
                  <span>Storefront</span>
                  <ExternalLink className="size-3.5" />
                </Link>
              </Button>
              <AdminLogoutButton />
            </div>
          </header>

          <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto w-full min-w-0 max-w-6xl space-y-6">
              {description ? (
                <p className="text-sm text-muted-foreground">{description}</p>
              ) : null}
              {children}
            </div>
          </main>
        </div>
      </div>
    </AdminToastProvider>
  );
}
