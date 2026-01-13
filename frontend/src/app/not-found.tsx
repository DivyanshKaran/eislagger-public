import Link from "next/link";
import { Home, ArrowLeft, Search, IceCream } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-yellow-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        {/* Ice Cream Icon */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="w-32 h-32 bg-gradient-to-br from-orange-500 to-blue-600 rounded-full flex items-center justify-center shadow-2xl animate-bounce-subtle">
              <IceCream className="w-16 h-16 text-white" />
            </div>
            <div className="absolute -top-2 -right-2 w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg">
              <span className="text-2xl">?</span>
            </div>
          </div>
        </div>

        {/* Error Code */}
        <h1 className="text-9xl font-bold bg-gradient-to-r from-orange-500 via-blue-600 to-yellow-500 bg-clip-text text-transparent mb-4">
          404
        </h1>

        {/* Error Message */}
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
          Page Not Found
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 max-w-md mx-auto">
          Oops! The page you're looking for has melted away. It might have been
          moved, deleted, or never existed.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button
            asChild
            className="bg-gradient-to-r from-orange-500 to-blue-600 hover:from-orange-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all"
          >
            <Link href="/">
              <Home className="w-4 h-4 mr-2" />
              Go Home
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            className="border-2 border-orange-300 dark:border-orange-700 hover:bg-orange-50 dark:hover:bg-orange-900/20"
          >
            <Link href="javascript:history.back()">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go Back
            </Link>
          </Button>
        </div>

        {/* Helpful Links */}
        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Looking for something specific?
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              href="/auth/login"
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              Login
            </Link>
            <span className="text-gray-300 dark:text-gray-600">•</span>
            <Link
              href="/auth/signup"
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              Sign Up
            </Link>
            <span className="text-gray-300 dark:text-gray-600">•</span>
            <Link
              href="/patron/browse"
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              Browse Products
            </Link>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-10 left-10 w-20 h-20 bg-orange-300/30 dark:bg-orange-600/20 rounded-full blur-2xl"></div>
        <div className="absolute bottom-10 right-10 w-32 h-32 bg-blue-300/30 dark:bg-blue-600/20 rounded-full blur-2xl"></div>
        <div className="absolute top-1/2 right-20 w-16 h-16 bg-yellow-300/30 dark:bg-yellow-600/20 rounded-full blur-2xl"></div>
      </div>
    </div>
  );
}
