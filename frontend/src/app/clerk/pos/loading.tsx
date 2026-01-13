import { Skeleton } from "@/components/ui/skeleton";

export default function POSLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-purple-50 dark:from-slate-900 dark:via-pink-950/20 dark:to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left - Product Selection */}
          <div className="lg:col-span-2 space-y-6">
            {/* Search Bar */}
            <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-lg">
              <Skeleton className="h-12 w-full rounded-lg bg-pink-200 dark:bg-pink-900" />
            </div>

            {/* Categories */}
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
              <Skeleton className="h-6 w-32 mb-4 bg-pink-200 dark:bg-pink-900" />
              <div className="flex gap-3 overflow-x-auto pb-2">
                {[...Array(6)].map((_, i) => (
                  <Skeleton
                    key={i}
                    className="h-10 w-24 rounded-lg bg-pink-100 dark:bg-pink-950 flex-shrink-0"
                  />
                ))}
              </div>
            </div>

            {/* Products Grid */}
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg">
              <Skeleton className="h-6 w-40 mb-6 bg-pink-200 dark:bg-pink-900" />
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[...Array(9)].map((_, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-lg border border-pink-100 dark:border-pink-900"
                  >
                    <Skeleton className="h-32 w-full rounded-lg mb-3 bg-pink-200 dark:bg-pink-900" />
                    <Skeleton className="h-4 w-3/4 mb-2 bg-pink-200 dark:bg-pink-900" />
                    <Skeleton className="h-6 w-20 bg-pink-300 dark:bg-pink-800" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right - Cart */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg sticky top-6">
              <Skeleton className="h-6 w-32 mb-6 bg-pink-200 dark:bg-pink-900" />

              {/* Cart Items */}
              <div className="space-y-4 mb-6">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-16 w-16 rounded-lg bg-pink-200 dark:bg-pink-900" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-full bg-pink-200 dark:bg-pink-900" />
                      <Skeleton className="h-3 w-20 bg-pink-100 dark:bg-pink-950" />
                    </div>
                    <Skeleton className="h-8 w-8 rounded-lg bg-pink-200 dark:bg-pink-900" />
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="space-y-3 pt-4 border-t border-pink-200 dark:border-pink-800">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-20 bg-pink-100 dark:bg-pink-950" />
                  <Skeleton className="h-4 w-16 bg-pink-200 dark:bg-pink-900" />
                </div>
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-16 bg-pink-100 dark:bg-pink-950" />
                  <Skeleton className="h-4 w-16 bg-pink-200 dark:bg-pink-900" />
                </div>
                <div className="flex justify-between pt-2 border-t border-pink-200 dark:border-pink-800">
                  <Skeleton className="h-6 w-20 bg-pink-200 dark:bg-pink-900" />
                  <Skeleton className="h-6 w-24 bg-pink-300 dark:bg-pink-800" />
                </div>
              </div>

              {/* Checkout Button */}
              <Skeleton className="h-12 w-full rounded-lg mt-6 bg-pink-300 dark:bg-pink-800" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
