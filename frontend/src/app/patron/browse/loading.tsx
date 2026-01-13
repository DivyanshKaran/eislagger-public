import { Skeleton } from "@/components/ui/skeleton";

export default function BrowseLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-rose-50 to-pink-50 dark:from-slate-900 dark:via-rose-950/20 dark:to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <Skeleton className="h-10 w-64 bg-rose-200 dark:bg-rose-900" />
          <Skeleton className="h-6 w-96 bg-rose-100 dark:bg-rose-950" />
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <Skeleton className="h-12 flex-1 rounded-lg bg-rose-200 dark:bg-rose-900" />
          <Skeleton className="h-12 w-32 rounded-lg bg-rose-200 dark:bg-rose-900" />
          <Skeleton className="h-12 w-32 rounded-lg bg-rose-200 dark:bg-rose-900" />
        </div>

        {/* Categories */}
        <div className="flex gap-3 overflow-x-auto pb-2">
          {[...Array(8)].map((_, i) => (
            <Skeleton
              key={i}
              className="h-10 w-28 rounded-full bg-rose-100 dark:bg-rose-950 flex-shrink-0"
            />
          ))}
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-lg"
            >
              <Skeleton className="h-48 w-full bg-rose-200 dark:bg-rose-900" />
              <div className="p-4 space-y-3">
                <Skeleton className="h-5 w-3/4 bg-rose-200 dark:bg-rose-900" />
                <Skeleton className="h-4 w-full bg-rose-100 dark:bg-rose-950" />
                <Skeleton className="h-4 w-2/3 bg-rose-100 dark:bg-rose-950" />
                <div className="flex items-center justify-between pt-2">
                  <Skeleton className="h-6 w-20 bg-rose-300 dark:bg-rose-800" />
                  <Skeleton className="h-9 w-9 rounded-lg bg-rose-200 dark:bg-rose-900" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="flex justify-center gap-2 pt-6">
          {[...Array(5)].map((_, i) => (
            <Skeleton
              key={i}
              className="h-10 w-10 rounded-lg bg-rose-200 dark:bg-rose-900"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
