"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { useGA } from "@/hooks/useGA";
import {
  Eye,
  EyeOff,
  Sparkles,
  LogIn,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { tokenManager } from "@/lib/api-client";
import {
  isRateLimited,
  getRateLimitResetTime,
  resetRateLimit,
} from "@/lib/security";

export default function LoginPage() {
  const { login, isLoading } = useAuth();
  const router = useRouter();
  const { trackLogin, trackFormSubmission } = useGA();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  // Bypass menu states - ONLY in development
  const isDevelopment = process.env.NODE_ENV === "development";
  const [showBypassMenu, setShowBypassMenu] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string>("");

  const roles = [
    {
      value: "executive",
      label: "Executive",
      emoji: "👔",
      color: "from-purple-500 to-indigo-600",
    },
    {
      value: "manufacturer",
      label: "Manufacturer",
      emoji: "🏭",
      color: "from-blue-500 to-cyan-600",
    },
    {
      value: "clerk",
      label: "Clerk",
      emoji: "🧑‍💼",
      color: "from-green-500 to-emerald-600",
    },
    {
      value: "patron",
      label: "Patron",
      emoji: "🍦",
      color: "from-pink-500 to-rose-600",
    },
  ];

  // Keyboard shortcut: Shift + A (ONLY in development)
  useEffect(() => {
    if (!isDevelopment) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key === "A") {
        e.preventDefault();
        setShowBypassMenu(true);
      }
      // ESC to close
      if (e.key === "Escape") {
        setShowBypassMenu(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDevelopment]);

  const bypassAuth = (role: string) => {
    // Create a mock token and user
    const mockUser = {
      id: `bypass-${Date.now()}`,
      email: `${role}@bypass.local`,
      fullName: `${role.charAt(0).toUpperCase() + role.slice(1)} User`,
      role: role.toUpperCase(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Create a mock token
    const mockToken = btoa(
      JSON.stringify({
        userId: mockUser.id,
        role: mockUser.role,
        exp: Date.now() + 86400000,
      })
    );

    // Store token
    tokenManager.setToken(mockToken);

    // Redirect - patron goes to browse, others to dashboard
    const dashboardPath = role === "patron" ? `/${role}/browse` : `/${role}/dashboard`;
    router.push(dashboardPath);
    setShowBypassMenu(false);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Check rate limiting
    const rateLimitKey = `login:${email}`;
    if (isRateLimited(rateLimitKey, 5, 15 * 60 * 1000)) {
      const resetTime = getRateLimitResetTime(rateLimitKey);
      const minutes = resetTime ? Math.ceil(resetTime / 60000) : 15;
      setError(
        `Too many login attempts. Please try again in ${minutes} minute${minutes !== 1 ? "s" : ""}.`
      );
      return;
    }

    setIsAnimating(true);

    trackFormSubmission("login_form");
    const res = await login(email, password);

    setIsAnimating(false);

    if (!res.success) {
      setError(res.error || "Sign in failed");
      return;
    }

    // Reset rate limit on successful login
    resetRateLimit(rateLimitKey);
    trackLogin();

    // Redirect based on role - patron goes directly to browse
    const role = res.user?.role?.toLowerCase();
    switch (role) {
      case "executive":
        router.push("/executive/dashboard");
        break;
      case "manufacturer":
        router.push("/manufacturer/dashboard");
        break;
      case "clerk":
        router.push("/clerk/dashboard");
        break;
      case "patron":
        router.push("/patron/browse");
        break;
      default:
        router.push("/");
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-gradient-to-br from-purple-50 via-violet-50 to-indigo-50 dark:from-slate-900 dark:via-purple-900/20 dark:to-indigo-900/20 flex items-center justify-center px-4 py-12 overflow-y-auto overflow-x-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 -left-12 w-96 h-96 bg-gradient-to-r from-purple-300/30 to-violet-300/30 dark:from-purple-600/10 dark:to-violet-600/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 -right-12 w-96 h-96 bg-gradient-to-r from-indigo-300/30 to-purple-300/30 dark:from-indigo-600/10 dark:to-purple-600/10 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-violet-200/20 to-purple-200/20 dark:from-violet-800/5 dark:to-purple-800/5 rounded-full blur-3xl"></div>
        </div>

        <div className="w-full max-w-md relative z-10">
          {/* Main Card */}
          <div className="relative group">
            {/* Glow effect */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-400 via-purple-500 to-violet-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

            <div className="relative rounded-2xl border border-purple-200 dark:border-purple-900 bg-white dark:bg-slate-900 shadow-2xl">
              <div className="p-8">
                {/* Header */}
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 mb-4">
                    <LogIn className="h-6 w-6 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Welcome Back
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Sign in to access your dashboard
                  </p>
                </div>

                {/* Form */}
                <form onSubmit={onSubmit} className="space-y-5">
                  {/* Email Field */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-indigo-500" />
                      Email Address
                    </label>
                    <Input
                      type="email"
                      name="email"
                      autoComplete="email username"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="h-11 bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 focus:border-indigo-500 dark:focus:border-indigo-500 focus:ring-indigo-500/20 rounded-xl transition-all duration-200"
                    />
                  </div>

                  {/* Password Field */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-purple-500" />
                      Password
                    </label>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        className="h-11 pr-10 bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 focus:border-purple-500 dark:focus:border-purple-500 focus:ring-purple-500/20 rounded-xl transition-all duration-200"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Error Message */}
                  {error && (
                    <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                      <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                        <span className="text-red-500">⚠️</span>
                        {error}
                      </p>
                    </div>
                  )}

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={isLoading || isAnimating}
                    className={`w-full h-11 bg-gradient-to-r from-indigo-500 via-purple-500 to-violet-500 hover:from-indigo-600 hover:via-purple-600 hover:to-violet-600 text-white font-medium rounded-xl shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/40 transition-all duration-300 ${
                      isAnimating ? "animate-pulse" : ""
                    }`}
                  >
                    {isLoading || isAnimating ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Signing in...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        Sign In
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    )}
                  </Button>

                  {/* Divider */}
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="px-2 bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400">
                        New to EisLagger?
                      </span>
                    </div>
                  </div>

                  {/* Sign Up Link */}
                  <div className="text-center">
                    <Link
                      href="/auth/signup"
                      className="inline-flex items-center gap-2 text-sm font-medium text-transparent bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text hover:from-indigo-600 hover:to-purple-600 transition-all duration-200"
                    >
                      Create an account
                      <ArrowRight className="h-3 w-3 text-purple-500" />
                    </Link>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Dev Hint - Only show in development */}
          {isDevelopment && (
            <div className="mt-6 text-center">
              <p className="text-xs text-gray-400 dark:text-gray-600">
                Press{" "}
                <kbd className="px-2 py-1 text-xs font-semibold text-gray-800 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded">
                  Shift
                </kbd>{" "}
                +{" "}
                <kbd className="px-2 py-1 text-xs font-semibold text-gray-800 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded">
                  A
                </kbd>{" "}
                for dev bypass
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Bypass Menu Modal - Only in development */}
      {isDevelopment && showBypassMenu && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="relative group max-w-md w-full">
            {/* Glow effect */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-400 via-purple-500 to-violet-500 rounded-2xl blur opacity-30 group-hover:opacity-40 transition duration-300"></div>

            {/* Card */}
            <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 border border-purple-200 dark:border-purple-900 animate-in zoom-in-95 duration-200">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-violet-500 flex items-center justify-center shadow-lg">
                    <ShieldCheck className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                      Dev Bypass
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Select a role to continue
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowBypassMenu(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Role Selection */}
              <div className="space-y-3">
                {roles.map((role) => (
                  <button
                    key={role.value}
                    onClick={() => bypassAuth(role.value)}
                    onMouseEnter={() => setSelectedRole(role.value)}
                    onMouseLeave={() => setSelectedRole("")}
                    className={`w-full p-4 rounded-xl border-2 transition-all duration-200 group ${
                      selectedRole === role.value
                        ? "border-purple-500 bg-gradient-to-r " +
                          role.color +
                          " text-white shadow-lg shadow-purple-500/25 scale-105"
                        : "border-gray-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-700 bg-gray-50 dark:bg-slate-800"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`text-3xl transition-transform duration-200 ${selectedRole === role.value ? "scale-110" : ""}`}
                      >
                        {role.emoji}
                      </div>
                      <div className="flex-1 text-left">
                        <div
                          className={`font-semibold ${selectedRole === role.value ? "text-white" : "text-gray-900 dark:text-white"}`}
                        >
                          {role.label}
                        </div>
                        <div
                          className={`text-xs ${selectedRole === role.value ? "text-white/80" : "text-gray-500 dark:text-gray-400"}`}
                        >
                          Login as {role.label.toLowerCase()}
                        </div>
                      </div>
                      <ArrowRight
                        className={`h-5 w-5 transition-transform duration-200 ${
                          selectedRole === role.value
                            ? "translate-x-1 text-white"
                            : "text-gray-400"
                        }`}
                      />
                    </div>
                  </button>
                ))}
              </div>

              {/* Footer */}
              <div className="mt-6 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <p className="text-xs text-amber-800 dark:text-amber-300 text-center">
                  ⚠️ Development mode only - This bypasses authentication
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
