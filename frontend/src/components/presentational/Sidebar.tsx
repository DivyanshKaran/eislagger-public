"use client";

import React from "react";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Home,
  BarChart3,
  DollarSign,
  MessageSquare,
  Mail,
  MapPin,
  FileText,
  Settings,
  HelpCircle,
  Bell,
  Factory,
  Package,
  Store,
  CreditCard,
  Search,
  ShoppingBag,
  Heart,
  Star,
  IceCream,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { getSidebarConfig } from "@/utils/sidebarConfig";

export interface SidebarProps {
  role: string;
  collapsed?: boolean;
  onCollapse?: (collapsed: boolean) => void;
  theme?: "light" | "dark";
  onThemeToggle?: () => void;
}

export function Sidebar({
  role,
  collapsed = false,
  onCollapse,
  theme = "light",
  onThemeToggle,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const config = getSidebarConfig(role);

  // Icon mapping
  const iconMap: Record<string, React.ReactNode> = {
    Home: <Home className={collapsed ? "w-5 h-5" : "w-4 h-4"} />,
    BarChart3: <BarChart3 className={collapsed ? "w-5 h-5" : "w-4 h-4"} />,
    DollarSign: <DollarSign className={collapsed ? "w-5 h-5" : "w-4 h-4"} />,
    MessageSquare: (
      <MessageSquare className={collapsed ? "w-5 h-5" : "w-4 h-4"} />
    ),
    Mail: <Mail className={collapsed ? "w-5 h-5" : "w-4 h-4"} />,
    MapPin: <MapPin className={collapsed ? "w-5 h-5" : "w-4 h-4"} />,
    FileText: <FileText className={collapsed ? "w-5 h-5" : "w-4 h-4"} />,
    Settings: <Settings className={collapsed ? "w-5 h-5" : "w-4 h-4"} />,
    HelpCircle: <HelpCircle className={collapsed ? "w-5 h-5" : "w-4 h-4"} />,
    Bell: <Bell className={collapsed ? "w-5 h-5" : "w-4 h-4"} />,
    Factory: <Factory className={collapsed ? "w-5 h-5" : "w-4 h-4"} />,
    Package: <Package className={collapsed ? "w-5 h-5" : "w-4 h-4"} />,
    Store: <Store className={collapsed ? "w-5 h-5" : "w-4 h-4"} />,
    CreditCard: <CreditCard className={collapsed ? "w-5 h-5" : "w-4 h-4"} />,
    Search: <Search className={collapsed ? "w-5 h-5" : "w-4 h-4"} />,
    ShoppingBag: <ShoppingBag className={collapsed ? "w-5 h-5" : "w-4 h-4"} />,
    Heart: <Heart className={collapsed ? "w-5 h-5" : "w-4 h-4"} />,
    Star: <Star className={collapsed ? "w-5 h-5" : "w-4 h-4"} />,
  };

  const handleToggleCollapse = () => {
    onCollapse?.(!collapsed);
  };

  const getThemeIcon = () => {
    return theme === "light" ? (
      <Sun className="w-4 h-4" />
    ) : (
      <Moon className="w-4 h-4" />
    );
  };

  // Role-specific styling with unified theme
  const getRoleStyling = () => {
    switch (role) {
      case "clerk":
        return {
          background: "bg-pink-50 dark:bg-slate-800",
          border: "border-pink-200 dark:border-pink-800",
          headerGradient: "from-pink-500 via-pink-600 to-purple-600",
          activeGradient: "from-pink-500 to-purple-600",
          hoverBg: "hover:bg-pink-100 dark:hover:bg-pink-800",
          textColor: "text-gray-700 dark:text-pink-100",
          mutedText: "text-gray-500 dark:text-pink-300",
          iconGlow: "shadow-pink-500/30",
        };
      case "executive":
        return {
          background: "bg-indigo-50 dark:bg-slate-800",
          border: "border-indigo-200 dark:border-indigo-800",
          headerGradient: "from-indigo-500 via-purple-600 to-violet-600",
          activeGradient: "from-indigo-600 to-violet-700",
          hoverBg: "hover:bg-indigo-100 dark:hover:bg-indigo-800",
          textColor: "text-gray-700 dark:text-indigo-100",
          mutedText: "text-gray-500 dark:text-indigo-300",
          iconGlow: "shadow-indigo-500/30",
        };
      case "manufacturer":
        return {
          background: "bg-blue-50 dark:bg-slate-800",
          border: "border-blue-200 dark:border-blue-800",
          headerGradient: "from-blue-500 via-blue-600 to-cyan-600",
          activeGradient: "from-blue-600 to-cyan-700",
          hoverBg: "hover:bg-blue-100 dark:hover:bg-blue-800",
          textColor: "text-gray-700 dark:text-blue-100",
          mutedText: "text-gray-500 dark:text-blue-300",
          iconGlow: "shadow-blue-500/30",
        };
      case "patron":
        return {
          background: "bg-rose-50 dark:bg-slate-800",
          border: "border-rose-200 dark:border-rose-800",
          headerGradient: "from-rose-500 via-pink-600 to-purple-600",
          activeGradient: "from-rose-500 to-pink-600",
          hoverBg: "hover:bg-rose-100 dark:hover:bg-rose-800",
          textColor: "text-gray-700 dark:text-rose-100",
          mutedText: "text-gray-500 dark:text-rose-300",
          iconGlow: "shadow-rose-500/30",
        };
      default:
        return {
          background: "bg-white dark:bg-gray-900",
          border: "border-gray-200 dark:border-gray-700",
          headerGradient: "from-orange-500 to-blue-600",
          activeGradient: "from-orange-500 to-blue-600",
          hoverBg: "hover:bg-gray-100 dark:hover:bg-gray-800",
          textColor: "text-gray-700 dark:text-gray-100",
          mutedText: "text-gray-500 dark:text-gray-400",
          iconGlow: "shadow-orange-500/30",
        };
    }
  };

  const roleStyling = getRoleStyling();

  return (
    <div
      className={`flex flex-col h-full ${roleStyling.background} border-r ${roleStyling.border} transition-all duration-300 shadow-xl ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Header */}
      <div className={`p-4 border-b ${roleStyling.border}`}>
        <div className="flex items-center justify-between">
          {!collapsed ? (
            <div className="flex items-center gap-3 flex-1">
              <div
                className={`w-11 h-11 bg-gradient-to-br ${roleStyling.headerGradient} rounded-2xl flex items-center justify-center shadow-lg ${roleStyling.iconGlow} transition-transform hover:scale-105`}
              >
                <IceCream className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h2
                  className={`font-bold text-lg ${roleStyling.textColor} tracking-tight`}
                >
                  EisLager
                </h2>
                <p className={`text-xs ${roleStyling.mutedText} font-medium`}>
                  {config.title}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center w-full">
              <div
                className={`w-10 h-10 bg-gradient-to-br ${roleStyling.headerGradient} rounded-xl flex items-center justify-center shadow-lg ${roleStyling.iconGlow} transition-transform hover:scale-105`}
              >
                <IceCream className="w-5 h-5 text-white" />
              </div>
            </div>
          )}
          {!collapsed && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleToggleCollapse}
              className={`h-8 w-8 ${roleStyling.textColor} ${roleStyling.hoverBg} rounded-lg transition-all`}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
          )}
        </div>
        {collapsed && (
          <div className="flex justify-center mt-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleToggleCollapse}
              className={`h-8 w-8 ${roleStyling.textColor} ${roleStyling.hoverBg} rounded-lg transition-all`}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {config.navigationItems.map((item) => {
          const isActive = pathname === item.href;

          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant={isActive ? "default" : "ghost"}
                className={`w-full justify-start h-11 rounded-xl transition-all duration-200 ${
                  collapsed ? "px-0 justify-center" : "px-4"
                } ${
                  isActive
                    ? `bg-gradient-to-r ${roleStyling.activeGradient} text-white shadow-lg ${roleStyling.iconGlow} hover:shadow-xl`
                    : `${roleStyling.textColor} ${roleStyling.hoverBg} hover:shadow-md`
                }`}
                disabled={item.disabled}
              >
                <div
                  className={`flex items-center ${collapsed ? "justify-center" : "gap-3"} w-full`}
                >
                  <span
                    className={`${isActive ? "scale-110" : ""} transition-transform`}
                  >
                    {iconMap[item.iconName]}
                  </span>
                  {!collapsed && (
                    <>
                      <span className="font-medium text-sm">{item.label}</span>
                      {item.badge && (
                        <span className="ml-auto bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full font-semibold shadow-sm">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </div>
              </Button>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className={`p-3 border-t ${roleStyling.border} space-y-1`}>
        {onThemeToggle && (
          <Button
            variant="ghost"
            onClick={onThemeToggle}
            className={`w-full h-10 rounded-xl ${roleStyling.textColor} ${roleStyling.hoverBg} transition-all ${
              collapsed ? "px-0 justify-center" : "justify-start px-4"
            }`}
          >
            <div
              className={`flex items-center ${collapsed ? "justify-center" : "gap-3"} w-full`}
            >
              {getThemeIcon()}
              {!collapsed && (
                <span className="font-medium text-sm">
                  {theme === "light" ? "Dark" : "Light"}
                </span>
              )}
            </div>
          </Button>
        )}

        <Button
          variant="ghost"
          className={`w-full h-10 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all ${
            collapsed ? "px-0 justify-center" : "justify-start px-4"
          }`}
          onClick={async () => {
            await logout();
            router.push("/auth/login");
          }}
        >
          <div
            className={`flex items-center ${collapsed ? "justify-center" : "gap-3"} w-full`}
          >
            <LogOut className="w-4 h-4" />
            {!collapsed && <span className="font-medium text-sm">Logout</span>}
          </div>
        </Button>
      </div>
    </div>
  );
}
