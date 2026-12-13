import { Skeleton, SkeletonCard, SkeletonTable } from "@/components/ui/skeleton";

export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b1120]">
      <div className="h-14 md:h-[70px] border-b border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#061120]/95" />
      <main className="mx-auto max-w-[1240px] px-4 py-6 sm:px-8 sm:py-8 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-3 w-32 rounded-full" />
          <Skeleton className="h-8 w-64" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <SkeletonTable rows={5} columns={5} />
      </main>
    </div>
  );
}
