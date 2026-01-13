"use client";

import { useState, useEffect } from "react";
import {
  MessageSquare,
  Send,
  Search,
  Phone,
  Video,
  MoreVertical,
  Paperclip,
  Smile,
  Users,
  Star,
  Pin,
  Archive,
  Clock,
  CheckCheck,
  Circle,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

// Mock executive chat data
const executiveContacts = [
  {
    id: 1,
    name: "Sarah Chen",
    role: "Chief Financial Officer",
    avatar: "SC",
    status: "online",
    lastMessage: "The Q4 budget projections look promising. Let's discuss the expansion plans.",
    lastMessageTime: "2 min ago",
    unread: 3,
    isPinned: true,
    isStarred: true,
  },
  {
    id: 2,
    name: "Michael Roberts",
    role: "Chief Operations Officer",
    avatar: "MR",
    status: "online",
    lastMessage: "Supply chain optimization report is ready for your review.",
    lastMessageTime: "15 min ago",
    unread: 1,
    isPinned: true,
    isStarred: false,
  },
  {
    id: 3,
    name: "Emily Watson",
    role: "Chief Marketing Officer",
    avatar: "EW",
    status: "away",
    lastMessage: "The new brand campaign metrics exceeded expectations by 23%.",
    lastMessageTime: "1 hour ago",
    unread: 0,
    isPinned: false,
    isStarred: true,
  },
  {
    id: 4,
    name: "David Kim",
    role: "Chief Technology Officer",
    avatar: "DK",
    status: "online",
    lastMessage: "Infrastructure upgrade completed. All systems operational.",
    lastMessageTime: "2 hours ago",
    unread: 0,
    isPinned: false,
    isStarred: false,
  },
  {
    id: 5,
    name: "Board of Directors",
    role: "Executive Board",
    avatar: "BD",
    status: "online",
    lastMessage: "Next board meeting scheduled for December 15th.",
    lastMessageTime: "3 hours ago",
    unread: 2,
    isPinned: true,
    isStarred: true,
  },
  {
    id: 6,
    name: "Jennifer Lee",
    role: "Chief Human Resources Officer",
    avatar: "JL",
    status: "offline",
    lastMessage: "Executive compensation review document attached.",
    lastMessageTime: "Yesterday",
    unread: 0,
    isPinned: false,
    isStarred: false,
  },
  {
    id: 7,
    name: "Strategic Planning Team",
    role: "Strategy Department",
    avatar: "SP",
    status: "online",
    lastMessage: "European market analysis presentation is ready.",
    lastMessageTime: "Yesterday",
    unread: 0,
    isPinned: false,
    isStarred: false,
  },
];

const mockMessages: Array<{
  id: number;
  senderId: number | "me";
  content: string;
  timestamp: string;
  isRead: boolean;
  attachment?: string;
}> = [
  {
    id: 1,
    senderId: 1,
    content: "Good morning! I've reviewed the Q4 financial projections.",
    timestamp: "9:00 AM",
    isRead: true,
  },
  {
    id: 2,
    senderId: "me",
    content: "Great, what are your thoughts on the revenue targets?",
    timestamp: "9:05 AM",
    isRead: true,
  },
  {
    id: 3,
    senderId: 1,
    content: "The targets are ambitious but achievable. We're tracking 18% above last quarter.",
    timestamp: "9:08 AM",
    isRead: true,
  },
  {
    id: 4,
    senderId: 1,
    content: "I've attached the detailed breakdown for your review.",
    timestamp: "9:08 AM",
    isRead: true,
    attachment: "Q4_Financial_Projections.pdf",
  },
  {
    id: 5,
    senderId: "me",
    content: "Excellent work. Let's schedule a meeting to discuss the expansion budget allocation.",
    timestamp: "9:15 AM",
    isRead: true,
  },
  {
    id: 6,
    senderId: 1,
    content: "The Q4 budget projections look promising. Let's discuss the expansion plans.",
    timestamp: "9:20 AM",
    isRead: false,
  },
];

export default function ExecutiveChatPage() {
  const [selectedContact, setSelectedContact] = useState(executiveContacts[0]);
  const [searchTerm, setSearchTerm] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "starred">("all");
  const [isLoading, setIsLoading] = useState(true);

  // Simulate network request
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online": return "bg-emerald-500";
      case "away": return "bg-yellow-500";
      case "offline": return "bg-slate-400";
      default: return "bg-slate-400";
    }
  };

  const filteredContacts = executiveContacts.filter(contact => {
    const matchesSearch = contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === "all" || 
      (filter === "unread" && contact.unread > 0) ||
      (filter === "starred" && contact.isStarred);
    return matchesSearch && matchesFilter;
  });

  const pinnedContacts = filteredContacts.filter(c => c.isPinned);
  const otherContacts = filteredContacts.filter(c => !c.isPinned);

  if (isLoading) {
    return (
      <div className="h-[calc(100vh-120px)] bg-purple-50/50 dark:bg-slate-900/50 rounded-2xl overflow-hidden border border-purple-200/50 dark:border-purple-800/40">
        <div className="flex h-full">
          {/* Contacts Sidebar Skeleton */}
          <div className="w-80 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border-r border-purple-200/50 dark:border-purple-800/40 flex flex-col">
            <div className="p-4 border-b border-purple-200/50 dark:border-purple-800/40">
              <div className="flex items-center justify-between mb-4">
                <Skeleton className="h-7 w-40 bg-purple-200 dark:bg-purple-900/30" />
                <Skeleton className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20" />
              </div>
              <Skeleton className="h-10 w-full mb-3 bg-purple-100 dark:bg-purple-900/20" />
              <div className="flex gap-2">
                <Skeleton className="h-8 w-16 rounded-lg bg-purple-200 dark:bg-purple-900/30" />
                <Skeleton className="h-8 w-16 rounded-lg bg-purple-100 dark:bg-purple-900/20" />
                <Skeleton className="h-8 w-16 rounded-lg bg-purple-100 dark:bg-purple-900/20" />
              </div>
            </div>
            <div className="flex-1 p-2 space-y-1">
              <Skeleton className="h-5 w-20 mx-3 my-2 bg-purple-100 dark:bg-purple-900/20" />
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-3 rounded-xl">
                  <div className="flex items-start gap-3">
                    <Skeleton className="w-10 h-10 rounded-full bg-purple-200 dark:bg-purple-900/30" />
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <Skeleton className="h-4 w-28 bg-purple-200 dark:bg-purple-900/30" />
                        <Skeleton className="h-3 w-16 bg-purple-100 dark:bg-purple-900/20" />
                      </div>
                      <Skeleton className="h-3 w-32 bg-purple-100 dark:bg-purple-900/20" />
                      <Skeleton className="h-3 w-full bg-purple-100 dark:bg-purple-900/20" />
                    </div>
                  </div>
                </div>
              ))}
              <Skeleton className="h-5 w-20 mx-3 my-2 bg-purple-100 dark:bg-purple-900/20" />
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-3 rounded-xl">
                  <div className="flex items-start gap-3">
                    <Skeleton className="w-10 h-10 rounded-full bg-purple-200 dark:bg-purple-900/30" />
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <Skeleton className="h-4 w-28 bg-purple-200 dark:bg-purple-900/30" />
                        <Skeleton className="h-3 w-16 bg-purple-100 dark:bg-purple-900/20" />
                      </div>
                      <Skeleton className="h-3 w-32 bg-purple-100 dark:bg-purple-900/20" />
                      <Skeleton className="h-3 w-full bg-purple-100 dark:bg-purple-900/20" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chat Area Skeleton */}
          <div className="flex-1 flex flex-col bg-white/50 dark:bg-slate-900/50">
            {/* Chat Header Skeleton */}
            <div className="p-4 border-b border-purple-200/50 dark:border-purple-800/40 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-12 h-12 rounded-full bg-purple-200 dark:bg-purple-900/30" />
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-32 bg-purple-200 dark:bg-purple-900/30" />
                    <Skeleton className="h-4 w-40 bg-purple-100 dark:bg-purple-900/20" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Skeleton className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20" />
                  <Skeleton className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20" />
                  <Skeleton className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20" />
                </div>
              </div>
            </div>

            {/* Messages Skeleton */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}>
                  <div className={`max-w-[70%] ${i % 2 === 0 ? "" : "order-2"}`}>
                    {i % 2 === 0 && (
                      <div className="flex items-center gap-2 mb-1">
                        <Skeleton className="w-6 h-6 rounded-full bg-purple-200 dark:bg-purple-900/30" />
                        <Skeleton className="h-3 w-16 bg-purple-100 dark:bg-purple-900/20" />
                      </div>
                    )}
                    <Skeleton className={`h-16 ${i % 2 === 0 ? "w-72" : "w-64"} rounded-2xl ${i % 2 === 0 ? "bg-purple-100 dark:bg-purple-900/20" : "bg-purple-200 dark:bg-purple-900/30"}`} />
                    {i % 2 !== 0 && (
                      <div className="flex items-center justify-end gap-1 mt-1">
                        <Skeleton className="h-3 w-12 bg-purple-100 dark:bg-purple-900/20" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Message Input Skeleton */}
            <div className="p-4 border-t border-purple-200/50 dark:border-purple-800/40 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl">
              <div className="flex items-end gap-3">
                <Skeleton className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20" />
                <Skeleton className="flex-1 h-11 bg-purple-100 dark:bg-purple-900/20" />
                <Skeleton className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20" />
                <Skeleton className="w-20 h-10 bg-purple-200 dark:bg-purple-900/30" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-120px)] bg-purple-50/50 dark:bg-slate-900/50 rounded-2xl overflow-hidden border border-purple-200/50 dark:border-purple-800/40">
      <div className="flex h-full">
        {/* Contacts Sidebar */}
        <div className="w-80 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border-r border-purple-200/50 dark:border-purple-800/40 flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-purple-200/50 dark:border-purple-800/40">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-purple-600" />
                Executive Chat
              </h2>
              <Button variant="ghost" size="icon" className="hover:bg-purple-100 dark:hover:bg-purple-900/20">
                <MoreVertical className="w-5 h-5" />
              </Button>
            </div>
            
            {/* Search */}
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                type="text"
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-purple-50/50 dark:bg-slate-700/50 border-purple-200 dark:border-purple-800 rounded-xl"
              />
            </div>

            {/* Filters */}
            <div className="flex gap-2">
              {(["all", "unread", "starred"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    filter === f
                      ? "bg-gradient-to-r from-purple-600 to-violet-700 text-white"
                      : "bg-purple-50 dark:bg-slate-700 text-slate-600 dark:text-slate-400 hover:bg-purple-100 dark:hover:bg-slate-600"
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Contacts List */}
          <div className="flex-1 overflow-y-auto">
            {/* Pinned Contacts */}
            {pinnedContacts.length > 0 && (
              <div className="p-2">
                <div className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Pin className="w-3 h-3" />
                  PINNED
                </div>
                {pinnedContacts.map((contact) => (
                  <ContactItem
                    key={contact.id}
                    contact={contact}
                    isSelected={selectedContact.id === contact.id}
                    onClick={() => setSelectedContact(contact)}
                    getStatusColor={getStatusColor}
                  />
                ))}
              </div>
            )}

            {/* Other Contacts */}
            {otherContacts.length > 0 && (
              <div className="p-2">
                <div className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Clock className="w-3 h-3" />
                  RECENT
                </div>
                {otherContacts.map((contact) => (
                  <ContactItem
                    key={contact.id}
                    contact={contact}
                    isSelected={selectedContact.id === contact.id}
                    onClick={() => setSelectedContact(contact)}
                    getStatusColor={getStatusColor}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-white/50 dark:bg-slate-900/50">
          {/* Chat Header */}
          <div className="p-4 border-b border-purple-200/50 dark:border-purple-800/40 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar className="w-12 h-12">
                    <AvatarFallback className="bg-gradient-to-br from-purple-600 to-violet-700 text-white font-semibold">
                      {selectedContact.avatar}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-800 ${getStatusColor(selectedContact.status)}`} />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 dark:text-white">{selectedContact.name}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{selectedContact.role}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="hover:bg-purple-100 dark:hover:bg-purple-900/20">
                  <Phone className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                </Button>
                <Button variant="ghost" size="icon" className="hover:bg-purple-100 dark:hover:bg-purple-900/20">
                  <Video className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                </Button>
                <Button variant="ghost" size="icon" className="hover:bg-purple-100 dark:hover:bg-purple-900/20">
                  <Star className={`w-5 h-5 ${selectedContact.isStarred ? "text-yellow-500 fill-yellow-500" : "text-slate-600 dark:text-slate-400"}`} />
                </Button>
                <Button variant="ghost" size="icon" className="hover:bg-purple-100 dark:hover:bg-purple-900/20">
                  <MoreVertical className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                </Button>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {mockMessages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.senderId === "me" ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[70%] ${message.senderId === "me" ? "order-2" : ""}`}>
                  {message.senderId !== "me" && (
                    <div className="flex items-center gap-2 mb-1">
                      <Avatar className="w-6 h-6">
                        <AvatarFallback className="bg-gradient-to-br from-purple-600 to-violet-700 text-white text-xs">
                          {selectedContact.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-slate-500 dark:text-slate-400">{message.timestamp}</span>
                    </div>
                  )}
                  <div
                    className={`p-4 rounded-2xl ${
                      message.senderId === "me"
                        ? "bg-gradient-to-r from-purple-600 to-violet-700 text-white rounded-br-md"
                        : "bg-white dark:bg-slate-800 text-slate-800 dark:text-white border border-purple-200/50 dark:border-purple-800/40 rounded-bl-md"
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    {message.attachment && (
                      <div className={`mt-2 p-2 rounded-lg flex items-center gap-2 ${
                        message.senderId === "me" ? "bg-white/20" : "bg-purple-50 dark:bg-slate-700"
                      }`}>
                        <Paperclip className="w-4 h-4" />
                        <span className="text-xs">{message.attachment}</span>
                      </div>
                    )}
                  </div>
                  {message.senderId === "me" && (
                    <div className="flex items-center justify-end gap-1 mt-1">
                      <span className="text-xs text-slate-500 dark:text-slate-400">{message.timestamp}</span>
                      <CheckCheck className={`w-4 h-4 ${message.isRead ? "text-purple-600" : "text-slate-400"}`} />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Message Input */}
          <div className="p-4 border-t border-purple-200/50 dark:border-purple-800/40 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl">
            <div className="flex items-end gap-3">
              <Button variant="ghost" size="icon" className="hover:bg-purple-100 dark:hover:bg-purple-900/20">
                <Paperclip className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              </Button>
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Type your message..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  className="bg-purple-50/50 dark:bg-slate-700/50 border-purple-200 dark:border-purple-800 rounded-xl py-3"
                />
              </div>
              <Button variant="ghost" size="icon" className="hover:bg-purple-100 dark:hover:bg-purple-900/20">
                <Smile className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              </Button>
              <Button className="bg-gradient-to-r from-purple-600 to-violet-700 hover:from-purple-700 hover:to-violet-800 text-white rounded-xl px-6">
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Contact Item Component
function ContactItem({ 
  contact, 
  isSelected, 
  onClick, 
  getStatusColor 
}: { 
  contact: typeof executiveContacts[0];
  isSelected: boolean;
  onClick: () => void;
  getStatusColor: (status: string) => string;
}) {
  return (
    <div
      onClick={onClick}
      className={`p-3 rounded-xl cursor-pointer transition-all mb-1 ${
        isSelected
          ? "bg-gradient-to-r from-purple-100 to-violet-100 dark:from-purple-900/30 dark:to-violet-900/30 border border-purple-300 dark:border-purple-700"
          : "hover:bg-purple-50 dark:hover:bg-slate-700/50"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="relative flex-shrink-0">
          <Avatar className="w-10 h-10">
            <AvatarFallback className="bg-gradient-to-br from-purple-600 to-violet-700 text-white text-sm font-semibold">
              {contact.avatar}
            </AvatarFallback>
          </Avatar>
          <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-slate-800 ${getStatusColor(contact.status)}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-0.5">
            <div className="flex items-center gap-1.5">
              <h4 className="font-medium text-slate-800 dark:text-white text-sm truncate">{contact.name}</h4>
              {contact.isStarred && <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />}
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">{contact.lastMessageTime}</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{contact.role}</p>
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-600 dark:text-slate-400 truncate pr-2">{contact.lastMessage}</p>
            {contact.unread > 0 && (
              <Badge className="bg-gradient-to-r from-purple-600 to-violet-700 text-white text-xs px-1.5 py-0.5 min-w-[20px] flex items-center justify-center">
                {contact.unread}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
