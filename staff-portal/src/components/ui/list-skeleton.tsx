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