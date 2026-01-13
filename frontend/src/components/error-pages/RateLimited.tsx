import { Timer, RefreshCw, Home, IceCream } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function RateLimited() {
  const [countdown, setCountdown] = useState(60);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-slate-900 dark:via-amber-950/20 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        {/* Icon */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="w-32 h-32 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full flex items-center justify-center shadow-2xl">
              <Timer className="w-16 h-16 text-white animate-pulse" />
            </div>
            <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg">
              <IceCream className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        {/* Error Code */}
        <h1 className="text-9xl font-bold bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent mb-4">
          429
        </h1>

        {/* Message */}
        <h2 className="text-4xl font-bold text-gray-800 dark:text-white mb-4">
          Too Many Requests
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-2">
          Whoa there! Slow down a bit.
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">
          You&apos;ve made too many requests in a short time. Please wait a
          moment before trying again.
        </p>

        {/* Countdown Timer */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-8 shadow-lg max-w-md mx-auto mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Timer className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            <h3 className="font-semibold text-gray-800 dark:text-white">
              Please Wait
            </h3>
          </div>
          <div className="text-6xl font-bold text-amber-600 dark:text-amber-400 mb-2">
            {countdown}s
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            You can try again after the timer reaches zero
          </p>
          <div className="mt-4 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-amber-500 to-orange-600 h-full transition-all duration-1000 ease-linear"
              style={{ width: `${((60 - countdown) / 60) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg max-w-md mx-auto mb-8">
          <h3 className="font-semibold text-gray-800 dark:text-white mb-4">
            Why Rate Limiting?
          </h3>
          <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2 text-left">
            <li className="flex items-start gap-2">
              <span className="text-amber-500 mt-1">•</span>
              <span>Protects our servers from overload</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-500 mt-1">•</span>
              <span>Ensures fair usage for all users</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-500 mt-1">•</span>
              <span>Prevents automated abuse</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-500 mt-1">•</span>
              <span>Maintains service quality</span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button
            onClick={handleRetry}
            disabled={countdown > 0}
            className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            {countdown > 0 ? `Wait ${countdown}s` : "Try Again"}
          </Button>

          <Button
            asChild
            variant="outline"
            className="border-2 border-amber-300 dark:border-amber-700 hover:bg-amber-50 dark:hover:bg-amber-900/20"
          >
            <Link href="/">
              <Home className="w-4 h-4 mr-2" />
              Go Home
            </Link>
          </Button>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-10 left-10 w-20 h-20 bg-amber-300/30 dark:bg-amber-600/20 rounded-full blur-2xl"></div>
        <div className="absolute bottom-10 right-10 w-32 h-32 bg-orange-300/30 dark:bg-orange-600/20 rounded-full blur-2xl"></div>
      </div>
    </div>
  );
}
