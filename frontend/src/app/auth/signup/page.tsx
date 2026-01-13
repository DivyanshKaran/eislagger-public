"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { useGA } from "@/hooks/useGA";
import {
  isRateLimited,
  getRateLimitResetTime,
  resetRateLimit,
  validatePasswordStrength,
} from "@/lib/security";
import {
  Eye,
  EyeOff,
  Sparkles,
  UserPlus,
  ArrowRight,
  ShieldCheck,
  User,
} from "lucide-react";

export default function SignupPage() {
  const { register, isLoading } = useAuth();
  const { trackSignup, trackFormSubmission } = useGA();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate password strength
    const passwordValidation = validatePasswordStrength(password);
    if (!passwordValidation.valid) {
      setError(passwordValidation.errors[0]); // Show first error
      return;
    }

    // Check rate limiting
    const rateLimitKey = `signup:${email}`;
    if (isRateLimited(rateLimitKey, 3, 15 * 60 * 1000)) {
      const resetTime = getRateLimitResetTime(rateLimitKey);
      const minutes = resetTime ? Math.ceil(resetTime / 60000) : 15;
      setError(
        `Too many signup attempts. Please try again in ${minutes} minute${minutes !== 1 ? "s" : ""}.`
      );
      return;
    }

    setIsAnimating(true);

    trackFormSubmission("signup_form");
    const res = await register({ fullName, email, password });

    setIsAnimating(false);

    if (!res.success) {
      setError(res.error || "Registration failed");
      return;
    }

    // Reset rate limit on successful signup
    resetRateLimit(rateLimitKey);
    trackSignup();
  };

  return (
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
                  <UserPlus className="h-6 w-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Create Account
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Join EisLagger Pro today
                </p>
              </div>

              {/* Form */}
              <form onSubmit={onSubmit} className="space-y-5">
                {/* Full Name Field */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <User className="h-4 w-4 text-indigo-500" />
                    Full Name
                  </label>
                  <Input
                    type="text"
                    name="name"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Jane Doe"
                    required
                    className="h-11 bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 focus:border-indigo-500 dark:focus:border-indigo-500 focus:ring-indigo-500/20 rounded-xl transition-all duration-200"
                  />
                </div>

                {/* Email Field */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-purple-500" />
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
                    className="h-11 bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 focus:border-purple-500 dark:focus:border-purple-500 focus:ring-purple-500/20 rounded-xl transition-all duration-200"
                  />
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-violet-500" />
                    Password
                  </label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="h-11 pr-10 bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 focus:border-violet-500 dark:focus:border-violet-500 focus:ring-violet-500/20 rounded-xl transition-all duration-200"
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
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Use a strong password with at least 8 characters. Your
                    browser can suggest one.
                  </p>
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
                      Creating account...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      Create Account
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  )}
                </Button>

                {/* Terms */}
                <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                  By creating an account, you agree to our{" "}
                  <Link
                    href="#"
                    className="text-purple-500 hover:text-purple-600 transition-colors"
                  >
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="#"
                    className="text-purple-500 hover:text-purple-600 transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </p>

                {/* Divider */}
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="px-2 bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400">
                      Already have an account?
                    </span>
                  </div>
                </div>

                {/* Sign In Link */}
                <div className="text-center">
                  <Link
                    href="/auth/login"
                    className="inline-flex items-center gap-2 text-sm font-medium text-transparent bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text hover:from-indigo-600 hover:to-purple-600 transition-all duration-200"
                  >
                    Sign in instead
                    <ArrowRight className="h-3 w-3 text-purple-500" />
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
