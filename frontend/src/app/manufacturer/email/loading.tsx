import { Skeleton } from "@/components/ui/skeleton";

export default function ManufacturerEmailLoading() {
  return (
    <div className="h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-cyan-50 dark:from-slate-900 dark:via-blue-950/20 dark:to-slate-900 flex">
      {/* Sidebar */}
      <div className="w-80 bg-blue-50 dark:bg-slate-800 border-r border-blue-200 dark:border-blue-800 shadow-xl flex flex-col">
        {/* Category Filters */}
        <div className="p-6 border-b border-blue-200 dark:border-blue-800">
          <div className="flex items-center justify-between mb-4">
            <Skeleton className="h-6 w-32 bg-blue-200 dark:bg-blue-900" />
            <Skeleton className="h-8 w-24 rounded-xl bg-blue-200 dark:bg-blue-900" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[...Array(6)].map((_, i) => (
              <Skeleton
                key={i}
                className="h-10 rounded-xl bg-blue-100 dark:bg-blue-950"
              />
            ))}
          </div>
        </div>

        {/* Email List */}
        <div className="p-6 space-y-3 flex-1 overflow-y-auto">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="p-4 rounded-xl bg-white dark:bg-slate-700">
              <div className="flex items-start gap-3">
                <Skeleton className="w-10 h-10 rounded-full bg-blue-200 dark:bg-blue-900" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4 bg-blue-200 dark:bg-blue-900" />
                  <Skeleton className="h-3 w-full bg-blue-100 dark:bg-blue-950" />
                  <Skeleton className="h-3 w-2/3 bg-blue-100 dark:bg-blue-950" />
                  <div className="flex gap-2 mt-2">
                    <Skeleton className="h-5 w-16 rounded-full bg-blue-200 dark:bg-blue-900" />
                    <Skeleton className="h-5 w-12 rounded-full bg-blue-100 dark:bg-blue-950" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Email Header */}
        <div className="p-6 border-b border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Skeleton className="w-12 h-12 rounded-full bg-blue-200 dark:bg-blue-900" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-48 bg-blue-200 dark:bg-blue-900" />
                <Skeleton className="h-3 w-32 bg-blue-100 dark:bg-blue-950" />
              </div>
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-10 w-10 rounded-lg bg-blue-200 dark:bg-blue-900" />
              <Skeleton className="h-10 w-10 rounded-lg bg-blue-200 dark:bg-blue-900" />
              <Skeleton className="h-10 w-10 rounded-lg bg-blue-200 dark:bg-blue-900" />
            </div>
          </div>
          <Skeleton className="h-6 w-2/3 bg-blue-200 dark:bg-blue-900" />
        </div>

        {/* Email Body */}
        <div className="flex-1 p-6 overflow-y-auto bg-white dark:bg-slate-800">
          <div className="max-w-4xl mx-auto space-y-4">
            <Skeleton className="h-4 w-full bg-blue-100 dark:bg-blue-950" />
            <Skeleton className="h-4 w-full bg-blue-100 dark:bg-blue-950" />
            <Skeleton className="h-4 w-3/4 bg-blue-100 dark:bg-blue-950" />
            <Skeleton className="h-4 w-full bg-blue-100 dark:bg-blue-950" />
            <Skeleton className="h-4 w-5/6 bg-blue-100 dark:bg-blue-950" />
            <div className="py-4" />
            <Skeleton className="h-4 w-full bg-blue-100 dark:bg-blue-950" />
            <Skeleton className="h-4 w-full bg-blue-100 dark:bg-blue-950" />
            <Skeleton className="h-4 w-2/3 bg-blue-100 dark:bg-blue-950" />
          </div>
        </div>
      </div>
    </div>
  );
}
