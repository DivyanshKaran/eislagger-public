import { IceCream, Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-yellow-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center">
      <div className="text-center">
        {/* Animated Icon */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="w-24 h-24 bg-gradient-to-br from-orange-500 to-blue-600 rounded-full flex items-center justify-center shadow-2xl animate-bounce">
              <IceCream className="w-12 h-12 text-white" />
            </div>
            <div className="absolute inset-0 w-24 h-24 border-4 border-orange-300 dark:border-orange-700 rounded-full animate-ping opacity-75"></div>
          </div>
        </div>

        {/* Loading Text */}
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
          Loading...
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Please wait while we prepare your experience
        </p>

        {/* Spinner */}
        <div className="flex justify-center">
          <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
        </div>

        {/* Progress Dots */}
        <div className="flex justify-center gap-2 mt-6">
          <div className="w-3 h-3 bg-orange-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-3 h-3 bg-yellow-500 rounded-full animate-bounce"></div>
        </div>
      </div>
    </div>
  );
}
