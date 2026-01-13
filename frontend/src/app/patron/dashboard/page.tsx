"use client";

import React, { useState, useEffect } from "react";
import "@/styles/page-animations.css";
import "@/styles/kpi-animations.css";
import {
  ShoppingBag,
  Heart,
  Star,
  Store,
  TrendingUp,
  Package,
  Gift,
  Award,
  MapPin,
  Download,
  RefreshCw,
  Eye,
  Loader2,
  ArrowRight,
  DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart as RechartsPie,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ComposedChart,
  Area,
} from "recharts";
import {
  usePatronDashboard,
  useRecentOrders,
  useSalesTrendsData,
} from "@/hooks";
import { useAuth } from "@/lib/auth-context";

// Sample data
const orderTrends = [
  { month: "Jan", orders: 12, amount: 1200 },
  { month: "Feb", orders: 18, amount: 1800 },
  { month: "Mar", orders: 15, amount: 1500 },
  { month: "Apr", orders: 25, amount: 2500 },
  { month: "May", orders: 22, amount: 2200 },
  { month: "Jun", orders: 30, amount: 3000 },
];

const favoriteFlavors = [
  { name: "Vanilla", value: 35, color: "#f43f5e" },
  { name: "Chocolate", value: 25, color: "#ec4899" },
  { name: "Strawberry", value: 20, color: "#fb7185" },
  { name: "Mint Chip", value: 15, color: "#10b981" },
  { name: "Others", value: 5, color: "#64748b" },
];

const storePerformance = [
  { name: "Downtown Store", ratings: 4.8, orders: 145 },
  { name: "Mall Location", ratings: 4.6, orders: 132 },
  { name: "Airport Store", ratings: 4.4, orders: 89 },
  { name: "Beach Location", ratings: 4.9, orders: 167 },
];

const recentOrders = [
  {
    id: "#1234",
    flavor: "Triple Chocolate Delight",
    store: "Downtown Store",
    date: "2024-01-15",
    status: "delivered",
    amount: "299",
    rating: 5,
  },
  {
    id: "#1235",
    flavor: "Strawberry Swirl",
    store: "Mall Location",
    date: "2024-01-14",
    status: "ready",
    amount: "199",
    rating: 0,
  },
  {
    id: "#1236",
    flavor: "Vanilla Paradise",
    store: "Beach Location",
    date: "2024-01-13",
    status: "completed",
    amount: "149",
    rating: 5,
  },
];

