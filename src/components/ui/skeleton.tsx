import type * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  );
}

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
  label?: string;
}

export function TableSkeleton({
  rows = 5,
  columns = 5,
  label = "Carregando...",
}: TableSkeletonProps) {
  return (
    <div role="status" aria-busy="true" data-slot="table-skeleton" className="space-y-3 py-2">
      <span className="sr-only">{label}</span>
      <div className="grid gap-3 border-b pb-3" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: columns }).map((_, idx) => (
          <Skeleton key={`head-${idx}`} className="h-4 w-3/4" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div
          key={`row-${rIdx}`}
          className="grid items-center gap-3 py-1"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }).map((__, cIdx) => (
            <Skeleton
              key={`cell-${rIdx}-${cIdx}`}
              className={cn("h-4", cIdx === 0 ? "w-5/6" : "w-2/3")}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

interface CardSkeletonProps {
  label?: string;
  lines?: number;
  className?: string;
}

export function CardSkeleton({
  label = "Carregando...",
  lines = 2,
  className,
}: CardSkeletonProps) {
  return (
    <Card role="status" aria-busy="true" data-slot="card-skeleton" className={className}>
      <span className="sr-only">{label}</span>
      <CardHeader className="space-y-2 pb-2">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-4 rounded-full" />
        </div>
        <Skeleton className="h-3 w-40" />
      </CardHeader>
      <CardContent className="space-y-2">
        <Skeleton className="h-7 w-32" />
        {lines > 1 && <Skeleton className="h-3 w-24" />}
      </CardContent>
    </Card>
  );
}
