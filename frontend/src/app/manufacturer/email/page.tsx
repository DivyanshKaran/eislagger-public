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

// Mock email data for manufacturers
const emails = [
  {
    id: 1,
    from: "Production Manager",
    fromEmail: "production@eislagger.com",
    subject: "Weekly Production Report - Week 45",
    preview:
      "Production efficiency increased by 12% this week with improved automation...",
    content:
      "Dear Manufacturing Team,\n\nHere's our weekly production report for Week 45:\n\nKey Metrics:\n• Total units produced: 15,847\n• Production efficiency: 94.2% (+12% from last week)\n• Quality assurance pass rate: 99.1%\n• Equipment uptime: 97.8%\n• Waste reduction: 8.3%\n\nNotable improvements:\n• New automation system reduced manual errors by 35%\n• Optimized cooling process saved 2 hours daily\n• Enhanced quality checks caught 12 defective units\n\nKeep up the excellent work!\n\nBest regards,\nProduction Manager\nEisLagger Manufacturing",
    timestamp: "2 hours ago",
    isRead: false,
    isStarred: true,
    priority: "high",
    category: "production",
    attachments: ["Production_Report_Week45.pdf", "Quality_Metrics.xlsx"],
  },
  {
    id: 2,
    from: "Supply Chain Team",
    fromEmail: "supply@eislagger.com",
    subject: "Raw Material Delivery Schedule Update",
    preview: "Updated delivery schedule for next week's raw materials...",
    content:
      "Hello Manufacturing Team,\n\nUpdated delivery schedule for next week's raw materials:\n\nMonday:\n• Fresh cream: 500 gallons (8 AM)\n• Sugar: 2,000 lbs (10 AM)\n• Vanilla extract: 50 gallons (2 PM)\n\nTuesday:\n• Chocolate chips: 1,500 lbs (9 AM)\n• Strawberry puree: 200 gallons (11 AM)\n• Packaging materials: 5,000 units (3 PM)\n\nWednesday:\n• Nuts and toppings: 800 lbs (8 AM)\n• Flavoring agents: 100 gallons (1 PM)\n\nPlease ensure adequate storage space is available.\n\nThanks,\nSupply Chain Team",
    timestamp: "4 hours ago",
    isRead: true,
    isStarred: false,
    priority: "medium",
    category: "supply",
    attachments: ["Delivery_Schedule.pdf"],
  },
  {
    id: 3,
    from: "Quality Assurance",
    fromEmail: "qa@eislagger.com",
    subject: "Quality Control Alert - Batch #QC-2024-045",
    preview:
      "Quality control detected minor inconsistencies in batch #QC-2024-045...",
    content:
      "Attention Manufacturing Team,\n\nQuality control detected minor inconsistencies in batch #QC-2024-045:\n\nIssues Found:\n• Texture variation in 3% of samples\n• Slight color deviation in strawberry flavor\n• Packaging alignment issues in 2% of units\n\nRecommended Actions:\n• Adjust mixing time by +30 seconds\n• Increase strawberry puree by 5%\n• Recalibrate packaging machine #3\n\nBatch has been held for rework. Estimated completion: 2 hours\n\nPlease review and implement corrections.\n\nQuality Assurance Team",
    timestamp: "6 hours ago",
    isRead: true,
    isStarred: true,
    priority: "high",
    category: "quality",
    attachments: ["QC_Report.pdf", "Corrective_Actions.xlsx"],
  },
  {
    id: 4,
    from: "Equipment Maintenance",
    fromEmail: "maintenance@eislagger.com",
    subject: "Scheduled Maintenance - Production Line 2",
    preview: "Routine maintenance scheduled for Production Line 2...",
    content:
      "Dear Team,\n\nRoutine maintenance scheduled for Production Line 2:\n\nDate: Saturday, November 18th\nTime: 6 AM - 2 PM\nDuration: 8 hours\n\nMaintenance Tasks:\n• Deep cleaning of mixing equipment\n• Calibration of temperature sensors\n• Replacement of worn conveyor belts\n• Lubrication of all moving parts\n• Safety system inspection\n\nProduction Line 1 will remain operational during this time.\n\nMaintenance Team",
    timestamp: "1 day ago",
    isRead: false,
    isStarred: false,
    priority: "medium",
    category: "maintenance",
    attachments: ["Maintenance_Schedule.pdf"],
  },
  {
    id: 5,
    from: "Safety Officer",
    fromEmail: "safety@eislagger.com",
    subject: "Monthly Safety Training - December",
    preview: "Mandatory safety training session scheduled for December...",
    content:
      "Hello Everyone,\n\nMandatory safety training session scheduled for December:\n\nTopics:\n• Workplace hazard identification\n• Emergency response procedures\n• Personal protective equipment\n• Chemical handling protocols\n• First aid basics\n\nSessions:\n• December 5th: 9 AM - 11 AM\n• December 12th: 2 PM - 4 PM\n\nPlease register for one session by November 30th.\n\nSafety Officer\nEisLagger Manufacturing",
    timestamp: "2 days ago",
    isRead: true,
    isStarred: false,
    priority: "low",
    category: "safety",
    attachments: ["Safety_Training.pdf"],
  },
];

