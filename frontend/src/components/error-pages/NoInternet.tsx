"use client";

import { WifiOff, RefreshCw, IceCream } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NoInternet() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-yellow-50 dark:from-slate-900 dark:via-red-950/20 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        {/* Icon */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="w-32 h-32 bg-gradient-to-br from-red-500 to-orange-600 rounded-full flex items-center justify-center shadow-2xl">
              <WifiOff className="w-16 h-16 text-white" />
            </div>
            <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-orange-400 rounded-full flex items-center justify-center shadow-lg animate-pulse">
              <IceCream className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        {/* Message */}
        <h1 className="text-5xl font-bold text-gray-800 dark:text-white mb-4">
          No Internet Connection
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-2">
          Oops! It looks like you&apos;re offline.
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">
          Please check your internet connection and try again. Make sure your
          Wi-Fi or mobile data is turned on.
        </p>

        {/* Action Button */}
        <Button
          onClick={handleRetry}
          className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white shadow-lg hover:shadow-xl transition-all"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Try Again
        </Button>

        {/* Tips */}
        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
            Troubleshooting Tips:
          </p>
          <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2 max-w-md mx-auto text-left">
            <li className="flex items-start gap-2">
              <span className="text-orange-500 mt-1">•</span>
              <span>Check if your Wi-Fi or mobile data is turned on</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orange-500 mt-1">•</span>
              <span>Try turning airplane mode on and off</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orange-500 mt-1">•</span>
              <span>Restart your router or modem</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orange-500 mt-1">•</span>
              <span>Move closer to your Wi-Fi router</span>
            </li>
          </ul>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-10 left-10 w-20 h-20 bg-red-300/30 dark:bg-red-600/20 rounded-full blur-2xl"></div>
        <div className="absolute bottom-10 right-10 w-32 h-32 bg-orange-300/30 dark:bg-orange-600/20 rounded-full blur-2xl"></div>
      </div>
    </div>
  );
}
