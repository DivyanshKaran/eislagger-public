"use client";

import { useState } from "react";
import {
  Mail as MailIcon,
  Send,
  Archive,
  Trash2,
  Star,
  Reply,
  Forward,
  MoreVertical,
  Paperclip,
  Download,
  Clock,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

// Mock email data for patrons
const emails = [
  {
    id: 1,
    from: "EisLagger Support",
    fromEmail: "support@eislagger.com",
    subject: "Welcome to EisLagger! Your Account is Ready",
    preview:
      "Thank you for joining EisLagger! We're excited to have you as part of our ice cream community...",
    content:
      "Dear Valued Customer,\n\nThank you for joining EisLagger! We're excited to have you as part of our ice cream community.\n\nYour account is now active and you can:\n• Browse our delicious ice cream flavors\n• Place orders for pickup or delivery\n• Track your order history\n• Earn loyalty points\n• Get exclusive offers and promotions\n\nVisit our stores or order online to get started!\n\nSweet regards,\nThe EisLagger Team",
    timestamp: "1 hour ago",
    isRead: false,
    isStarred: true,
    priority: "high",
    category: "welcome",
    attachments: ["Welcome_Guide.pdf", "Loyalty_Program.pdf"],
  },
  {
    id: 2,
    from: "Sarah Johnson",
    fromEmail: "sarah.johnson@eislagger.com",
    subject: "New Seasonal Flavors Available Now!",
    preview:
      "We're excited to announce our new seasonal collection featuring unique flavors...",
    content:
      "Hello Ice Cream Lover!\n\nWe're excited to announce our new seasonal collection featuring unique flavors inspired by autumn:\n\nNew Flavors:\n• Pumpkin Spice Delight\n• Apple Cinnamon Swirl\n• Maple Pecan Crunch\n• Caramel Apple Pie\n\nThese flavors are available for a limited time only. Visit your nearest EisLagger store or order online!\n\nBest,\nSarah Johnson\nProduct Development Manager",
    timestamp: "3 hours ago",
    isRead: true,
    isStarred: false,
    priority: "medium",
    category: "promotions",
    attachments: ["Seasonal_Menu.pdf"],
  },
  {
    id: 3,
    from: "EisLagger Rewards",
    fromEmail: "rewards@eislagger.com",
    subject: "You've Earned 50 Loyalty Points!",
    preview:
      "Congratulations! You've earned 50 loyalty points from your recent purchase...",
    content:
      "Congratulations!\n\nYou've earned 50 loyalty points from your recent purchase at EisLagger Downtown.\n\nYour Points Summary:\n• Current Balance: 250 points\n• Points Earned Today: 50 points\n• Next Reward: 50 points away\n\nRewards Available:\n• 300 points: Free small cone\n• 500 points: Free medium sundae\n• 1000 points: Free large specialty dessert\n\nKeep enjoying EisLagger to earn more rewards!\n\nEisLagger Rewards Team",
    timestamp: "1 day ago",
    isRead: true,
    isStarred: true,
    priority: "low",
    category: "rewards",
    attachments: ["Points_Statement.pdf"],
  },
  {
    id: 4,
    from: "Order Confirmation",
    fromEmail: "orders@eislagger.com",
    subject: "Your Order #12345 is Ready for Pickup!",
    preview:
      "Your order is ready and waiting for you at our downtown location...",
    content:
      "Hello!\n\nYour order #12345 is ready for pickup!\n\nOrder Details:\n• 2x Mango Tango (Large)\n• 1x Chocolate Dream (Medium)\n• 1x Vanilla Bean (Small)\n\nTotal: $42.50\n\nPickup Location:\nEisLagger Downtown\n123 Main Street\n\nPickup Hours: 10 AM - 9 PM\n\nPlease show this email or your order number at the counter.\n\nThank you for choosing EisLagger!\n\nOrder Team",
    timestamp: "2 days ago",
    isRead: false,
    isStarred: false,
    priority: "high",
    category: "orders",
    attachments: ["Order_Receipt.pdf"],
  },
  {
    id: 5,
    from: "Customer Feedback",
    fromEmail: "feedback@eislagger.com",
    subject: "We'd Love Your Feedback!",
    preview:
      "Help us improve by sharing your recent experience at EisLagger...",
    content:
      "Dear Customer,\n\nWe hope you enjoyed your recent visit to EisLagger!\n\nWe'd love to hear about your experience. Your feedback helps us serve you better.\n\nPlease take 2 minutes to complete our survey:\n• Rate your overall experience\n• Tell us about your favorite flavors\n• Share suggestions for improvement\n\nAs a thank you, you'll receive 25 bonus loyalty points!\n\nClick the link below to start:\n[Survey Link]\n\nThank you for being a valued customer!\n\nCustomer Experience Team\nEisLagger",
    timestamp: "3 days ago",
    isRead: true,
    isStarred: false,
    priority: "low",
    category: "feedback",
    attachments: [],
  },
];

const categories = [
  { label: "All", value: "all", icon: "📧" },
  { label: "Welcome", value: "welcome", icon: "👋" },
  { label: "Promotions", value: "promotions", icon: "🎉" },
  { label: "Rewards", value: "rewards", icon: "🎁" },
  { label: "Orders", value: "orders", icon: "🛒" },
  { label: "Feedback", value: "feedback", icon: "💬" },
];

export default function PatronEmailPage() {
  const [search] = useState("");
  const [selectedEmail, setSelectedEmail] = useState(emails[0]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  const filteredEmails = emails.filter((email) => {
    const matchesSearch =
      email.subject.toLowerCase().includes(search.toLowerCase()) ||
      email.from.toLowerCase().includes(search.toLowerCase()) ||
      email.preview.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || email.category === selectedCategory;
    const matchesUnread = !showUnreadOnly || !email.isRead;
    return matchesSearch && matchesCategory && matchesUnread;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-red-600 bg-red-100 dark:bg-red-900/20";
      case "medium":
        return "text-orange-600 bg-orange-100 dark:bg-orange-900/20";
      case "low":
        return "text-green-600 bg-green-100 dark:bg-green-900/20";
      default:
        return "text-gray-600 bg-gray-100 dark:bg-gray-900/20";
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "high":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case "medium":
        return <Clock className="w-4 h-4 text-orange-500" />;
      case "low":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="h-screen bg-rose-50 dark:bg-slate-900 overflow-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-12 w-96 h-96 bg-rose-300/30 dark:bg-rose-600/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 -right-12 w-96 h-96 bg-pink-300/30 dark:bg-pink-600/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative flex h-full gap-0">
        {/* Sidebar */}
        <div className="w-80 bg-rose-50 dark:bg-slate-800 border-r border-rose-200 dark:border-rose-800 shadow-xl flex flex-col">
          {/* Category Filters */}
          <div className="p-6 border-b border-rose-200 dark:border-rose-800">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-800 dark:text-rose-100">
                Categories
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowUnreadOnly(!showUnreadOnly)}
                className="text-xs hover:bg-rose-100 dark:hover:bg-rose-800 rounded-xl text-gray-700 dark:text-rose-100"
              >
                {showUnreadOnly ? (
                  <EyeOff className="w-3 h-3 mr-1" />
                ) : (
                  <Eye className="w-3 h-3 mr-1" />
                )}
                {showUnreadOnly ? "Show All" : "Unread Only"}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((category) => (
                <Button
                  key={category.value}
                  variant={
                    selectedCategory === category.value ? "default" : "ghost"
                  }
                  size="sm"
                  onClick={() => setSelectedCategory(category.value)}
                  className={`justify-start text-xs rounded-xl transition-all ${
                    selectedCategory === category.value
                      ? "bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/30"
                      : "text-gray-700 dark:text-rose-100 hover:bg-rose-100 dark:hover:bg-rose-800"
                  }`}
                >
                  <span className="mr-2">{category.icon}</span>
                  {category.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Email List */}
          <div className="p-6 space-y-3 flex-1 overflow-y-auto">
            {filteredEmails.map((email) => (
              <div
                key={email.id}
                onClick={() => setSelectedEmail(email)}
                className={`p-4 rounded-xl cursor-pointer transition-all hover:bg-rose-100 dark:hover:bg-rose-800 hover:shadow-md ${
                  selectedEmail.id === email.id
                    ? "bg-gradient-to-br from-rose-100 to-pink-100 dark:bg-gradient-to-br dark:from-rose-800 dark:to-pink-800 border border-rose-300 dark:border-rose-700 shadow-lg"
                    : "bg-white dark:bg-slate-700"
                } ${!email.isRead ? "border-l-4 border-l-rose-500" : ""}`}
              >
                <div className="flex items-start gap-3">
                  <Avatar className="w-10 h-10 flex-shrink-0">
                    <AvatarFallback className="bg-gradient-to-br from-rose-500 to-pink-600 text-white text-sm shadow-md">
                      {email.from
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-slate-800 dark:text-white truncate">
                        {email.from}
                      </h3>
                      {getPriorityIcon(email.priority)}
                      {email.isStarred && (
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                      )}
                      {!email.isRead && (
                        <div className="w-2 h-2 bg-rose-500 rounded-full"></div>
                      )}
                    </div>
                    <p className="text-sm font-medium text-slate-800 dark:text-white truncate">
                      {email.subject}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 truncate mt-1">
                      {email.preview}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-slate-500">
                        {email.timestamp}
                      </span>
                      <Badge
                        className={`text-xs ${getPriorityColor(email.priority)}`}
                      >
                        {email.priority}
                      </Badge>
                      {email.attachments.length > 0 && (
                        <Paperclip className="w-3 h-3 text-slate-400" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden p-8">
          <div className="w-full h-full flex flex-col">
            {selectedEmail ? (
              <div className="relative group h-full flex flex-col">
                {/* Glow effect */}
                <div className="absolute -inset-0.5 bg-rose-500 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-300"></div>

                <div className="relative bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-900 shadow-xl overflow-hidden h-full flex flex-col">
                  {/* Email Header */}
                  <div className="p-8 border-b border-rose-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <Avatar className="w-12 h-12">
                        <AvatarFallback className="bg-rose-600 text-white text-lg">
                          {selectedEmail.from
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                            {selectedEmail.from}
                          </h2>
                          {getPriorityIcon(selectedEmail.priority)}
                          {selectedEmail.isStarred && (
                            <Star className="w-5 h-5 text-yellow-500 fill-current" />
                          )}
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {selectedEmail.fromEmail}
                        </p>
                        <p className="text-lg font-semibold text-slate-800 dark:text-white mt-2">
                          {selectedEmail.subject}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-sm text-slate-500">
                            {selectedEmail.timestamp}
                          </span>
                          <Badge
                            className={`text-xs ${getPriorityColor(selectedEmail.priority)}`}
                          >
                            {selectedEmail.priority}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-rose-100 dark:hover:bg-slate-700 rounded-xl"
                      >
                        <Reply className="w-5 h-5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-rose-100 dark:hover:bg-slate-700 rounded-xl"
                      >
                        <Forward className="w-5 h-5" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="hover:bg-rose-100 dark:hover:bg-slate-700 rounded-xl"
                          >
                            <MoreVertical className="w-5 h-5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>
                            <Archive className="w-4 h-4 mr-2" />
                            Archive
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Star className="w-4 h-4 mr-2" />
                            Star
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  {/* Email Body */}
                  <div className="flex-1 p-8 overflow-y-auto bg-white dark:bg-slate-900 min-h-0">
                    <div>
                      {selectedEmail.attachments.length > 0 && (
                        <div className="mb-6 p-4 bg-rose-50 dark:bg-slate-800 rounded-xl border border-rose-200 dark:border-slate-700">
                          <h3 className="text-sm font-medium text-slate-800 dark:text-white mb-3">
                            Attachments
                          </h3>
                          <div className="space-y-2">
                            {selectedEmail.attachments.map(
                              (attachment, index) => (
                                <div
                                  key={index}
                                  className="flex items-center justify-between p-2 bg-white dark:bg-slate-700 rounded-lg"
                                >
                                  <span className="text-sm text-slate-700 dark:text-slate-300">
                                    {attachment}
                                  </span>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="hover:bg-rose-100 dark:hover:bg-slate-600"
                                  >
                                    <Download className="w-4 h-4" />
                                  </Button>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}
                      <div className="prose prose-slate dark:prose-invert max-w-none">
                        <div className="whitespace-pre-wrap text-slate-800 dark:text-slate-200 leading-relaxed">
                          {selectedEmail.content}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Reply Section */}
                  <div className="p-6 border-t border-rose-200 dark:border-slate-700 bg-rose-50 dark:bg-slate-800">
                    <div className="flex items-end gap-3">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-rose-100 dark:hover:bg-slate-700 rounded-xl"
                      >
                        <Paperclip className="w-5 h-5" />
                      </Button>
                      <div className="flex-1">
                        <Input
                          placeholder="Type your reply..."
                          className="rounded-xl py-3 bg-white dark:bg-slate-700 border-rose-200 dark:border-slate-600 focus:ring-2 focus:ring-rose-500"
                        />
                      </div>
                      <Button className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl px-6 py-3 shadow-lg hover:shadow-xl transition-all">
                        <Send className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <MailIcon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">
                    Select an Email
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400">
                    Choose an email from the list to view its content
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
