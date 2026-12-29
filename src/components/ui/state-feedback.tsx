import type { ReactNode } from "react";
import { AlertCircle, Inbox } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "clay-card flex flex-col items-center justify-center px-6 py-12 text-center",
        className
      )}
    >
      <div className="mb-4 flex size-12 items-center justify-center rounded-2xl border border-border bg-surface-secondary text-muted-foreground">
        {icon ?? <Inbox className="size-5" aria-hidden="true" />}
      </div>
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function ErrorState({
  title = "Unable to load content",
  description,
  onRetry,
  retryLabel = "Try again",
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "clay-card flex flex-col items-center justify-center border-destructive/30 px-6 py-12 text-center",
        className
      )}
    >
      <div className="mb-4 flex size-12 items-center justify-center rounded-2xl border border-destructive/25 bg-destructive/10 text-destructive">
        <AlertCircle className="size-5" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {onRetry ? (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="mt-5"
        >
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}

interface CardGridSkeletonProps {
  count?: number;
  className?: string;
}

export function CardGridSkeleton({
  count = 6,
  className,
}: CardGridSkeletonProps) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading items"
      className={cn(
        "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
        className
      )}
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="clay-card flex flex-col gap-4 p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <Skeleton className="size-12 rounded-2xl bg-surface-secondary" />
            <Skeleton className="h-5 w-20 rounded-full bg-surface-secondary" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-5 w-2/3 bg-surface-secondary" />
            <Skeleton className="h-4 w-full bg-surface-secondary" />
            <Skeleton className="h-4 w-4/5 bg-surface-secondary" />
          </div>
          <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
            <Skeleton className="h-5 w-20 bg-surface-secondary" />
            <Skeleton className="h-9 w-28 rounded-xl bg-surface-secondary" />
          </div>
        </div>
      ))}
    </div>
  );
}
