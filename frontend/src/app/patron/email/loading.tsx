import { Skeleton } from "@/components/ui/skeleton";

export default function PatronEmailLoading() {
  return (
    <div className="h-screen bg-gradient-to-br from-orange-50 via-rose-50 to-pink-50 dark:from-slate-900 dark:via-rose-950/20 dark:to-slate-900 flex">
      {/* Sidebar */}
      <div className="w-80 bg-rose-50 dark:bg-slate-800 border-r border-rose-200 dark:border-rose-800 shadow-xl flex flex-col">
        {/* Category Filters */}
        <div className="p-6 border-b border-rose-200 dark:border-rose-800">
          <div className="flex items-center justify-between mb-4">
            <Skeleton className="h-6 w-32 bg-rose-200 dark:bg-rose-900" />
            <Skeleton className="h-8 w-24 rounded-xl bg-rose-200 dark:bg-rose-900" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[...Array(6)].map((_, i) => (
              <Skeleton
                key={i}
                className="h-10 rounded-xl bg-rose-100 dark:bg-rose-950"
              />
            ))}
          </div>
        </div>

        {/* Email List */}
        <div className="p-6 space-y-3 flex-1 overflow-y-auto">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="p-4 rounded-xl bg-white dark:bg-slate-700">
              <div className="flex items-start gap-3">
                <Skeleton className="w-10 h-10 rounded-full bg-rose-200 dark:bg-rose-900" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4 bg-rose-200 dark:bg-rose-900" />
                  <Skeleton className="h-3 w-full bg-rose-100 dark:bg-rose-950" />
                  <Skeleton className="h-3 w-2/3 bg-rose-100 dark:bg-rose-950" />
                  <div className="flex gap-2 mt-2">
                    <Skeleton className="h-5 w-16 rounded-full bg-rose-200 dark:bg-rose-900" />
                    <Skeleton className="h-5 w-12 rounded-full bg-rose-100 dark:bg-rose-950" />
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
        <div className="p-6 border-b border-rose-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Skeleton className="w-12 h-12 rounded-full bg-rose-200 dark:bg-rose-900" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-48 bg-rose-200 dark:bg-rose-900" />
                <Skeleton className="h-3 w-32 bg-rose-100 dark:bg-rose-950" />
              </div>
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-10 w-10 rounded-lg bg-rose-200 dark:bg-rose-900" />
              <Skeleton className="h-10 w-10 rounded-lg bg-rose-200 dark:bg-rose-900" />
              <Skeleton className="h-10 w-10 rounded-lg bg-rose-200 dark:bg-rose-900" />
            </div>
          </div>
          <Skeleton className="h-6 w-2/3 bg-rose-200 dark:bg-rose-900" />
        </div>

        {/* Email Body */}
        <div className="flex-1 p-6 overflow-y-auto bg-white dark:bg-slate-800">
          <div className="max-w-4xl mx-auto space-y-4">
            <Skeleton className="h-4 w-full bg-rose-100 dark:bg-rose-950" />
            <Skeleton className="h-4 w-full bg-rose-100 dark:bg-rose-950" />
            <Skeleton className="h-4 w-3/4 bg-rose-100 dark:bg-rose-950" />
            <Skeleton className="h-4 w-full bg-rose-100 dark:bg-rose-950" />
            <Skeleton className="h-4 w-5/6 bg-rose-100 dark:bg-rose-950" />
            <div className="py-4" />
            <Skeleton className="h-4 w-full bg-rose-100 dark:bg-rose-950" />
            <Skeleton className="h-4 w-full bg-rose-100 dark:bg-rose-950" />
            <Skeleton className="h-4 w-2/3 bg-rose-100 dark:bg-rose-950" />
          </div>
        </div>
      </div>
    </div>
  );
}
