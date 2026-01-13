import { Skeleton } from "@/components/ui/skeleton";

export default function InventoryStockLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-cyan-50 dark:from-slate-900 dark:via-blue-950/20 dark:to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-10 w-64 bg-blue-200 dark:bg-blue-900" />
            <Skeleton className="h-6 w-96 bg-blue-100 dark:bg-blue-950" />
          </div>
          <Skeleton className="h-10 w-40 rounded-lg bg-blue-200 dark:bg-blue-900" />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg"
            >
              <Skeleton className="h-4 w-24 mb-4 bg-blue-200 dark:bg-blue-900" />
              <Skeleton className="h-8 w-32 mb-2 bg-blue-300 dark:bg-blue-800" />
              <Skeleton className="h-3 w-20 bg-blue-100 dark:bg-blue-950" />
            </div>
          ))}
        </div>

        {/* Filters and Search */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
          <div className="flex flex-col md:flex-row gap-4">
            <Skeleton className="h-12 flex-1 rounded-lg bg-blue-200 dark:bg-blue-900" />
            <Skeleton className="h-12 w-40 rounded-lg bg-blue-200 dark:bg-blue-900" />
            <Skeleton className="h-12 w-40 rounded-lg bg-blue-200 dark:bg-blue-900" />
            <Skeleton className="h-12 w-32 rounded-lg bg-blue-200 dark:bg-blue-900" />
          </div>
        </div>

        {/* Inventory Table */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <Skeleton className="h-6 w-48 bg-blue-200 dark:bg-blue-900" />
            <Skeleton className="h-8 w-32 rounded-lg bg-blue-200 dark:bg-blue-900" />
          </div>

          {/* Table Header */}
          <div className="grid grid-cols-6 gap-4 mb-4 pb-3 border-b border-blue-200 dark:border-blue-800">
            <Skeleton className="h-4 w-20 bg-blue-200 dark:bg-blue-900" />
            <Skeleton className="h-4 w-24 bg-blue-200 dark:bg-blue-900" />
            <Skeleton className="h-4 w-16 bg-blue-200 dark:bg-blue-900" />
            <Skeleton className="h-4 w-20 bg-blue-200 dark:bg-blue-900" />
            <Skeleton className="h-4 w-16 bg-blue-200 dark:bg-blue-900" />
            <Skeleton className="h-4 w-20 bg-blue-200 dark:bg-blue-900" />
          </div>

          {/* Table Rows */}
          <div className="space-y-3">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="grid grid-cols-6 gap-4 items-center">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-12 w-12 rounded-lg bg-blue-200 dark:bg-blue-900" />
                  <Skeleton className="h-4 w-16 bg-blue-200 dark:bg-blue-900" />
                </div>
                <Skeleton className="h-4 w-32 bg-blue-100 dark:bg-blue-950" />
                <Skeleton className="h-4 w-12 bg-blue-100 dark:bg-blue-950" />
                <Skeleton className="h-6 w-20 rounded-full bg-blue-200 dark:bg-blue-900" />
                <Skeleton className="h-4 w-16 bg-blue-100 dark:bg-blue-950" />
                <div className="flex gap-2">
                  <Skeleton className="h-8 w-8 rounded-lg bg-blue-200 dark:bg-blue-900" />
                  <Skeleton className="h-8 w-8 rounded-lg bg-blue-200 dark:bg-blue-900" />
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex justify-between items-center mt-6 pt-6 border-t border-blue-200 dark:border-blue-800">
            <Skeleton className="h-4 w-32 bg-blue-100 dark:bg-blue-950" />
            <div className="flex gap-2">
              {[...Array(5)].map((_, i) => (
                <Skeleton
                  key={i}
                  className="h-10 w-10 rounded-lg bg-blue-200 dark:bg-blue-900"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
