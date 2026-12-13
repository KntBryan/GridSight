import * as React from "react";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  isDark?: boolean;
}

/**
 * Base GPU-composited shimmer skeleton placeholder.
 */
export function Skeleton({ isDark, className = "", ...props }: SkeletonProps) {
  const surface =
    isDark === true
      ? "bg-white/[0.07] after:via-white/[0.08]"
      : isDark === false
      ? "bg-slate-200/75 after:via-white/60"
      : "bg-slate-200/75 after:via-white/60 dark:bg-white/[0.07] dark:after:via-white/[0.08]";

  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden rounded-xl ${surface} after:absolute after:inset-0 after:-translate-x-full after:animate-shimmer after:bg-gradient-to-r after:from-transparent after:to-transparent ${className}`}
      {...props}
    />
  );
}

export function SkeletonCard({ isDark, className = "" }: { isDark?: boolean; className?: string }) {
  const borderBg =
    isDark === true
      ? "border-white/10 bg-[#0b1a2e]"
      : isDark === false
      ? "border-slate-200 bg-white shadow-sm"
      : "border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#0b1a2e]";

  return (
    <div aria-hidden="true" className={`rounded-2xl border p-4 sm:p-6 space-y-3 ${borderBg} ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <Skeleton isDark={isDark} className="h-5 w-28 rounded-full" />
        <Skeleton isDark={isDark} className="h-4 w-20" />
      </div>
      <Skeleton isDark={isDark} className="h-5 w-3/4" />
      <Skeleton isDark={isDark} className="h-4 w-full" />
      <Skeleton isDark={isDark} className="h-4 w-2/3" />
    </div>
  );
}

export function SkeletonList({
  rows = 4,
  isDark,
  className = "",
}: {
  rows?: number;
  isDark?: boolean;
  className?: string;
}) {
  const borderBg =
    isDark === true
      ? "border-white/10 bg-[#0b1a2e] divide-white/10"
      : isDark === false
      ? "border-slate-200 bg-white shadow-sm divide-slate-100"
      : "border-slate-200 bg-white shadow-sm divide-slate-100 dark:border-white/10 dark:bg-[#0b1a2e] dark:divide-white/10";

  return (
    <div aria-hidden="true" className={`rounded-2xl border divide-y overflow-hidden ${borderBg} ${className}`}>
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <Skeleton isDark={isDark} className="h-9 w-9 shrink-0 rounded-xl" />
            <div className="space-y-2 flex-1 max-w-md">
              <Skeleton isDark={isDark} className="h-4 w-3/4" />
              <Skeleton isDark={isDark} className="h-3 w-1/2" />
            </div>
          </div>
          <Skeleton isDark={isDark} className="h-7 w-20 shrink-0 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonTable({
  rows = 5,
  columns = 4,
  isDark,
  className = "",
}: {
  rows?: number;
  columns?: number;
  isDark?: boolean;
  className?: string;
}) {
  const borderBg =
    isDark === true
      ? "border-white/10 bg-[#0f1e30] divide-white/10"
      : isDark === false
      ? "border-slate-200 bg-white shadow-sm divide-slate-100"
      : "border-slate-200 bg-white shadow-sm divide-slate-100 dark:border-white/10 dark:bg-[#0f1e30] dark:divide-white/10";

  return (
    <div aria-hidden="true" className={`rounded-2xl border divide-y overflow-hidden ${borderBg} ${className}`}>
      <div className="px-5 py-3.5 grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: columns }).map((_, idx) => (
          <Skeleton key={idx} isDark={isDark} className="h-3 w-20" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div
          key={rIdx}
          className="px-5 py-4 grid gap-4 items-center"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }).map((_, cIdx) => (
            <Skeleton key={cIdx} isDark={isDark} className={`h-4 ${cIdx === 0 ? "w-4/5" : "w-3/5"}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonMapPanel({ isDark, className = "" }: { isDark?: boolean; className?: string }) {
  const borderBg =
    isDark === true
      ? "border-white/10 bg-[#0b1a2e]"
      : isDark === false
      ? "border-slate-200 bg-white shadow-sm"
      : "border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#0b1a2e]";

  return (
    <div aria-hidden="true" className={`rounded-2xl border p-4 space-y-4 ${borderBg} ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton isDark={isDark} className="h-9 w-56 rounded-xl" />
        <div className="flex gap-2">
          <Skeleton isDark={isDark} className="h-8 w-20 rounded-full" />
          <Skeleton isDark={isDark} className="h-8 w-20 rounded-full" />
        </div>
      </div>
      <Skeleton isDark={isDark} className="h-[360px] w-full rounded-xl" />
    </div>
  );
}
