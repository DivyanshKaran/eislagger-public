import Link from "next/link";
import { Home, BarChart3, IceCream } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ExecutiveNotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-indigo-50 to-violet-50 dark:from-slate-900 dark:via-indigo-950/20 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="w-32 h-32 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-full flex items-center justify-center shadow-2xl animate-bounce-subtle">
              <IceCream className="w-16 h-16 text-white" />
            </div>
            <div className="absolute -top-2 -right-2 w-12 h-12 bg-violet-400 rounded-full flex items-center justify-center shadow-lg">
              <span className="text-2xl">?</span>
            </div>
          </div>
        </div>

        <h1 className="text-9xl font-bold bg-gradient-to-r from-indigo-600 to-violet-700 bg-clip-text text-transparent mb-4">
          404
        </h1>

        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
          Report Not Found
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 max-w-md mx-auto">
          The report or page you&apos;re looking for doesn&apos;t exist. Return
          to your dashboard to view available analytics.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button
            asChild
            className="bg-gradient-to-r from-indigo-600 to-violet-700 hover:from-indigo-700 hover:to-violet-800 text-white shadow-lg"
          >
            <Link href="/executive/analytics">
              <BarChart3 className="w-4 h-4 mr-2" />
              View Analytics
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            className="border-2 border-indigo-300 dark:border-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
          >
            <Link href="/executive/dashboard">
              <Home className="w-4 h-4 mr-2" />
              Dashboard
            </Link>
          </Button>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Quick Links
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              href="/executive/budget"
              className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Budget Overview
            </Link>
            <span className="text-gray-300 dark:text-gray-600">•</span>
            <Link
              href="/executive/map"
              className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Location Map
            </Link>
            <span className="text-gray-300 dark:text-gray-600">•</span>
            <Link
              href="/executive/email"
              className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Messages
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
