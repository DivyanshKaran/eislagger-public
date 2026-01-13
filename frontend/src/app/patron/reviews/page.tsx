"use client";

import { useState } from "react";
import {
  Search,
  Star,
  ThumbsUp,
  MessageCircle,
  Edit,
  Trash2,
  Calendar,
  MapPin,
  Share2,
  Download,
  RefreshCw,
  Package,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const userReviews = [
  {
    id: 1,
    flavor: "Mango Tango",
    emoji: "🥭",
    store: "EisLager Berlin Central",
    rating: 5,
    title: "Absolutely Amazing!",
    content:
      "This mango flavor is incredible! Perfect balance of sweetness and tanginess.",
    date: "2024-01-15",
    helpful: 12,
    comments: 3,
    isVerified: true,
    orderDetails: "Order #1234",
    tags: ["Great Taste", "Good Value"],
  },
  {
    id: 2,
    flavor: "Chocolate Dream",
    emoji: "🍫",
    store: "EisLager Mumbai Downtown",
    rating: 4,
    title: "Rich and Decadent",
    content: "Very rich chocolate flavor with nice cocoa nibs.",
    date: "2024-01-14",
    helpful: 8,
    comments: 1,
    isVerified: true,
    orderDetails: "Order #1235",
    tags: ["Premium Quality"],
  },
];

const reviewStats = {
  totalReviews: 23,
  averageRating: 4.4,
  recentReviews: 5,
  helpfulReviews: 18,
};

const filters = [
  { id: "all", label: "All Reviews" },
  { id: "5-star", label: "5 Stars" },
  { id: "verified", label: "Verified" },
];

export default function PatronReviewsPage() {
  const [search, setSearch] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating ? "text-yellow-400 fill-current" : "text-slate-300"
        }`}
      />
    ));
  };

  return (
    <div className="relative">
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
            <Star className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-slate-800 dark:text-white">
              My Reviews
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Share your thoughts and experiences
            </p>
          </div>
        </div>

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

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                {reviewStats.totalReviews}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Total Reviews
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-fuchsia-600 rounded-lg flex items-center justify-center">
              <Star className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                {reviewStats.averageRating}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Avg Rating
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-fuchsia-500 to-rose-600 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                {reviewStats.recentReviews}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                This Month
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-rose-200/50 dark:border-rose-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
              <ThumbsUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                {reviewStats.helpfulReviews}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Helpful Votes
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <Input
            placeholder="Search reviews..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-11 bg-white/80 dark:bg-slate-800/80 border-rose-200 dark:border-rose-800 focus-visible:ring-rose-300"
          />
        </div>
      </div>

      <div className="space-y-6">
        {userReviews.map((review) => (
          <Card
            key={review.id}
            className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-rose-200/50 dark:border-rose-800/40 hover:shadow-xl transition-all"
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Avatar className="w-12 h-12 bg-gradient-to-br from-rose-100 to-pink-100">
                    <AvatarFallback className="text-2xl">
                      {review.emoji}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {review.flavor}
                    </h3>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-500" />
                      <span className="text-sm text-slate-600 dark:text-slate-300">
                        {review.store}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="hover:bg-rose-50"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex">{renderStars(review.rating)}</div>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {review.rating}/5
                </span>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white mb-2">
                  {review.title}
                </h4>
                <p className="text-slate-600 dark:text-slate-300">
                  {review.content}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {review.tags.map((tag, idx) => (
                  <Badge
                    key={idx}
                    variant="outline"
                    className="bg-rose-50 dark:bg-rose-950/20 border-rose-200 text-rose-700"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-rose-100">
                <div className="flex gap-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-slate-500 hover:text-rose-600"
                  >
                    <ThumbsUp className="w-4 h-4 mr-1" />
                    Helpful ({review.helpful})
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-slate-500 hover:text-rose-600"
                  >
                    <MessageCircle className="w-4 h-4 mr-1" />
                    Comments ({review.comments})
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-slate-500 hover:text-rose-600"
                  >
                    <Share2 className="w-4 h-4 mr-1" />
                    Share
                  </Button>
                </div>
                <span className="text-sm text-slate-500">
                  {review.orderDetails}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
