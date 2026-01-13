"use client";

import React, { useState, useEffect } from "react";
import "@/styles/page-animations.css";
import {
  FileText,
  Download,
  RefreshCw,
  Calendar,
  Filter,
  Search,
  Eye,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle,
  Plus,
  Share2,
  Star,
  FileSpreadsheet,
  FilePieChart,
  FileBarChart,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

// Executive reports mock data
const reportsData = [
  {
    id: "RPT-001",
    title: "Q4 2024 Financial Performance Report",
    type: "financial",
    category: "Quarterly",
    status: "completed",
    priority: "high",
    author: "CFO Office",
    createdAt: "2024-01-15",
    lastUpdated: "2024-01-15",
    size: "2.4 MB",
    pages: 45,
    downloads: 128,
    views: 342,
    description: "Comprehensive financial analysis including revenue, expenses, and profitability metrics for Q4 2024.",
    tags: ["Finance", "Quarterly", "Revenue"],
  },
  {
    id: "RPT-002",
    title: "Market Analysis - European Expansion",
    type: "strategic",
    category: "Strategic",
    status: "completed",
    priority: "high",
    author: "Strategy Team",
    createdAt: "2024-01-12",
    lastUpdated: "2024-01-14",
    size: "5.8 MB",
    pages: 78,
    downloads: 89,
    views: 256,
    description: "In-depth market analysis for potential European market expansion opportunities.",
    tags: ["Strategy", "Expansion", "Europe"],
  },
  {
    id: "RPT-003",
    title: "Annual HR Performance Review 2024",
    type: "hr",
    category: "Annual",
    status: "in_review",
    priority: "medium",
    author: "HR Department",
    createdAt: "2024-01-10",
    lastUpdated: "2024-01-13",
    size: "3.2 MB",
    pages: 52,
    downloads: 45,
    views: 178,
    description: "Annual review of employee performance, retention rates, and compensation analysis.",
    tags: ["HR", "Performance", "Annual"],
  },
  {
    id: "RPT-004",
    title: "Technology Infrastructure Assessment",
    type: "technology",
    category: "Assessment",
    status: "completed",
    priority: "medium",
    author: "IT Department",
    createdAt: "2024-01-08",
    lastUpdated: "2024-01-11",
    size: "4.1 MB",
    pages: 63,
    downloads: 67,
    views: 198,
    description: "Assessment of current technology infrastructure and recommendations for upgrades.",
    tags: ["Technology", "Infrastructure", "IT"],
  },
  {
    id: "RPT-005",
    title: "Customer Satisfaction Survey Results",
    type: "customer",
    category: "Survey",
    status: "completed",
    priority: "high",
    author: "Customer Success",
    createdAt: "2024-01-05",
    lastUpdated: "2024-01-09",
    size: "1.8 MB",
    pages: 34,
    downloads: 156,
    views: 423,
    description: "Analysis of customer satisfaction survey results with actionable insights.",
    tags: ["Customer", "Survey", "Satisfaction"],
  },
  {
    id: "RPT-006",
    title: "Supply Chain Optimization Report",
    type: "operations",
    category: "Operations",
    status: "draft",
    priority: "low",
    author: "Operations Team",
    createdAt: "2024-01-03",
    lastUpdated: "2024-01-07",
    size: "2.9 MB",
    pages: 41,
    downloads: 23,
    views: 89,
    description: "Analysis of supply chain efficiency and recommendations for optimization.",
    tags: ["Operations", "Supply Chain", "Efficiency"],
  },
];

const reportCategories = [
  { label: "All Reports", value: "all", icon: FileText, count: 6 },
  { label: "Financial", value: "financial", icon: FileSpreadsheet, count: 1 },
  { label: "Strategic", value: "strategic", icon: FilePieChart, count: 1 },
  { label: "HR", value: "hr", icon: FileBarChart, count: 1 },
  { label: "Technology", value: "technology", icon: FileText, count: 1 },
  { label: "Customer", value: "customer", icon: FileText, count: 1 },
  { label: "Operations", value: "operations", icon: FileText, count: 1 },
];

const recentActivity = [
  { id: 1, action: "Downloaded", report: "Q4 Financial Report", user: "John Smith", time: "2 hours ago" },
  { id: 2, action: "Viewed", report: "Market Analysis", user: "Sarah Johnson", time: "4 hours ago" },
  { id: 3, action: "Shared", report: "HR Performance Review", user: "Mike Davis", time: "6 hours ago" },
  { id: 4, action: "Updated", report: "Tech Assessment", user: "Emily Chen", time: "1 day ago" },
];

export default function ExecutiveReportsPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Simulate network request
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400";
      case "in_review": return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "draft": return "bg-slate-100 text-slate-700 dark:bg-slate-900/20 dark:text-slate-400";
      default: return "bg-slate-100 text-slate-700 dark:bg-slate-900/20 dark:text-slate-400";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400";
      case "medium": return "bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400";
      case "low": return "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400";
      default: return "bg-slate-100 text-slate-700 dark:bg-slate-900/20 dark:text-slate-400";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "financial": return FileSpreadsheet;
      case "strategic": return FilePieChart;
      case "hr": return FileBarChart;
      default: return FileText;
    }
  };

  const filteredReports = reportsData.filter(report => {
    const matchesCategory = selectedCategory === "all" || report.type === selectedCategory;
    const matchesSearch = report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (isLoading) {
    return (
      <div className="relative">
        <div className="relative z-10">
          {/* Header Skeleton */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <Skeleton className="w-16 h-16 rounded-2xl bg-purple-200 dark:bg-purple-900/30" />
                <div className="space-y-2">
                  <Skeleton className="h-10 w-64 bg-purple-200 dark:bg-purple-900/30" />
                  <Skeleton className="h-5 w-80 bg-purple-100 dark:bg-purple-900/20" />
                </div>
              </div>
              <div className="flex gap-3">
                <Skeleton className="h-10 w-24 bg-purple-100 dark:bg-purple-900/20" />
                <Skeleton className="h-10 w-32 bg-purple-200 dark:bg-purple-900/30" />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Skeleton className="h-11 flex-1 max-w-md bg-purple-100 dark:bg-purple-900/20" />
              <Skeleton className="h-10 w-10 bg-purple-100 dark:bg-purple-900/20" />
              <Skeleton className="h-10 w-10 bg-purple-100 dark:bg-purple-900/20" />
            </div>
          </div>

          {/* Stats Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-purple-200/50 dark:border-purple-800/40">
                <div className="flex items-center justify-between mb-4">
                  <Skeleton className="w-12 h-12 rounded-xl bg-purple-200 dark:bg-purple-900/30" />
                  <Skeleton className="w-5 h-5 bg-purple-100 dark:bg-purple-900/20" />
                </div>
                <Skeleton className="h-8 w-16 mb-1 bg-purple-200 dark:bg-purple-900/30" />
                <Skeleton className="h-4 w-24 bg-purple-100 dark:bg-purple-900/20" />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Categories Skeleton */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-purple-200/50 dark:border-purple-800/40">
                <Skeleton className="h-6 w-24 mb-4 bg-purple-200 dark:bg-purple-900/30" />
                <div className="space-y-2">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full rounded-xl bg-purple-100 dark:bg-purple-900/20" />
                  ))}
                </div>
              </div>
              <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-purple-200/50 dark:border-purple-800/40">
                <Skeleton className="h-6 w-32 mb-4 bg-purple-200 dark:bg-purple-900/30" />
                <div className="space-y-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <Skeleton className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/20" />
                      <div className="flex-1 space-y-1">
                        <Skeleton className="h-4 w-full bg-purple-100 dark:bg-purple-900/20" />
                        <Skeleton className="h-3 w-20 bg-purple-100 dark:bg-purple-900/20" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Reports List Skeleton */}
            <div className="lg:col-span-3">
              <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl shadow-lg border border-purple-200/50 dark:border-purple-800/40">
                <div className="p-6 border-b border-purple-200/50 dark:border-purple-800/40">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-7 w-32 bg-purple-200 dark:bg-purple-900/30" />
                    <Skeleton className="h-5 w-20 bg-purple-100 dark:bg-purple-900/20" />
                  </div>
                </div>
                <div className="divide-y divide-purple-200/50 dark:divide-purple-800/40">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="p-6">
                      <div className="flex items-start gap-4">
                        <Skeleton className="w-12 h-12 rounded-xl bg-purple-200 dark:bg-purple-900/30" />
                        <div className="flex-1 space-y-3">
                          <div className="flex items-center gap-3">
                            <Skeleton className="h-5 w-64 bg-purple-200 dark:bg-purple-900/30" />
                            <Skeleton className="h-5 w-20 rounded-full bg-purple-100 dark:bg-purple-900/20" />
                            <Skeleton className="h-5 w-16 rounded-full bg-purple-100 dark:bg-purple-900/20" />
                          </div>
                          <Skeleton className="h-4 w-full bg-purple-100 dark:bg-purple-900/20" />
                          <div className="flex items-center gap-6">
                            <Skeleton className="h-3 w-24 bg-purple-100 dark:bg-purple-900/20" />
                            <Skeleton className="h-3 w-20 bg-purple-100 dark:bg-purple-900/20" />
                            <Skeleton className="h-3 w-16 bg-purple-100 dark:bg-purple-900/20" />
                          </div>
                          <div className="flex gap-2">
                            <Skeleton className="h-6 w-16 rounded-full bg-purple-100 dark:bg-purple-900/20" />
                            <Skeleton className="h-6 w-20 rounded-full bg-purple-100 dark:bg-purple-900/20" />
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Skeleton className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20" />
                          <Skeleton className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20" />
                          <Skeleton className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="relative z-10">
        
        {/* Header */}
        <div className="mb-8 animate-fade-in-up">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-violet-700 rounded-2xl flex items-center justify-center shadow-lg">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-slate-800 dark:text-white">Executive Reports</h1>
                <p className="text-slate-600 dark:text-slate-400 text-lg">Strategic reports and business intelligence</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="border-purple-200 dark:border-purple-800">
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </Button>
              <Button className="bg-gradient-to-r from-purple-600 to-violet-700 hover:from-purple-700 hover:to-violet-800 text-white">
                <Plus className="w-4 h-4 mr-2" />
                New Report
              </Button>
            </div>
          </div>

          {/* Search */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                type="text"
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white/80 dark:bg-slate-800/80 border-purple-200 dark:border-purple-800 rounded-xl"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="icon" className="border-purple-200 dark:border-purple-800">
                <RefreshCw className="w-5 h-5" />
              </Button>
              <Button variant="outline" size="icon" className="border-purple-200 dark:border-purple-800">
                <Download className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-purple-200/50 dark:border-purple-800/40">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-violet-700 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">24</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">Total Reports</p>
          </div>

          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-purple-200/50 dark:border-purple-800/40">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-purple-700 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">18</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">Completed</p>
          </div>

          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-purple-200/50 dark:border-purple-800/40">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-600 to-purple-700 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">4</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">In Review</p>
          </div>

          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-purple-200/50 dark:border-purple-800/40">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-700 rounded-xl flex items-center justify-center">
                <Eye className="w-6 h-6 text-white" />
              </div>
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">1,486</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">Total Views</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Categories */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-purple-200/50 dark:border-purple-800/40">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Categories</h3>
              <div className="space-y-2">
                {reportCategories.map((category) => {
                  const Icon = category.icon;
                  return (
                    <button
                      key={category.value}
                      onClick={() => setSelectedCategory(category.value)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                        selectedCategory === category.value
                          ? "bg-gradient-to-r from-purple-600 to-violet-700 text-white shadow-lg"
                          : "bg-purple-50/50 dark:bg-slate-700/50 text-slate-700 dark:text-slate-300 hover:bg-purple-100 dark:hover:bg-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4" />
                        <span className="text-sm font-medium">{category.label}</span>
                      </div>
                      <Badge className={selectedCategory === category.value ? "bg-white/20 text-white" : "bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300"}>
                        {category.count}
                      </Badge>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-purple-200/50 dark:border-purple-800/40 mt-6">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Recent Activity</h3>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <Clock className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-800 dark:text-white">
                        <span className="font-medium">{activity.user}</span> {activity.action.toLowerCase()} <span className="text-purple-600 dark:text-purple-400">{activity.report}</span>
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Reports List */}
          <div className="lg:col-span-3">
            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl shadow-lg border border-purple-200/50 dark:border-purple-800/40">
              <div className="p-6 border-b border-purple-200/50 dark:border-purple-800/40">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-slate-800 dark:text-white">
                    {selectedCategory === "all" ? "All Reports" : reportCategories.find(c => c.value === selectedCategory)?.label}
                  </h3>
                  <span className="text-sm text-slate-600 dark:text-slate-400">{filteredReports.length} reports</span>
                </div>
              </div>
              
              <div className="divide-y divide-purple-200/50 dark:divide-purple-800/40">
                {filteredReports.map((report) => {
                  const TypeIcon = getTypeIcon(report.type);
                  return (
                    <div key={report.id} className="p-6 hover:bg-purple-50/50 dark:hover:bg-slate-700/50 transition-all cursor-pointer">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-violet-700 rounded-xl flex items-center justify-center flex-shrink-0">
                          <TypeIcon className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="font-semibold text-slate-800 dark:text-white truncate">{report.title}</h4>
                            <Badge className={getStatusColor(report.status)}>
                              {report.status === "in_review" ? "In Review" : report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                            </Badge>
                            <Badge className={getPriorityColor(report.priority)}>
                              {report.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-3 line-clamp-2">{report.description}</p>
                          <div className="flex items-center gap-6 text-xs text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {report.lastUpdated}
                            </span>
                            <span className="flex items-center gap-1">
                              <FileText className="w-3 h-3" />
                              {report.pages} pages
                            </span>
                            <span className="flex items-center gap-1">
                              <Download className="w-3 h-3" />
                              {report.downloads}
                            </span>
                            <span className="flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              {report.views}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2 mt-3">
                            {report.tags.map((tag) => (
                              <span key={tag} className="px-2 py-1 bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 text-xs rounded-full">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="icon" className="hover:bg-purple-100 dark:hover:bg-purple-900/20">
                            <Star className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="hover:bg-purple-100 dark:hover:bg-purple-900/20">
                            <Share2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="hover:bg-purple-100 dark:hover:bg-purple-900/20">
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
