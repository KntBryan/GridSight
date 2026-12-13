import { Skeleton, SkeletonCard, SkeletonList } from "@/components/ui/skeleton";

export default function ReportsLoading() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#061120]">
      <div className="h-14 sm:h-[70px] border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#061120]/90" />
      <main className="mx-auto max-w-[1240px] px-4 py-6 sm:px-8 sm:py-8 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-3 w-28 rounded-full" />
          <Skeleton className="h-8 w-56" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <SkeletonList rows={4} />
      </main>
    </div>
  );
}
