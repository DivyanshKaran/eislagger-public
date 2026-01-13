import { Skeleton } from "@/components/ui/skeleton";

export default function ClerkDashboardLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-purple-50 dark:from-slate-900 dark:via-pink-950/20 dark:to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <Skeleton className="h-10 w-64 bg-pink-200 dark:bg-pink-900" />
          <Skeleton className="h-6 w-96 bg-pink-100 dark:bg-pink-950" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg"
            >
              <Skeleton className="h-4 w-24 mb-4 bg-pink-200 dark:bg-pink-900" />
              <Skeleton className="h-8 w-32 mb-2 bg-pink-300 dark:bg-pink-800" />
              <Skeleton className="h-3 w-20 bg-pink-100 dark:bg-pink-950" />
            </div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Large Card */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
            <Skeleton className="h-6 w-48 mb-6 bg-pink-200 dark:bg-pink-900" />
            <div className="space-y-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-12 w-12 rounded-lg bg-pink-200 dark:bg-pink-900" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4 bg-pink-200 dark:bg-pink-900" />
                    <Skeleton className="h-3 w-1/2 bg-pink-100 dark:bg-pink-950" />
                  </div>
                  <Skeleton className="h-8 w-20 rounded-lg bg-pink-300 dark:bg-pink-800" />
                </div>
              ))}
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
              <Skeleton className="h-6 w-32 mb-4 bg-pink-200 dark:bg-pink-900" />
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton
                    key={i}
                    className="h-12 w-full rounded-lg bg-pink-100 dark:bg-pink-950"
                  />
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
              <Skeleton className="h-6 w-40 mb-4 bg-pink-200 dark:bg-pink-900" />
              <Skeleton className="h-32 w-full rounded-lg bg-pink-100 dark:bg-pink-950" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
