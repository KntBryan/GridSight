import { Skeleton, SkeletonCard, SkeletonTable } from "@/components/ui/skeleton";

export default function AdminAccountsLoading() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b1120]">
      <div className="h-14 md:h-[70px] border-b border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#061120]/95" />
      <main className="mx-auto max-w-[1240px] px-4 py-6 sm:px-8 sm:py-8 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-3 w-28 rounded-full" />
          <Skeleton className="h-8 w-64" />
        </div>
        <SkeletonCard />
        <SkeletonTable rows={4} columns={4} />
      </main>
    </div>
  );
}
