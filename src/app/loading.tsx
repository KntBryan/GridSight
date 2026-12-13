import { Skeleton, SkeletonCard, SkeletonMapPanel } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#061120]">
      <div className="h-14 md:h-[70px] border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#061120]/90" />
      <main className="mx-auto max-w-[1240px] px-4 py-6 sm:px-8 sm:py-12 space-y-6">
        <div className="space-y-3">
          <Skeleton className="h-3.5 w-32 rounded-full" />
          <Skeleton className="h-9 w-72 max-w-full" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <SkeletonMapPanel />
        <div className="grid gap-4 md:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </main>
    </div>
  );
}
