import Link from "next/link";
import { Home, Package, IceCream } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ManufacturerNotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-cyan-50 dark:from-slate-900 dark:via-blue-950/20 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="w-32 h-32 bg-gradient-to-br from-blue-600 to-cyan-700 rounded-full flex items-center justify-center shadow-2xl animate-bounce-subtle">
              <IceCream className="w-16 h-16 text-white" />
            </div>
            <div className="absolute -top-2 -right-2 w-12 h-12 bg-cyan-400 rounded-full flex items-center justify-center shadow-lg">
              <span className="text-2xl">?</span>
            </div>
          </div>
        </div>

        <h1 className="text-9xl font-bold bg-gradient-to-r from-blue-600 to-cyan-700 bg-clip-text text-transparent mb-4">
          404
        </h1>

        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
          Resource Not Found
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 max-w-md mx-auto">
          The resource you&apos;re looking for doesn&apos;t exist. Check your
          inventory or return to the dashboard.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button
            asChild
            className="bg-gradient-to-r from-blue-600 to-cyan-700 hover:from-blue-700 hover:to-cyan-800 text-white shadow-lg"
          >
            <Link href="/manufacturer/inventory-stock">
              <Package className="w-4 h-4 mr-2" />
              View Inventory
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            className="border-2 border-blue-300 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20"
          >
            <Link href="/manufacturer/dashboard">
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
              href="/manufacturer/register-stock"
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              Register Stock
            </Link>
            <span className="text-gray-300 dark:text-gray-600">•</span>
            <Link
              href="/manufacturer/analytics"
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              Analytics
            </Link>
            <span className="text-gray-300 dark:text-gray-600">•</span>
            <Link
              href="/manufacturer/email"
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              Messages
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