const categories = [
  { label: "All", value: "all", icon: "📧" },
  { label: "Production", value: "production", icon: "🏭" },
  { label: "Supply", value: "supply", icon: "📦" },
  { label: "Quality", value: "quality", icon: "✅" },
  { label: "Maintenance", value: "maintenance", icon: "🔧" },
  { label: "Safety", value: "safety", icon: "🦺" },
];

export default function ManufacturerEmailPage() {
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
    <div className="h-screen bg-blue-50 dark:bg-slate-900 overflow-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-12 w-96 h-96 bg-blue-300/30 dark:bg-blue-600/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 -right-12 w-96 h-96 bg-cyan-300/30 dark:bg-cyan-600/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative flex h-full gap-0">
        {/* Sidebar */}
        <div className="w-80 bg-blue-50 dark:bg-slate-800 border-r border-blue-200 dark:border-blue-800 shadow-xl flex flex-col">
          {/* Category Filters */}
          <div className="p-6 border-b border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-800 dark:text-blue-100">
                Categories
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowUnreadOnly(!showUnreadOnly)}
                className="text-xs hover:bg-blue-100 dark:hover:bg-blue-800 rounded-xl text-gray-700 dark:text-blue-100"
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
                      ? "bg-gradient-to-r from-blue-600 to-cyan-700 text-white shadow-lg shadow-blue-500/30"
                      : "text-gray-700 dark:text-blue-100 hover:bg-blue-100 dark:hover:bg-blue-800"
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
                className={`p-4 rounded-xl cursor-pointer transition-all hover:bg-blue-100 dark:hover:bg-blue-800 hover:shadow-md ${
                  selectedEmail.id === email.id
                    ? "bg-gradient-to-br from-blue-100 to-cyan-100 dark:bg-gradient-to-br dark:from-blue-800 dark:to-cyan-800 border border-blue-300 dark:border-blue-700 shadow-lg"
                    : "bg-white dark:bg-slate-700"
                } ${!email.isRead ? "border-l-4 border-l-blue-500" : ""}`}
              >
                <div className="flex items-start gap-3">
                  <Avatar className="w-10 h-10 flex-shrink-0">
                    <AvatarFallback className="bg-gradient-to-br from-blue-600 to-cyan-700 text-white text-sm shadow-md">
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
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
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
                <div className="absolute -inset-0.5 bg-blue-500 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-300"></div>

                <div className="relative bg-white dark:bg-slate-900 rounded-2xl border border-blue-200 dark:border-blue-900 shadow-xl overflow-hidden h-full flex flex-col">
                  {/* Email Header */}
                  <div className="p-8 border-b border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <Avatar className="w-12 h-12">
                        <AvatarFallback className="bg-blue-600 text-white text-lg">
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
                        className="hover:bg-blue-100 dark:hover:bg-slate-700 rounded-xl"
                      >
                        <Reply className="w-5 h-5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-blue-100 dark:hover:bg-slate-700 rounded-xl"
                      >
                        <Forward className="w-5 h-5" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="hover:bg-blue-100 dark:hover:bg-slate-700 rounded-xl"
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
                        <div className="mb-6 p-4 bg-blue-50 dark:bg-slate-800 rounded-xl border border-blue-200 dark:border-slate-700">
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
                                    className="hover:bg-blue-100 dark:hover:bg-slate-600"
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
                  <div className="p-6 border-t border-blue-200 dark:border-slate-700 bg-blue-50 dark:bg-slate-800">
                    <div className="flex items-end gap-3">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-blue-100 dark:hover:bg-slate-700 rounded-xl"
                      >
                        <Paperclip className="w-5 h-5" />
                      </Button>
                      <div className="flex-1">
                        <Input
                          placeholder="Type your reply..."
                          className="rounded-xl py-3 bg-white dark:bg-slate-700 border-blue-200 dark:border-slate-600 focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-6 py-3 shadow-lg hover:shadow-xl transition-all">
                        <Send className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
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
