import { Skeleton } from "@/components/ui/skeleton";

export default function ExecutiveAnalyticsLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-indigo-50 to-violet-50 dark:from-slate-900 dark:via-indigo-950/20 dark:to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-10 w-64 bg-indigo-200 dark:bg-indigo-900" />
            <Skeleton className="h-6 w-96 bg-indigo-100 dark:bg-indigo-950" />
          </div>
          <Skeleton className="h-10 w-40 rounded-lg bg-indigo-200 dark:bg-indigo-900" />
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg"
            >
              <Skeleton className="h-4 w-24 mb-4 bg-indigo-200 dark:bg-indigo-900" />
              <Skeleton className="h-10 w-32 mb-2 bg-indigo-300 dark:bg-indigo-800" />
              <Skeleton className="h-3 w-20 bg-indigo-100 dark:bg-indigo-950" />
            </div>
          ))}
        </div>

        {/* Large Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <Skeleton className="h-6 w-48 bg-indigo-200 dark:bg-indigo-900" />
              <Skeleton className="h-8 w-32 rounded-lg bg-indigo-100 dark:bg-indigo-950" />
            </div>
            <Skeleton className="h-80 w-full rounded-lg bg-indigo-100 dark:bg-indigo-950" />
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <Skeleton className="h-6 w-48 bg-indigo-200 dark:bg-indigo-900" />
              <Skeleton className="h-8 w-32 rounded-lg bg-indigo-100 dark:bg-indigo-950" />
            </div>
            <Skeleton className="h-80 w-full rounded-lg bg-indigo-100 dark:bg-indigo-950" />
          </div>
        </div>

        {/* Full Width Chart */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <Skeleton className="h-6 w-56 bg-indigo-200 dark:bg-indigo-900" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-20 rounded-lg bg-indigo-100 dark:bg-indigo-950" />
              <Skeleton className="h-8 w-20 rounded-lg bg-indigo-100 dark:bg-indigo-950" />
              <Skeleton className="h-8 w-20 rounded-lg bg-indigo-100 dark:bg-indigo-950" />
            </div>
          </div>
          <Skeleton className="h-96 w-full rounded-lg bg-indigo-100 dark:bg-indigo-950" />
        </div>

        {/* Data Table */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
          <Skeleton className="h-6 w-48 mb-6 bg-indigo-200 dark:bg-indigo-900" />
          <div className="space-y-3">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-lg bg-indigo-200 dark:bg-indigo-900" />
                <Skeleton className="h-4 w-1/4 bg-indigo-200 dark:bg-indigo-900" />
                <Skeleton className="h-4 w-1/6 bg-indigo-100 dark:bg-indigo-950" />
                <Skeleton className="h-4 w-1/6 bg-indigo-100 dark:bg-indigo-950" />
                <Skeleton className="h-4 w-1/6 bg-indigo-100 dark:bg-indigo-950" />
                <Skeleton className="h-8 w-20 rounded-lg bg-indigo-300 dark:bg-indigo-800 ml-auto" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