export default function PatronDashboardPage() {
  const [selectedPeriod, setSelectedPeriod] = useState("6M");
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  // const { user } = useAuth();

  // Simulate 3 second network request
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  // TODO: Replace with real API calls when backend is ready
  // const {
  //   data: dashboardData,
  //   isLoading: dashboardLoading,
  //   error: dashboardError,
  // } = usePatronDashboard();
  // const { data: recentOrdersData, isLoading: ordersLoading } = useRecentOrders(5);
  // const { data: salesTrendsData, isLoading: trendsLoading } = useSalesTrendsData(selectedPeriod);

  // Using mock data for now - replace with real data from hooks above
  const hasError = false;
  const recentOrdersData = null as typeof recentOrders | null; // Will use mock data below

  // Show loading state with skeletons
  if (isInitialLoading) {
    return (
      <div className="relative">
        {/* Header Skeleton */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <Skeleton className="w-14 h-14 rounded-xl bg-rose-200 dark:bg-rose-900/30" />
            <div className="space-y-2">
              <Skeleton className="h-10 w-56 bg-rose-200 dark:bg-rose-900/30" />
              <Skeleton className="h-5 w-72 bg-rose-100 dark:bg-rose-900/20" />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-16 rounded-xl bg-rose-100 dark:bg-rose-900/20" />
              ))}
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-12 w-12 rounded-xl bg-rose-100 dark:bg-rose-900/20" />
              <Skeleton className="h-12 w-12 rounded-xl bg-rose-100 dark:bg-rose-900/20" />
            </div>
          </div>
        </div>

        {/* KPIs Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
              <div className="flex items-center justify-between mb-4">
                <Skeleton className="w-12 h-12 rounded-xl bg-rose-200 dark:bg-rose-900/30" />
                <Skeleton className="w-16 h-5 bg-rose-100 dark:bg-rose-900/20" />
              </div>
              <Skeleton className="h-8 w-16 mb-1 bg-rose-200 dark:bg-rose-900/30" />
              <Skeleton className="h-4 w-24 mb-1 bg-rose-100 dark:bg-rose-900/20" />
              <Skeleton className="h-3 w-28 bg-rose-100 dark:bg-rose-900/20" />
            </div>
          ))}
        </div>

        {/* Charts Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
              <div className="flex items-center justify-between mb-6">
                <Skeleton className="h-6 w-40 bg-rose-200 dark:bg-rose-900/30" />
                <Skeleton className="h-5 w-20 bg-rose-100 dark:bg-rose-900/20" />
              </div>
              <Skeleton className="h-64 w-full rounded-lg bg-rose-100 dark:bg-rose-900/20" />
            </div>
          ))}
        </div>

        {/* Bottom Section Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
              <div className="flex items-center justify-between mb-6">
                <Skeleton className="h-6 w-36 bg-rose-200 dark:bg-rose-900/30" />
                <Skeleton className="h-5 w-16 bg-rose-100 dark:bg-rose-900/20" />
              </div>
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, j) => (
                  <div key={j} className="flex items-center justify-between p-4 rounded-xl bg-rose-50/50 dark:bg-slate-700/50">
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-10 h-10 rounded-lg bg-rose-200 dark:bg-rose-900/30" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32 bg-rose-200 dark:bg-rose-900/30" />
                        <Skeleton className="h-3 w-24 bg-rose-100 dark:bg-rose-900/20" />
                      </div>
                    </div>
                    <Skeleton className="h-6 w-16 rounded-full bg-rose-100 dark:bg-rose-900/20" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Show error state
  if (hasError) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-red-600 mb-2">
            Error Loading Dashboard
          </h2>
          <p className="text-gray-600">Failed to load dashboard data</p>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "delivered":
        return "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400";
      case "ready":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400";
      case "completed":
        return "bg-rose-100 text-rose-700 dark:bg-rose-900/20 dark:text-rose-400";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400";
    }
  };

  return (
    <div className="relative">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
            <ShoppingBag className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-slate-800 dark:text-white">
              Patron Dashboard
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Your orders and favorite flavors
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex gap-3">
            {["1M", "6M", "1Y", "3Y"].map((period) => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${
                  selectedPeriod === period
                    ? "bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-lg"
                    : "bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50"
                }`}
              >
                {period}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button className="p-3 rounded-xl bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-slate-700/50 transition-all">
              <RefreshCw className="w-5 h-5" />
            </button>
            <button className="p-3 rounded-xl bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-slate-700/50 transition-all">
              <Download className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Patron KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40 hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center">
              <ShoppingBag className="w-6 h-6 text-white" />
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">+12.5%</span>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">
              {recentOrdersData?.length || 28}
            </h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Total Orders
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
              This period
            </p>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40 hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-pink-600 to-rose-600 rounded-xl flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">+3</span>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">
              8
            </h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Favorite Flavors
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
              In your collection
            </p>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40 hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-fuchsia-600 to-rose-600 rounded-xl flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">+8.2%</span>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">
              ₹2,847
            </h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Total Spent
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
              This period
            </p>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40 hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-pink-600 rounded-xl flex items-center justify-center">
              <Award className="w-6 h-6 text-white" />
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <Star className="w-4 h-4" />
              <span className="text-sm font-medium">4.8</span>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">
              42
            </h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Reviews Written
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
              Helpful feedback
            </p>
          </div>
        </div>
      </div>

      {/* Enhanced Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Order Trends Chart */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-slate-800 dark:text-white">
              Order Trends
            </h3>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-rose-500 rounded-full"></div>
                <span className="text-slate-600 dark:text-slate-400">
                  Orders
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                <span className="text-slate-600 dark:text-slate-400">
                  Amount
                </span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={orderTrends}>
              <defs>
                <linearGradient id="orderGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#f8fafc",
                  border: "none",
                  borderRadius: "12px",
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
                }}
              />
              <Area
                type="monotone"
                dataKey="orders"
                stroke="#f43f5e"
                fill="url(#orderGradient)"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ fill: "#10b981", strokeWidth: 2 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Favorite Flavors Chart */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-slate-800 dark:text-white">
              Favorite Flavors
            </h3>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Package className="w-4 h-4" />
              <span className="text-sm">Distribution</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={favoriteFlavors}>
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#f8fafc",
                  border: "none",
                  borderRadius: "12px",
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
                }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {favoriteFlavors.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Favorite Stores */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-slate-800 dark:text-white">
              Favorite Stores
            </h3>
            <button className="flex items-center gap-2 text-sm text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300">
              <Eye className="w-4 h-4" />
              View All
            </button>
          </div>
          <div className="space-y-4">
            {storePerformance.map((store) => (
              <div
                key={store.name}
                className="flex items-center justify-between p-4 bg-rose-50/50 dark:bg-slate-700/50 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg flex items-center justify-center">
                    <Store className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-800 dark:text-white">
                      {store.name}
                    </h4>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="text-sm text-slate-600 dark:text-slate-400">
                        {store.ratings}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs px-3 py-1 rounded-full font-medium bg-rose-100 text-rose-700 dark:bg-rose-900/20 dark:text-rose-400">
                    {store.orders} orders
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
          <h3 className="text-xl font-semibold text-slate-800 dark:text-white mb-6">
            Recent Orders
          </h3>
          <div className="space-y-4">
            {(recentOrdersData || recentOrders).map((order) => {
              const orderData = order as any;
              return (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-4 bg-rose-50/50 dark:bg-slate-700/50 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold text-xs">
                        {order.id?.slice(1, 3) || "OR"}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-800 dark:text-white">
                        {orderData.flavor ||
                          orderData.items?.[0]?.name ||
                          "Ice Cream Order"}
                      </h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {orderData.store || orderData.storeName || "Store"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-medium ${getStatusColor(order.status)}`}
                    >
                      {order.status}
                    </span>
                    <p className="text-sm font-bold text-slate-800 dark:text-white mt-1">
                      ₹{orderData.amount || orderData.totalAmount || 0}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Additional Visual Components */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Shopping Insights */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
          <h3 className="text-xl font-semibold text-slate-800 dark:text-white mb-6">
            Shopping Insights
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gradient-to-r from-rose-50 to-pink-50 dark:from-purple-900/20 dark:to-violet-900/20 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg flex items-center justify-center">
                  <Package className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-white">
                    Avg Order Value
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Per transaction
                  </p>
                </div>
              </div>
              <span className="font-bold text-rose-600 dark:text-rose-400">
                ₹215
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-white">
                    Stores Visited
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Unique locations
                  </p>
                </div>
              </div>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                4
              </span>
            </div>
          </div>
        </div>

        {/* Loyalty Status */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
          <h3 className="text-xl font-semibold text-slate-800 dark:text-white mb-6">
            Loyalty Status
          </h3>
          <div className="space-y-4">
            <div className="text-center p-4 bg-gradient-to-br from-rose-50 to-pink-50 dark:from-purple-900/20 dark:to-violet-900/20 rounded-xl">
              <div className="w-12 h-12 bg-gradient-to-br from-rose-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <Award className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-semibold text-rose-800 dark:text-rose-400 mb-1">
                Gold Member
              </h4>
              <p className="text-sm text-rose-700 dark:text-rose-300">
                Premium Status
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-600 dark:text-slate-400 text-sm">
                  Points Progress
                </span>
                <span className="text-sm font-medium text-rose-600 dark:text-rose-400">
                  850/1000
                </span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-rose-500 to-pink-600 h-2 rounded-full"
                  style={{ width: "85%" }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
          <h3 className="text-xl font-semibold text-slate-800 dark:text-white mb-6">
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <Button className="h-auto p-4 bg-gradient-to-br from-rose-500 to-pink-600 hover:from-purple-700 hover:to-violet-800 text-white">
              <div className="text-center">
                <ShoppingBag className="w-5 h-5 mx-auto mb-1" />
                <span className="text-xs">Browse Flavors</span>
              </div>
            </Button>

            <Button className="h-auto p-4 bg-gradient-to-br from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white">
              <div className="text-center">
                <Store className="w-5 h-5 mx-auto mb-1" />
                <span className="text-xs">Find Stores</span>
              </div>
            </Button>

            <Button className="h-auto p-4 bg-gradient-to-br from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white">
              <div className="text-center">
                <Heart className="w-5 h-5 mx-auto mb-1" />
                <span className="text-xs">Favorites</span>
              </div>
            </Button>

            <Button className="h-auto p-4 bg-gradient-to-br from-orange-600 to-red-700 hover:from-orange-700 hover:to-red-800 text-white">
              <div className="text-center">
                <Gift className="w-5 h-5 mx-auto mb-1" />
                <span className="text-xs">Rewards</span>
              </div>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
