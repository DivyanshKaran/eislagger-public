import { Clock, LogIn, Home, IceCream } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function SessionExpired() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-purple-50 to-blue-50 dark:from-slate-900 dark:via-purple-950/20 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        {/* Icon */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="w-32 h-32 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center shadow-2xl">
              <Clock className="w-16 h-16 text-white" />
            </div>
            <div className="absolute -top-2 -right-2 w-12 h-12 bg-orange-400 rounded-full flex items-center justify-center shadow-lg animate-pulse">
              <IceCream className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        {/* Message */}
        <h1 className="text-5xl font-bold text-gray-800 dark:text-white mb-4">
          Session Expired
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-2">
          Your session has timed out.
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">
          For your security, we&apos;ve logged you out after a period of
          inactivity. Please log in again to continue.
        </p>

        {/* Info Box */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg max-w-md mx-auto mb-8">
          <h3 className="font-semibold text-gray-800 dark:text-white mb-4">
            Why did this happen?
          </h3>
          <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2 text-left">
            <li className="flex items-start gap-2">
              <span className="text-purple-500 mt-1">•</span>
              <span>You&apos;ve been inactive for too long</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-purple-500 mt-1">•</span>
              <span>Your session token has expired</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-purple-500 mt-1">•</span>
              <span>You logged in from another device</span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button
            asChild
            className="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all"
          >
            <Link href="/auth/login">
              <LogIn className="w-4 h-4 mr-2" />
              Log In Again
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            className="border-2 border-purple-300 dark:border-purple-700 hover:bg-purple-50 dark:hover:bg-purple-900/20"
          >
            <Link href="/">
              <Home className="w-4 h-4 mr-2" />
              Go Home
            </Link>
          </Button>
        </div>

        {/* Security Tip */}
        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 max-w-md mx-auto">
            <p className="text-sm font-semibold text-blue-800 dark:text-blue-300 mb-2">
              💡 Security Tip
            </p>
            <p className="text-xs text-blue-700 dark:text-blue-400">
              Sessions expire automatically to protect your account. Always log
              out when using shared devices.
            </p>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-10 left-10 w-20 h-20 bg-purple-300/30 dark:bg-purple-600/20 rounded-full blur-2xl"></div>
        <div className="absolute bottom-10 right-10 w-32 h-32 bg-blue-300/30 dark:bg-blue-600/20 rounded-full blur-2xl"></div>
      </div>
    </div>
  );
}
