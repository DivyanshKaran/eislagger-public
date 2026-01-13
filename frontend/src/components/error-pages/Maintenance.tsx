import { Wrench, Clock, IceCream, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Maintenance() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-blue-50 dark:from-slate-900 dark:via-yellow-950/20 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        {/* Icon */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="w-32 h-32 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-full flex items-center justify-center shadow-2xl">
              <Wrench className="w-16 h-16 text-white animate-pulse" />
            </div>
            <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-blue-400 rounded-full flex items-center justify-center shadow-lg">
              <IceCream className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        {/* Message */}
        <h1 className="text-5xl font-bold text-gray-800 dark:text-white mb-4">
          Under Maintenance
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-2">
          We&apos;re making things better!
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">
          EisLager is currently undergoing scheduled maintenance to improve your
          experience. We&apos;ll be back shortly.
        </p>

        {/* Estimated Time */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg max-w-md mx-auto mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            <h3 className="font-semibold text-gray-800 dark:text-white">
              Estimated Downtime
            </h3>
          </div>
          <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
            30 minutes
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            Expected to be back by 3:00 PM
          </p>
        </div>

        {/* What's Being Updated */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg max-w-md mx-auto mb-8">
          <h3 className="font-semibold text-gray-800 dark:text-white mb-4">
            What&apos;s Being Updated:
          </h3>
          <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2 text-left">
            <li className="flex items-start gap-2">
              <span className="text-yellow-500 mt-1">✓</span>
              <span>Performance improvements</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-yellow-500 mt-1">✓</span>
              <span>Security updates</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-yellow-500 mt-1">✓</span>
              <span>New features and enhancements</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-yellow-500 mt-1">✓</span>
              <span>Bug fixes</span>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div className="pt-8 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Need urgent assistance?
          </p>
          <Button
            variant="outline"
            className="border-2 border-yellow-300 dark:border-yellow-700 hover:bg-yellow-50 dark:hover:bg-yellow-900/20"
          >
            <Mail className="w-4 h-4 mr-2" />
            Contact Support
          </Button>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-10 left-10 w-20 h-20 bg-yellow-300/30 dark:bg-yellow-600/20 rounded-full blur-2xl"></div>
        <div className="absolute bottom-10 right-10 w-32 h-32 bg-orange-300/30 dark:bg-orange-600/20 rounded-full blur-2xl"></div>
        <div className="absolute top-1/2 right-20 w-16 h-16 bg-blue-300/30 dark:bg-blue-600/20 rounded-full blur-2xl"></div>
      </div>
    </div>
  );
}
