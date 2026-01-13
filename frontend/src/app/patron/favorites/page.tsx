"use client";

import { useState } from "react";
import "@/styles/page-animations.css";
import "@/styles/kpi-animations.css";
import {
  Search,
  Heart,
  Star,
  ShoppingCart,
  MapPin,
  Trash2,
  Share2,
  Award,
  Sparkles,
  Download,
  RefreshCw,
  TrendingUp,
  Package,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

// Mock data for favorites page
const favoriteFlavors = [
  {
    id: 1,
    name: "Mango Tango",
    emoji: "🥭",
    category: "fruity",
    description: "Tropical mango with a tangy twist",
    price: "€8.50",
    rating: 4.9,
    reviews: 127,
    isPremium: false,
    isSeasonal: false,
    calories: 180,
    availableAt: ["Berlin Central", "Mumbai Downtown"],
    addedDate: "2024-01-10",
  },
  {
    id: 3,
    name: "Vanilla Bean",
    emoji: "🌿",
    category: "vanilla",
    description: "Classic vanilla with real vanilla beans",
    price: "€7.50",
    rating: 4.7,
    reviews: 156,
    isPremium: false,
    isSeasonal: false,
    calories: 160,
    availableAt: ["All Stores"],
    addedDate: "2024-01-08",
  },
  {
    id: 6,
    name: "Espresso Shot",
    emoji: "☕",
    category: "coffee",
    description: "Strong coffee with chocolate chips",
    price: "€8.50",
    rating: 4.5,
    reviews: 78,
    isPremium: false,
    isSeasonal: false,
    calories: 190,
    availableAt: ["All Stores"],
    addedDate: "2024-01-05",
  },
  {
    id: 2,
    name: "Chocolate Dream",
    emoji: "🍫",
    category: "chocolate",
    description: "Rich Belgian chocolate with cocoa nibs",
    price: "€9.00",
    rating: 4.8,
    reviews: 89,
    isPremium: true,
    isSeasonal: false,
    calories: 220,
    availableAt: ["All Stores"],
    addedDate: "2024-01-12",
  },
];

const favoriteStores = [
  {
    id: 1,
    name: "EisLager Berlin Central",
    distance: "0.8 km",
    rating: 4.8,
    status: "open",
    specialties: ["Artisan Ice Cream", "Gelato"],
    favoriteCount: 234,
    lastVisited: "2024-01-15",
    image: "🏪",
  },
  {
    id: 2,
    name: "EisLager Mumbai Downtown",
    distance: "1.2 km",
    rating: 4.6,
    status: "open",
    specialties: ["Kulfi", "Falooda"],
    favoriteCount: 189,
    lastVisited: "2024-01-14",
    image: "🏪",
  },
];

const tabs = [
  {
    id: "flavors",
    name: "Flavors",
    count: favoriteFlavors.length,
    emoji: "🍦",
  },
  { id: "stores", name: "Stores", count: favoriteStores.length, emoji: "🏪" },
];

export default function PatronFavoritesPage() {
  const [activeTab, setActiveTab] = useState("flavors");
  const [search, setSearch] = useState("");

  const filteredFlavors = favoriteFlavors.filter((flavor) =>
    flavor.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredStores = favoriteStores.filter((store) =>
    store.name.toLowerCase().includes(search.toLowerCase())
  );

  const removeFavorite = (type: string, id: number) => {
    // In a real app, this would update the backend
    console.log(`Removing ${type} with id ${id}`);
  };

  return (
    <div className="relative">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
            <Heart className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-slate-800 dark:text-white">
              My Favorites
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Your saved flavors and favorite stores
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex gap-3">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                  activeTab === tab.id
                    ? "bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-lg"
                    : "bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50"
                }`}
              >
                <span>{tab.emoji}</span>
                {tab.name}
                <Badge
                  variant="secondary"
                  className={`${
                    activeTab === tab.id
                      ? "bg-white/20 text-white"
                      : "bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300"
                  }`}
                >
                  {tab.count}
                </Badge>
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

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                {favoriteFlavors.length + favoriteStores.length}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Total Favorites
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-fuchsia-600 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                {favoriteFlavors.length}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Favorite Flavors
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-fuchsia-500 to-rose-600 rounded-lg flex items-center justify-center">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                {favoriteStores.length}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Favorite Stores
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="mb-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <Input
            placeholder="Search favorites..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-11 bg-white/80 dark:bg-slate-800/80 border-rose-200 dark:border-rose-800 focus-visible:ring-rose-300"
          />
        </div>
      </div>

      {/* Content */}
      <div>
        {activeTab === "flavors" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredFlavors.map((flavor) => (
              <Card
                key={flavor.id}
                className="group bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-rose-200/50 dark:border-rose-800/40 hover:shadow-xl hover:shadow-rose-100/50 dark:hover:shadow-black/30 transition-all duration-300"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-12 h-12 bg-gradient-to-br from-rose-100 to-pink-100 dark:from-rose-900/30 dark:to-pink-900/30">
                        <AvatarFallback className="text-2xl text-rose-600 dark:text-rose-400">
                          {flavor.emoji}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                          {flavor.name}
                        </CardTitle>
                        <div className="flex items-center space-x-2 mt-1">
                          <div className="flex items-center">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span className="text-sm text-slate-600 dark:text-slate-300 ml-1">
                              {flavor.rating}
                            </span>
                          </div>
                          <span className="text-sm text-slate-500 dark:text-slate-400">
                            ({flavor.reviews})
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFavorite("flavor", flavor.id)}
                      className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="text-slate-600 dark:text-slate-300 text-sm line-clamp-2">
                    {flavor.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Badge
                        variant="secondary"
                        className="bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300"
                      >
                        {flavor.category}
                      </Badge>
                      {flavor.isPremium && (
                        <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
                          <Award className="w-3 h-3 mr-1" />
                          Premium
                        </Badge>
                      )}
                      {flavor.isSeasonal && (
                        <Badge className="bg-gradient-to-r from-green-400 to-emerald-500 text-white">
                          <Sparkles className="w-3 h-3 mr-1" />
                          Seasonal
                        </Badge>
                      )}
                    </div>
                    <span className="text-lg font-bold text-slate-900 dark:text-white">
                      {flavor.price}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {flavor.availableAt.length} stores
                      </span>
                    </div>
                    <Button
                      size="sm"
                      className="bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white"
                    >
                      <ShoppingCart className="w-4 h-4 mr-1" />
                      Order
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {activeTab === "stores" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStores.map((store) => (
              <Card
                key={store.id}
                className="group bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-rose-200/50 dark:border-rose-800/40 hover:shadow-xl hover:shadow-rose-100/50 dark:hover:shadow-black/30 transition-all duration-300"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-12 h-12 bg-gradient-to-br from-rose-100 to-pink-100 dark:from-rose-900/30 dark:to-pink-900/30">
                        <AvatarFallback className="text-2xl">
                          {store.image}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                          {store.name}
                        </CardTitle>
                        <div className="flex items-center space-x-2 mt-1">
                          <div className="flex items-center">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span className="text-sm text-slate-600 dark:text-slate-300 ml-1">
                              {store.rating}
                            </span>
                          </div>
                          <span className="text-sm text-slate-500 dark:text-slate-400">
                            {store.distance}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFavorite("store", store.id)}
                      className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Badge
                      className={`${
                        store.status === "open"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                          : "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"
                      }`}
                    >
                      {store.status}
                    </Badge>
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      {store.favoriteCount} favorites
                    </span>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      Specialties:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {store.specialties.map((specialty, idx) => (
                        <Badge
                          key={idx}
                          variant="outline"
                          className="text-xs bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-700 text-rose-700 dark:text-rose-300"
                        >
                          {specialty}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Last visited: {store.lastVisited}
                    </span>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-900/20"
                      >
                        <Share2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white"
                      >
                        Visit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {((activeTab === "flavors" && filteredFlavors.length === 0) ||
          (activeTab === "stores" && filteredStores.length === 0)) && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">
              {activeTab === "flavors" ? "🍦" : "🏪"}
            </div>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
              No favorites found
            </h3>
            <p className="text-slate-600 dark:text-slate-300 mb-4">
              {activeTab === "flavors"
                ? "Start adding flavors to your favorites!"
                : "Save your favorite stores for quick access!"}
            </p>
            <Button className="bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white">
              Browse {activeTab === "flavors" ? "Flavors" : "Stores"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
