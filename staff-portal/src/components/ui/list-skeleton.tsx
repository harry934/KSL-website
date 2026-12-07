"use client";

import { cn } from "@/lib/cn";

/** Placeholder rows while an editor list loads. */
export function ListSkeleton({ rows = 6, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("space-y-3", className)} aria-busy="true" aria-label="Loading content">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="skeleton h-[52px] w-full rounded-[8px]" />
      ))}
    </div>
  );
}

/** Staff directory layout: avatar + two text lines. */
export function StaffListSkeleton({ rows = 5, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("space-y-3", className)} aria-busy="true" aria-label="Loading staff">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center gap-3 rounded-[10px] border border-[#dde5f0] bg-white p-3">
          <div className="skeleton h-11 w-11 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="skeleton h-3.5 w-40 max-w-[70%] rounded" />
            <div className="skeleton h-3 w-56 max-w-[90%] rounded" />
          </div>
          <div className="skeleton hidden h-8 w-20 rounded sm:block" />
        </div>
      ))}
    </div>
  );
}

/** Dashboard / portal cards grid. */
export function CardGridSkeleton({
  cards = 4,
  className,
}: {
  cards?: number;
  className?: string;
}) {
  return (
    <div
      className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}
      aria-busy="true"
      aria-label="Loading dashboard"
    >
      {Array.from({ length: cards }).map((_, index) => (
        <div key={index} className="ksl-card space-y-3 p-4">
          <div className="skeleton h-4 w-24 rounded" />
          <div className="skeleton h-8 w-16 rounded" />
          <div className="skeleton h-3 w-full rounded" />
        </div>
      ))}
    </div>
  );
}

/** Document / download editor rows. */
export function DocumentListSkeleton({ rows = 5, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("space-y-3", className)} aria-busy="true" aria-label="Loading documents">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="rounded-[10px] border border-[#dde5f0] bg-white p-4">
          <div className="skeleton mb-2 h-4 w-[62%] rounded" />
          <div className="skeleton mb-3 h-3 w-[38%] rounded" />
          <div className="skeleton h-9 w-28 rounded" />
        </div>
      ))}
    </div>
  );
}