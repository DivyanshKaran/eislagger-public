"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  Heart,
  Star,
  ShoppingCart,
  MapPin,
  Clock,
  Users,
  Award,
  Sparkles,
  IceCream,
  TrendingUp,
  Package,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useFlavors, useSearchFlavors } from "@/hooks/useFlavors";
import { Skeleton } from "@/components/ui/skeleton";
import type { Flavor } from "@/types/models";

// Mock flavors data for when API is unavailable
const mockFlavors: Flavor[] = [
  {
    id: "1",
    name: "Vanilla Dream",
    description: "Classic Madagascar vanilla bean ice cream with a silky smooth texture and rich aromatic flavor.",
    price: 4.99,
    category: "Classic",
    ingredients: ["Fresh Cream", "Madagascar Vanilla", "Sugar", "Egg Yolks"],
    allergens: ["Dairy", "Eggs"],
    nutritionalInfo: { calories: 180, protein: 4, carbs: 20, fat: 10, sugar: 18, fiber: 0 },
    images: ["/flavors/vanilla.jpg"],
    rating: 4.8,
    reviewCount: 127,
    isAvailable: true,
    stock: 50,
    tags: ["Classic", "Bestseller", "Creamy"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2",
    name: "Belgian Chocolate",
    description: "Rich dark Belgian chocolate ice cream with cocoa nibs and a velvety finish.",
    price: 5.49,
    category: "Chocolate",
    ingredients: ["Belgian Chocolate", "Fresh Cream", "Cocoa Nibs", "Sugar"],
    allergens: ["Dairy", "Soy"],
    nutritionalInfo: { calories: 220, protein: 5, carbs: 25, fat: 12, sugar: 22, fiber: 2 },
    images: ["/flavors/chocolate.jpg"],
    rating: 4.9,
    reviewCount: 203,
    isAvailable: true,
    stock: 45,
    tags: ["Chocolate", "Premium", "Rich"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "3",
    name: "Strawberry Fields",
    description: "Fresh strawberry ice cream made with real organic strawberries and a hint of cream.",
    price: 5.29,
    category: "Fruit",
    ingredients: ["Organic Strawberries", "Fresh Cream", "Sugar", "Lemon Zest"],
    allergens: ["Dairy"],
    nutritionalInfo: { calories: 160, protein: 3, carbs: 22, fat: 8, sugar: 20, fiber: 1 },
    images: ["/flavors/strawberry.jpg"],
    rating: 4.7,
    reviewCount: 156,
    isAvailable: true,
    stock: 38,
    tags: ["Fruit", "Fresh", "Organic"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "4",
    name: "Mint Chocolate Chip",
    description: "Refreshing peppermint ice cream studded with dark chocolate chips.",
    price: 5.49,
    category: "Mint",
    ingredients: ["Fresh Cream", "Peppermint", "Dark Chocolate Chips", "Sugar"],
    allergens: ["Dairy", "Soy"],
    nutritionalInfo: { calories: 190, protein: 4, carbs: 21, fat: 11, sugar: 19, fiber: 1 },
    images: ["/flavors/mint-chip.jpg"],
    rating: 4.6,
    reviewCount: 189,
    isAvailable: true,
    stock: 42,
    tags: ["Mint", "Chocolate", "Refreshing"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "5",
    name: "Salted Caramel",
    description: "Buttery caramel ice cream with sea salt flakes and caramel swirls.",
    price: 5.79,
    category: "Caramel",
    ingredients: ["Caramel", "Sea Salt", "Fresh Cream", "Butter", "Sugar"],
    allergens: ["Dairy"],
    nutritionalInfo: { calories: 210, protein: 4, carbs: 26, fat: 11, sugar: 24, fiber: 0 },
    images: ["/flavors/salted-caramel.jpg"],
    rating: 4.9,
    reviewCount: 234,
    isAvailable: true,
    stock: 35,
    tags: ["Caramel", "Premium", "Bestseller"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "6",
    name: "Pistachio Delight",
    description: "Authentic Sicilian pistachio ice cream with roasted pistachio pieces.",
    price: 6.49,
    category: "Nut",
    ingredients: ["Sicilian Pistachios", "Fresh Cream", "Sugar", "Almond Extract"],
    allergens: ["Dairy", "Tree Nuts"],
    nutritionalInfo: { calories: 200, protein: 6, carbs: 18, fat: 13, sugar: 16, fiber: 2 },
    images: ["/flavors/pistachio.jpg"],
    rating: 4.8,
    reviewCount: 145,
    isAvailable: true,
    stock: 28,
    tags: ["Nut", "Premium", "Italian"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "7",
    name: "Mango Tango",
    description: "Tropical Alphonso mango sorbet with a tangy-sweet flavor profile.",
    price: 5.29,
    category: "Fruit",
    ingredients: ["Alphonso Mango", "Sugar", "Lime Juice", "Water"],
    allergens: [],
    nutritionalInfo: { calories: 140, protein: 1, carbs: 35, fat: 0, sugar: 32, fiber: 2 },
    images: ["/flavors/mango.jpg"],
    rating: 4.7,
    reviewCount: 112,
    isAvailable: true,
    stock: 40,
    tags: ["Fruit", "Vegan", "Tropical"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "8",
    name: "Cookies & Cream",
    description: "Vanilla ice cream loaded with crushed chocolate sandwich cookies.",
    price: 5.49,
    category: "Classic",
    ingredients: ["Fresh Cream", "Vanilla", "Chocolate Cookies", "Sugar"],
    allergens: ["Dairy", "Wheat", "Soy"],
    nutritionalInfo: { calories: 230, protein: 4, carbs: 28, fat: 12, sugar: 22, fiber: 1 },
    images: ["/flavors/cookies-cream.jpg"],
    rating: 4.8,
    reviewCount: 278,
    isAvailable: true,
    stock: 55,
    tags: ["Classic", "Bestseller", "Kids Favorite"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "9",
    name: "Espresso Crunch",
    description: "Bold espresso ice cream with chocolate-covered espresso bean pieces.",
    price: 5.99,
    category: "Coffee",
    ingredients: ["Espresso", "Fresh Cream", "Chocolate Espresso Beans", "Sugar"],
    allergens: ["Dairy", "Soy"],
    nutritionalInfo: { calories: 195, protein: 5, carbs: 22, fat: 10, sugar: 20, fiber: 1 },
    images: ["/flavors/espresso.jpg"],
    rating: 4.6,
    reviewCount: 98,
    isAvailable: true,
    stock: 32,
    tags: ["Coffee", "Premium", "Bold"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "10",
    name: "Blueberry Cheesecake",
    description: "Creamy cheesecake ice cream with blueberry swirl and graham cracker pieces.",
    price: 5.79,
    category: "Specialty",
    ingredients: ["Cream Cheese", "Blueberries", "Graham Crackers", "Fresh Cream"],
    allergens: ["Dairy", "Wheat"],
    nutritionalInfo: { calories: 215, protein: 4, carbs: 24, fat: 12, sugar: 21, fiber: 1 },
    images: ["/flavors/blueberry-cheesecake.jpg"],
    rating: 4.7,
    reviewCount: 134,
    isAvailable: true,
    stock: 30,
    tags: ["Specialty", "Cheesecake", "Fruit"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "11",
    name: "Hazelnut Praline",
    description: "Roasted hazelnut ice cream with praline crunch and chocolate drizzle.",
    price: 6.29,
    category: "Nut",
    ingredients: ["Roasted Hazelnuts", "Praline", "Fresh Cream", "Dark Chocolate"],
    allergens: ["Dairy", "Tree Nuts", "Soy"],
    nutritionalInfo: { calories: 225, protein: 5, carbs: 20, fat: 15, sugar: 18, fiber: 2 },
    images: ["/flavors/hazelnut.jpg"],
    rating: 4.8,
    reviewCount: 167,
    isAvailable: true,
    stock: 25,
    tags: ["Nut", "Premium", "European"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "12",
    name: "Lemon Sorbet",
    description: "Zesty Italian lemon sorbet made with fresh Amalfi lemons.",
    price: 4.79,
    category: "Fruit",
    ingredients: ["Amalfi Lemons", "Sugar", "Water"],
    allergens: [],
    nutritionalInfo: { calories: 120, protein: 0, carbs: 30, fat: 0, sugar: 28, fiber: 0 },
    images: ["/flavors/lemon.jpg"],
    rating: 4.5,
    reviewCount: 89,
    isAvailable: true,
    stock: 48,
    tags: ["Fruit", "Vegan", "Refreshing"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const filters = [
  { id: "price-low", label: "Price: Low to High" },
  { id: "price-high", label: "Price: High to Low" },
  { id: "rating", label: "Highest Rated" },
  { id: "popular", label: "Most Popular" },
  { id: "newest", label: "Newest" },
];

export default function PatronBrowsePage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedFilter, setSelectedFilter] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  // Simulate 3 second network delay
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  // Use the new hooks for data fetching
  const {
    data: flavorsResponse,
    isLoading: apiLoading,
    error,
  } = useFlavors({
    available: true,
    page: 1,
    limit: 100,
  });
  
  // Use API data if available, otherwise fall back to mock data
  const apiFlavors = flavorsResponse?.data || [];
  const flavors = apiFlavors.length > 0 ? apiFlavors : mockFlavors;
  
  const { data: searchResultsResponse } = useSearchFlavors(search);
  const searchResults = searchResultsResponse?.data || [];

  // Use search results if there's a search term, otherwise use all flavors
  const displayFlavors = search && searchResults.length > 0 ? searchResults : flavors;

  // Combined loading state
  const loading = isInitialLoading || apiLoading;

  // Generate categories from flavors data
  const categories = [
    { id: "all", name: "All Flavors", count: flavors.length },
    ...Array.from(new Set(flavors.map((f) => f.category))).map((category) => ({
      id: category.toLowerCase(),
      name: category,
      count: flavors.filter((f) => f.category === category).length,
    })),
  ];

  const filteredFlavors = displayFlavors.filter((flavor) => {
    const matchesSearch =
      flavor.name.toLowerCase().includes(search.toLowerCase()) ||
      (flavor.description &&
        flavor.description.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory =
      selectedCategory === "all" ||
      flavor.category.toLowerCase() === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleFavorite = (flavorId: string) => {
    setFavorites((prev) =>
      prev.includes(flavorId)
        ? prev.filter((id) => id !== flavorId)
        : [...prev, flavorId]
    );
  };

  const getCategoryCount = (categoryId: string) => {
    if (categoryId === "all") return flavors.length;
    return flavors.filter((f) => f.category.toLowerCase() === categoryId)
      .length;
  };

  if (loading) {
    return (
      <div className="min-h-screen p-6">
        <div className="space-y-8">
          {/* Header Skeleton */}
          <div className="flex items-center gap-4 mb-6">
            <Skeleton className="w-14 h-14 rounded-xl bg-rose-200 dark:bg-rose-900/30" />
            <div className="space-y-2">
              <Skeleton className="h-10 w-64 bg-rose-200 dark:bg-rose-900/30" />
              <Skeleton className="h-5 w-96 bg-rose-100 dark:bg-rose-900/20" />
            </div>
          </div>

          {/* Search Skeleton */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Skeleton className="h-11 flex-1 bg-rose-100 dark:bg-rose-900/20" />
            <Skeleton className="h-11 w-28 bg-rose-100 dark:bg-rose-900/20" />
          </div>

          {/* Category Chips Skeleton */}
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-24 rounded-full bg-rose-100 dark:bg-rose-900/20" />
            ))}
          </div>

          {/* Stats Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-lg bg-rose-200 dark:bg-rose-900/30" />
                  <div className="space-y-2">
                    <Skeleton className="h-7 w-16 bg-rose-200 dark:bg-rose-900/30" />
                    <Skeleton className="h-4 w-24 bg-rose-100 dark:bg-rose-900/20" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Flavor Cards Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
                <div className="flex items-start gap-3 mb-4">
                  <Skeleton className="w-12 h-12 rounded-full bg-rose-200 dark:bg-rose-900/30" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-32 bg-rose-200 dark:bg-rose-900/30" />
                    <Skeleton className="h-4 w-20 bg-rose-100 dark:bg-rose-900/20" />
                  </div>
                  <Skeleton className="w-8 h-8 rounded bg-rose-100 dark:bg-rose-900/20" />
                </div>
                <Skeleton className="h-12 w-full mb-4 bg-rose-100 dark:bg-rose-900/20" />
                <div className="flex items-center justify-between mb-4">
                  <Skeleton className="h-6 w-16 rounded-full bg-rose-100 dark:bg-rose-900/20" />
                  <Skeleton className="h-6 w-14 bg-rose-200 dark:bg-rose-900/30" />
                </div>
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-20 bg-rose-100 dark:bg-rose-900/20" />
                  <Skeleton className="h-9 w-20 rounded bg-rose-200 dark:bg-rose-900/30" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Don't show error page - just use mock data (already handled above)

  return (
    <div className="relative">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
            <IceCream className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-slate-800 dark:text-white">
              Browse Flavors
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Discover artisan ice cream crafted for moments that matter
            </p>
          </div>
        </div>

        {/* Search and Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <Input
              placeholder="Search flavors (e.g., pistachio, mocha)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-11 bg-white/80 dark:bg-slate-800/80 border-rose-200 dark:border-rose-800 focus-visible:ring-rose-300"
            />
          </div>
          <Button
            variant="outline"
            className="h-11 border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-900/20"
          >
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
        </div>

        {/* Category Chips */}
        <div className="flex flex-wrap gap-2 mb-4">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              onClick={() => setSelectedCategory(category.id)}
              className={`h-9 rounded-full ${
                selectedCategory === category.id
                  ? "bg-gradient-to-r from-rose-500 to-pink-600 text-white border-0 hover:from-rose-600 hover:to-pink-700"
                  : "bg-white/80 dark:bg-slate-800/80 border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-900/20"
              }`}
            >
              {category.name}
              <Badge
                variant="secondary"
                className={`ml-2 ${
                  selectedCategory === category.id
                    ? "bg-white/20 text-white"
                    : "bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300"
                }`}
              >
                {getCategoryCount(category.id)}
              </Badge>
            </Button>
          ))}
        </div>

        {/* Sort Options */}
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <Button
              key={filter.id}
              variant={selectedFilter === filter.id ? "default" : "outline"}
              onClick={() => setSelectedFilter(filter.id)}
              size="sm"
              className={`${
                selectedFilter === filter.id
                  ? "bg-gradient-to-r from-rose-500 to-pink-600 text-white border-0 hover:from-rose-600 hover:to-pink-700"
                  : "bg-white/80 dark:bg-slate-800/80 border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-900/20"
              }`}
            >
              {filter.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                {flavors.length}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Total Flavors
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-fuchsia-600 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                {filteredFlavors.length}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Showing Results
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-fuchsia-500 to-rose-600 rounded-lg flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                {favorites.length}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Favorites
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Flavor Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredFlavors.map((flavor) => (
          <Link key={flavor.id} href={`/patron/browse/${flavor.id}`}>
            <Card className="group bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-rose-200/50 dark:border-rose-800/40 hover:shadow-xl hover:shadow-rose-100/50 dark:hover:shadow-black/30 transition-all duration-300">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-12 h-12 bg-gradient-to-br from-rose-100 to-pink-100 dark:from-rose-900/30 dark:to-pink-900/30">
                      <AvatarFallback className="text-2xl text-rose-600 dark:text-rose-400">
                        {flavor.name.charAt(0)}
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
                            {flavor.rating?.toFixed(1) || "5.0"}
                          </span>
                        </div>
                        <span className="text-sm text-slate-500 dark:text-slate-400">
                          ({flavor.reviewCount || 0})
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.preventDefault();
                      toggleFavorite(flavor.id.toString());
                    }}
                    className={`p-2 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors ${
                      favorites.includes(flavor.id.toString())
                        ? "text-red-500"
                        : "text-slate-400 hover:text-red-500"
                    }`}
                  >
                    <Heart
                      className={`w-5 h-5 ${
                        favorites.includes(flavor.id.toString())
                          ? "fill-current"
                          : ""
                      }`}
                    />
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-slate-600 dark:text-slate-300 text-sm line-clamp-2">
                  {flavor.description ||
                    "Delicious handcrafted ice cream flavor"}
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Badge
                      variant="secondary"
                      className="bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300"
                    >
                      {flavor.category}
                    </Badge>
                    {flavor.tags?.includes("Bestseller") && (
                      <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
                        <Award className="w-3 h-3 mr-1" />
                        Popular
                      </Badge>
                    )}
                    {flavor.tags?.includes("Vegan") && (
                      <Badge className="bg-gradient-to-r from-green-400 to-emerald-500 text-white">
                        <Sparkles className="w-3 h-3 mr-1" />
                        Vegan
                      </Badge>
                    )}
                  </div>
                  <span className="text-lg font-bold text-slate-900 dark:text-white">
                    €{flavor.price}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center">
                    <Clock className="w-3 h-3 mr-1" />5 min
                  </div>
                  <div className="flex items-center">
                    <Users className="w-3 h-3 mr-1" />
                    {flavor.nutritionalInfo?.calories || 0} cal
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      5 stores
                    </span>
                  </div>
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.preventDefault();
                    }}
                    className="bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white"
                  >
                    <ShoppingCart className="w-4 h-4 mr-1" />
                    Order
                  </Button>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* No Results */}
      {filteredFlavors.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🍦</div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            No flavors found
          </h3>
          <p className="text-slate-600 dark:text-slate-300">
            Try adjusting your search or filters
          </p>
        </div>
      )}
    </div>
  );
}
