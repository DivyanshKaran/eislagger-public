"use client";

import { useState } from "react";
import "@/styles/page-animations.css";
import "@/styles/kpi-animations.css";
import {
  Search,
  MapPin,
  Star,
  Truck,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Eye,
  MessageCircle,
  Share2,
  Calendar,
  DollarSign,
  Package,
  TrendingUp,
  ShoppingBag,
  Download,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

// Mock data for orders page
const orders = [
  {
    id: "ORD-2024-001",
    date: "2024-01-15",
    time: "14:30",
    store: "EisLager Berlin Central",
    status: "delivered",
    items: [
      { name: "Mango Tango", quantity: 2, price: "€8.50", emoji: "🥭" },
      { name: "Vanilla Bean", quantity: 1, price: "€7.50", emoji: "🌿" },
    ],
    total: "€24.50",
    deliveryAddress: "Unter den Linden 15, 10117 Berlin",
    deliveryTime: "15:15",
    rating: 5,
    review: "Perfect delivery! Ice cream was still frozen and delicious.",
    trackingSteps: [
      { step: "Order Placed", time: "14:30", completed: true },
      { step: "Preparing", time: "14:35", completed: true },
      { step: "Out for Delivery", time: "15:00", completed: true },
      { step: "Delivered", time: "15:15", completed: true },
    ],
  },
  {
    id: "ORD-2024-002",
    date: "2024-01-14",
    time: "19:45",
    store: "EisLager Mumbai Downtown",
    status: "in-transit",
    items: [
      { name: "Chocolate Dream", quantity: 1, price: "€9.00", emoji: "🍫" },
      { name: "Espresso Shot", quantity: 1, price: "€8.50", emoji: "☕" },
    ],
    total: "€17.50",
    deliveryAddress: "Colaba Causeway 23, Mumbai 400001",
    estimatedDelivery: "20:30",
    trackingSteps: [
      { step: "Order Placed", time: "19:45", completed: true },
      { step: "Preparing", time: "19:50", completed: true },
      { step: "Out for Delivery", time: "20:15", completed: true },
      { step: "Delivered", time: "20:30", completed: false },
    ],
  },
  {
    id: "ORD-2024-003",
    date: "2024-01-13",
    time: "12:15",
    store: "EisLager Pune HQ",
    status: "preparing",
    items: [
      { name: "Strawberry Delight", quantity: 2, price: "€8.00", emoji: "🍓" },
      { name: "Hazelnut Heaven", quantity: 1, price: "€9.50", emoji: "🥜" },
    ],
    total: "€25.50",
    deliveryAddress: "Koregaon Park 7, Pune 411001",
    estimatedDelivery: "13:00",
    trackingSteps: [
      { step: "Order Placed", time: "12:15", completed: true },
      { step: "Preparing", time: "12:20", completed: true },
      { step: "Out for Delivery", time: "12:45", completed: false },
      { step: "Delivered", time: "13:00", completed: false },
    ],
  },
];

const orderStats = {
  totalOrders: 47,
  totalSpent: "€1,247.50",
  averageRating: 4.6,
  thisMonth: 5,
};

const filters = [
  { id: "all", label: "All Orders" },
  { id: "delivered", label: "Delivered" },
  { id: "in-transit", label: "In Transit" },
  { id: "preparing", label: "Preparing" },
  { id: "this-month", label: "This Month" },
];

export default function PatronOrdersPage() {
  const [search, setSearch] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(search.toLowerCase()) ||
      order.store.toLowerCase().includes(search.toLowerCase()) ||
      order.items.some((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
      );

    let matchesFilter = true;
    if (selectedFilter === "delivered")
      matchesFilter = order.status === "delivered";
    else if (selectedFilter === "in-transit")
      matchesFilter = order.status === "in-transit";
    else if (selectedFilter === "preparing")
      matchesFilter = order.status === "preparing";
    else if (selectedFilter === "this-month") {
      const orderDate = new Date(order.date);
      const now = new Date();
      matchesFilter =
        orderDate.getMonth() === now.getMonth() &&
        orderDate.getFullYear() === now.getFullYear();
    }

    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "delivered":
        return "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400";
      case "in-transit":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400";
      case "preparing":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "delivered":
        return <CheckCircle className="w-4 h-4" />;
      case "in-transit":
        return <Truck className="w-4 h-4" />;
      case "preparing":
        return <RefreshCw className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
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
              My Orders
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Track your orders and view order history
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex gap-3">
            {filters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setSelectedFilter(filter.id)}
                className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${
                  selectedFilter === filter.id
                    ? "bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-lg"
                    : "bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50"
                }`}
              >
                {filter.label}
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

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40 hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">+12%</span>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">
              {orderStats.totalOrders}
            </h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Total Orders
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
              All time
            </p>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40 hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-fuchsia-600 rounded-xl flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">+8%</span>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">
              {orderStats.totalSpent}
            </h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Total Spent
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
              All time
            </p>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40 hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-fuchsia-500 to-rose-600 rounded-xl flex items-center justify-center">
              <Star className="w-6 h-6 text-white" />
            </div>
            <div className="flex items-center gap-1 text-yellow-500">
              <Star className="w-4 h-4 fill-current" />
              <span className="text-sm font-medium">
                {orderStats.averageRating}
              </span>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">
              {orderStats.averageRating}
            </h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Avg Rating
            </p>
            <div className="flex mt-1">
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  className={`w-3 h-3 ${
                    i < Math.floor(orderStats.averageRating)
                      ? "text-yellow-400 fill-current"
                      : "text-slate-300 dark:text-slate-600"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40 hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">+2</span>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">
              {orderStats.thisMonth}
            </h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              This Month
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
              Recent orders
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="mb-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <Input
            placeholder="Search orders by ID, store, or items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-11 bg-white/80 dark:bg-slate-800/80 border-rose-200 dark:border-rose-800 focus-visible:ring-rose-300"
          />
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-6">
        {filteredOrders.map((order) => (
          <Card
            key={order.id}
            className="group bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-rose-200/50 dark:border-rose-800/40 hover:shadow-xl hover:shadow-rose-100/50 dark:hover:shadow-black/30 transition-all duration-300"
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                      {order.id}
                    </h3>
                    <Badge className={getStatusColor(order.status)}>
                      {getStatusIcon(order.status)}
                      <span className="ml-1 capitalize">{order.status}</span>
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-slate-600 dark:text-slate-300">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {order.date} at {order.time}
                    </div>
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      {order.store}
                    </div>
                    <div className="flex items-center font-semibold text-slate-900 dark:text-white">
                      <DollarSign className="w-4 h-4 mr-1" />
                      {order.total}
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-900/20"
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-900/20"
                  >
                    <Share2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Order Items */}
              <div className="space-y-2">
                {order.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between py-2 border-b border-rose-100 dark:border-rose-800/30 last:border-b-0"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{item.emoji}</span>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">
                          {item.name}
                        </p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Qty: {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {item.price}
                    </span>
                  </div>
                ))}
              </div>

              {/* Tracking Steps */}
              <div className="space-y-3 bg-rose-50/50 dark:bg-slate-700/50 rounded-xl p-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Order Progress:
                </p>
                <div className="space-y-3">
                  {order.trackingSteps.map((step, idx) => (
                    <div key={idx} className="flex items-center space-x-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          step.completed
                            ? "bg-gradient-to-br from-green-500 to-emerald-600 text-white"
                            : "bg-slate-300 dark:bg-slate-600 text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        {step.completed ? (
                          <CheckCircle className="w-5 h-5" />
                        ) : (
                          <span className="text-xs font-bold">{idx + 1}</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <p
                          className={`text-sm font-medium ${
                            step.completed
                              ? "text-slate-900 dark:text-white"
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {step.step}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {step.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery Info */}
              <div className="pt-4 border-t border-rose-100 dark:border-rose-800/30">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                      Delivery Address:
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {order.deliveryAddress}
                    </p>
                    {order.status === "delivered" && order.deliveryTime && (
                      <p className="text-sm text-green-600 dark:text-green-400">
                        ✓ Delivered at {order.deliveryTime}
                      </p>
                    )}
                    {order.status === "in-transit" &&
                      order.estimatedDelivery && (
                        <p className="text-sm text-blue-600 dark:text-blue-400">
                          ⏱ Estimated delivery: {order.estimatedDelivery}
                        </p>
                      )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {order.status === "delivered" && order.rating && (
                      <div className="flex items-center">
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < order.rating!
                                ? "text-yellow-400 fill-current"
                                : "text-slate-300 dark:text-slate-600"
                            }`}
                          />
                        ))}
                      </div>
                    )}
                    <Button
                      size="sm"
                      className="bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white"
                    >
                      {order.status === "delivered" ? "Reorder" : "Track Order"}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Review */}
              {order.status === "delivered" && order.review && (
                <div className="pt-4 border-t border-rose-100 dark:border-rose-800/30">
                  <div className="flex items-start space-x-3 bg-rose-50/50 dark:bg-slate-700/50 rounded-lg p-3">
                    <MessageCircle className="w-5 h-5 text-rose-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Your review:
                      </p>
                      <p className="text-sm text-slate-900 dark:text-white italic">
                        &ldquo;{order.review}&rdquo;
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredOrders.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            No orders found
          </h3>
          <p className="text-slate-600 dark:text-slate-300 mb-4">
            {search
              ? "Try adjusting your search"
              : "Start ordering your favorite flavors!"}
          </p>
          <Button className="bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white">
            Browse Flavors
          </Button>
        </div>
      )}
    </div>
  );
}
