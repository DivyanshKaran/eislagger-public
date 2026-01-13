// src/index.ts
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import path2 from "path";
import fs from "fs";
import helmet from "helmet";
import hpp from "hpp";

// src/routes/communications.routes.ts
import { Router } from "express";

// src/controllers/communications.controller.ts
import { PrismaClient } from "@prisma/client";
import nodemailer from "nodemailer";

// src/kafka/kafka.ts
var isProducerConnected = false;
var isConsumerConnected = false;
var eventBuffer = [];
var connectProducer = async () => {
  isProducerConnected = true;
  console.log("[Kafka] Producer connected (stub)");
  if (eventBuffer.length > 0) {
    console.log(`[Kafka] Flushing ${eventBuffer.length} buffered event(s)`);
    for (const evt of eventBuffer.splice(0)) {
      console.log("[Kafka] Event (flushed)", { topic: evt.topic, message: evt.message });
    }
  }
};
var disconnectProducer = async () => {
  isProducerConnected = false;
  console.log("[Kafka] Producer disconnected (stub)");
};
var connectConsumer = async () => {
  isConsumerConnected = true;
  console.log("[Kafka] Consumer connected (stub)");
};
var disconnectConsumer = async () => {
  isConsumerConnected = false;
  console.log("[Kafka] Consumer disconnected (stub)");
};
var sendEvent = async ({ topic, message }) => {
  if (!isProducerConnected) {
    console.warn("[Kafka] sendEvent called before producer connected; buffering event.");
    eventBuffer.push({ topic, message });
    return;
  }
  console.log("[Kafka] Event", { topic, message });
};

// src/controllers/communications.controller.ts
var prisma = new PrismaClient();
var getAuthenticatedUser = (req) => req.user;
var emailTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});
var getErrorMessage = (error) => {
  if (error instanceof Error) return error.message;
  return String(error);
};
var getConversations = async (req, res) => {
  try {
    const userId = getAuthenticatedUser(req)?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required" }
      });
    }
    const { limit = 20, offset = 0, type } = req.query;
    const conversations = await prisma.conversation.findMany({
      where: {
        participants: {
          some: { userId }
        },
        ...type && { conversationType: type },
        isActive: true
      },
      include: {
        participants: {
          where: { isActive: true },
          select: {
            userId: true,
            userName: true,
            userRole: true,
            lastReadAt: true
          }
        },
        messages: {
          take: 1,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            content: true,
            messageType: true,
            senderName: true,
            createdAt: true
          }
        },
        _count: {
          select: { messages: true }
        }
      },
      orderBy: { lastActivityAt: "desc" },
      skip: Number(offset),
      take: Number(limit)
    });
    res.json({
      success: true,
      conversations,
      pagination: {
        limit: Number(limit),
        offset: Number(offset),
        hasMore: conversations.length === Number(limit)
      }
    });
  } catch (error) {
    console.error("GetConversations error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting conversations",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var createConversation = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { participants, title, description, conversationType = "DIRECT" } = req.body;
    if (!userId || !participants || !Array.isArray(participants)) {
      return res.status(400).json({
        success: false,
        error: { code: "INVALID_REQUEST", message: "Invalid request parameters" }
      });
    }
    const allParticipants = [userId, ...participants];
    const uniqueParticipants = [...new Set(allParticipants)];
    if (conversationType === "DIRECT" && uniqueParticipants.length !== 2) {
      return res.status(400).json({
        success: false,
        error: { code: "INVALID_PARTICIPANTS", message: "Direct conversation must have exactly 2 participants" }
      });
    }
    const conversation = await prisma.conversation.create({
      data: {
        title,
        description,
        conversationType,
        participants: {
          create: uniqueParticipants.map((participantId) => ({
            userId: participantId,
            userName: getAuthenticatedUser(req)?.name || "Unknown User",
            userRole: getAuthenticatedUser(req)?.role
          }))
        }
      },
      include: {
        participants: true
      }
    });
    res.status(201).json({
      success: true,
      conversation,
      message: "Conversation created successfully"
    });
    await sendEvent({
      topic: "CONVERSATION_CREATED",
      message: {
        conversationId: conversation.id,
        creatorId: userId,
        participants: uniqueParticipants,
        type: conversationType,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  } catch (error) {
    console.error("CreateConversation error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error creating conversation",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getConversationMessages = async (req, res) => {
  try {
    const userId = getAuthenticatedUser(req)?.id;
    const { id } = req.params;
    const { limit = 50, offset = 0, messageId } = req.query;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required" }
      });
    }
    const conversation = await prisma.conversation.findFirst({
      where: {
        id,
        participants: { some: { userId } }
      }
    });
    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: { code: "CONVERSATION_NOT_FOUND", message: "Conversation not found" }
      });
    }
    const messages = await prisma.message.findMany({
      where: {
        conversationId: id,
        ...messageId && { id: { gt: messageId } }
      },
      include: {
        attachments: true,
        replyToMessage: {
          select: {
            id: true,
            content: true,
            senderName: true
          }
        }
      },
      orderBy: { createdAt: "desc" },
      skip: Number(offset),
      take: Number(limit)
    });
    res.json({
      success: true,
      messages,
      conversationId: id,
      pagination: {
        limit: Number(limit),
        offset: Number(offset),
        hasMore: messages.length === Number(limit)
      }
    });
  } catch (error) {
    console.error("GetConversationMessages error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting messages",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var sendMessage = async (req, res) => {
  try {
    const userId = getAuthenticatedUser(req)?.id;
    const { id } = req.params;
    const { content, messageType = "TEXT", replyToMessageId } = req.body;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required" }
      });
    }
    const conversation = await prisma.conversation.findFirst({
      where: {
        id,
        participants: {
          some: {
            userId,
            canSendMessages: true
          }
        }
      },
      include: { participants: true }
    });
    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: { code: "CONVERSATION_NOT_FOUND", message: "Conversation not found or access denied" }
      });
    }
    const message = await prisma.message.create({
      data: {
        conversationId: id,
        senderId: userId,
        senderName: getAuthenticatedUser(req)?.name || "Unknown User",
        senderRole: getAuthenticatedUser(req)?.role,
        content,
        messageType,
        replyToMessageId,
        status: "SENT"
      },
      include: {
        attachments: true,
        replyToMessage: {
          select: {
            id: true,
            content: true,
            senderName: true
          }
        }
      }
    });
    await prisma.conversation.update({
      where: { id },
      data: {
        lastMessageId: message.id,
        lastActivityAt: /* @__PURE__ */ new Date()
      }
    });
    res.status(201).json({
      success: true,
      data: message,
      message: "Message sent successfully"
    });
    await sendEvent({
      topic: "MESSAGE_SENT",
      message: {
        messageId: message.id,
        conversationId: id,
        senderId: userId,
        content,
        messageType,
        recipientIds: conversation.participants.filter((p) => p.userId !== userId).map((p) => p.userId),
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  } catch (error) {
    console.error("SendMessage error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error sending message",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var markMessageAsRead = async (req, res) => {
  try {
    const userId = getAuthenticatedUser(req)?.id;
    const { id } = req.params;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required" }
      });
    }
    const message = await prisma.message.findFirst({
      where: {
        id,
        conversation: {
          participants: {
            some: { userId }
          }
        }
      },
      include: { conversation: true }
    });
    if (!message) {
      return res.status(404).json({
        success: false,
        error: { code: "MESSAGE_NOT_FOUND", message: "Message not found" }
      });
    }
    await prisma.message.update({
      where: { id },
      data: {
        status: "READ"
      }
    });
    await prisma.conversationParticipant.updateMany({
      where: {
        conversationId: message.conversationId,
        userId
      },
      data: {
        lastReadAt: /* @__PURE__ */ new Date()
      }
    });
    res.json({
      success: true,
      message: "Message marked as read"
    });
  } catch (error) {
    console.error("MarkMessageAsRead error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error marking message as read",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getOnlineUsers = async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    const onlineUsers = await prisma.userPresence.findMany({
      where: {
        status: { in: ["ONLINE", "AWAY", "BUSY"] }
      },
      orderBy: { lastSeenAt: "desc" },
      take: Number(limit)
    });
    res.json({
      success: true,
      onlineUsers,
      totalOnline: onlineUsers.length
    });
  } catch (error) {
    console.error("GetOnlineUsers error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting online users",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getAllEmails = async (req, res) => {
  try {
    const userId = getAuthenticatedUser(req)?.id;
    const { limit = 20, offset = 0, folder = "inbox", search } = req.query;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required" }
      });
    }
    const where = { recipientId: userId };
    switch (folder) {
      case "inbox":
        break;
      // Default: recipientId filter
      case "sent":
        where.recipientId = null;
        where.senderId = userId;
        break;
      case "starred":
        where.isStarred = true;
        break;
      case "important":
        where.isImportant = true;
        break;
    }
    if (search) {
      where.OR = [
        { subject: { contains: search, mode: "insensitive" } },
        { content: { contains: search, mode: "insensitive" } }
      ];
    }
    const [emails, totalCount] = await Promise.all([
      prisma.email.findMany({
        where,
        include: { attachments: true },
        orderBy: { createdAt: "desc" },
        skip: Number(offset),
        take: Number(limit)
      }),
      prisma.email.count({ where })
    ]);
    res.json({
      success: true,
      emails,
      pagination: {
        total: totalCount,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < totalCount
      }
    });
  } catch (error) {
    console.error("GetAllEmails error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting emails",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var sendEmail = async (req, res) => {
  try {
    const senderId = getAuthenticatedUser(req)?.id;
    const { recipientId, recipientEmail, subject, content, priority = "NORMAL" } = req.body;
    if (!senderId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required" }
      });
    }
    const email = await prisma.email.create({
      data: {
        senderId,
        senderName: getAuthenticatedUser(req)?.name || "Unknown User",
        senderEmail: getAuthenticatedUser(req)?.email || "no-email@example.com",
        recipientId,
        recipientName: "Unknown User",
        // Would be fetched from Auth service
        recipientEmail,
        subject,
        content,
        plainText: content.replace(/<[^>]*>/g, ""),
        // Strip HTML tags
        status: "QUEUED",
        priority
      }
    });
    try {
      await emailTransporter.sendMail({
        from: getAuthenticatedUser(req)?.email || process.env.SMTP_FROM,
        to: recipientEmail,
        subject,
        html: content
      });
      await prisma.email.update({
        where: { id: email.id },
        data: {
          status: "SENT",
          sentAt: /* @__PURE__ */ new Date()
        }
      });
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
      await prisma.email.update({
        where: { id: email.id },
        data: { status: "FAILED" }
      });
    }
    res.status(201).json({
      success: true,
      email,
      message: "Email sent successfully"
    });
  } catch (error) {
    console.error("SendEmail error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error sending email",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getEmail = async (req, res) => {
  try {
    const userId = getAuthenticatedUser(req)?.id;
    const { id } = req.params;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required" }
      });
    }
    const email = await prisma.email.findFirst({
      where: {
        id,
        OR: [
          { recipientId: userId },
          { senderId: userId }
        ]
      },
      include: { attachments: true }
    });
    if (!email) {
      return res.status(404).json({
        success: false,
        error: { code: "EMAIL_NOT_FOUND", message: "Email not found" }
      });
    }
    if (email.recipientId === userId && !email.isRead) {
      await prisma.email.update({
        where: { id },
        data: { isRead: true, readAt: /* @__PURE__ */ new Date() }
      });
    }
    res.json({ success: true, email });
  } catch (error) {
    console.error("GetEmail error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting email",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var markEmailAsRead = async (req, res) => {
  try {
    const userId = getAuthenticatedUser(req)?.id;
    const { id } = req.params;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required" }
      });
    }
    const email = await prisma.email.updateMany({
      where: {
        id,
        recipientId: userId
      },
      data: {
        isRead: true,
        readAt: /* @__PURE__ */ new Date()
      }
    });
    res.json({
      success: true,
      message: "Email marked as read",
      updated: email.count > 0
    });
  } catch (error) {
    console.error("MarkEmailAsRead error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error marking email as read",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var starEmail = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const { starred } = req.body;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required" }
      });
    }
    const email = await prisma.email.updateMany({
      where: {
        id,
        OR: [
          { recipientId: userId },
          { senderId: userId }
        ]
      },
      data: {
        isStarred: starred === true
      }
    });
    res.json({
      success: true,
      message: `Email ${starred ? "starred" : "unstarred"}`,
      updated: email.count > 0
    });
  } catch (error) {
    console.error("StarEmail error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error updating email star status",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var replyToEmail = async (req, res) => {
  try {
    const senderId = getAuthenticatedUser(req)?.id;
    const { id } = req.params;
    const { content } = req.body;
    if (!senderId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required" }
      });
    }
    const originalEmail = await prisma.email.findFirst({
      where: {
        id,
        OR: [
          { recipientId: senderId },
          { senderId }
        ]
      }
    });
    if (!originalEmail) {
      return res.status(404).json({
        success: false,
        error: { code: "EMAIL_NOT_FOUND", message: "Email not found" }
      });
    }
    const isOriginalSender = originalEmail.senderId === senderId;
    const replyRecipientId = isOriginalSender ? originalEmail.recipientId : originalEmail.senderId;
    const replyRecipientEmail = isOriginalSender ? originalEmail.recipientEmail : originalEmail.senderEmail;
    const replySubject = originalEmail.subject.startsWith("Re: ") ? originalEmail.subject : `Re: ${originalEmail.subject}`;
    const replyEmail = await prisma.email.create({
      data: {
        senderId,
        senderName: getAuthenticatedUser(req)?.name || "Unknown User",
        senderEmail: getAuthenticatedUser(req)?.email || "no-email@example.com",
        recipientId: replyRecipientId,
        recipientName: "Unknown User",
        recipientEmail: replyRecipientEmail,
        subject: replySubject,
        content,
        plainText: content.replace(/<[^>]*>/g, ""),
        threadId: originalEmail.threadId || originalEmail.id,
        replyToEmailId: id,
        status: "QUEUED"
      }
    });
    try {
      await emailTransporter.sendMail({
        from: getAuthenticatedUser(req)?.email || process.env.SMTP_FROM,
        to: replyRecipientEmail,
        subject: replySubject,
        html: content
      });
      await prisma.email.update({
        where: { id: replyEmail.id },
        data: {
          status: "SENT",
          sentAt: /* @__PURE__ */ new Date()
        }
      });
      await prisma.email.update({
        where: { id },
        data: { repliedAt: /* @__PURE__ */ new Date() }
      });
    } catch (emailError) {
      console.error("Reply sending failed:", emailError);
      await prisma.email.update({
        where: { id: replyEmail.id },
        data: { status: "FAILED" }
      });
    }
    res.status(201).json({
      success: true,
      replyEmail,
      message: "Reply sent successfully"
    });
  } catch (error) {
    console.error("ReplyToEmail error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error sending reply",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getNotifications = async (req, res) => {
  try {
    const userId = getAuthenticatedUser(req)?.id;
    const { limit = 20, offset = 0, unreadOnly = false } = req.query;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required" }
      });
    }
    const where = { userId };
    if (unreadOnly === "true") {
      where.readAt = null;
    }
    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: Number(offset),
      take: Number(limit)
    });
    res.json({
      success: true,
      notifications,
      pagination: {
        limit: Number(limit),
        offset: Number(offset),
        hasMore: notifications.length === Number(limit)
      }
    });
  } catch (error) {
    console.error("GetNotifications error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting notifications",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var createNotification = async (req, res) => {
  try {
    const { userId, title, message, type = "INFO", channels = ["IN_APP"], priority = "MEDIUM", data, expiresAt } = req.body;
    const notification = await prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type,
        priority,
        data,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        channels: {
          create: channels.map((channel) => ({
            channel,
            status: "PENDING"
          }))
        }
      },
      include: { channels: true }
    });
    res.status(201).json({
      success: true,
      notification,
      message: "Notification created successfully"
    });
    await sendEvent({
      topic: "NOTIFICATION_CREATED",
      message: {
        notificationId: notification.id,
        userId,
        title,
        message,
        type,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  } catch (error) {
    console.error("CreateNotification error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error creating notification",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var markNotificationAsRead = async (req, res) => {
  try {
    const userId = getAuthenticatedUser(req)?.id;
    const { id } = req.params;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required" }
      });
    }
    const notification = await prisma.notification.updateMany({
      where: {
        id,
        userId
      },
      data: {
        readAt: /* @__PURE__ */ new Date()
      }
    });
    res.json({
      success: true,
      message: "Notification marked as read",
      updated: notification.count > 0
    });
  } catch (error) {
    console.error("MarkNotificationAsRead error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error marking notification as read",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var deleteNotification = async (req, res) => {
  try {
    const userId = getAuthenticatedUser(req)?.id;
    const { id } = req.params;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required" }
      });
    }
    const deletedCount = await prisma.notification.deleteMany({
      where: {
        id,
        userId
      }
    });
    res.json({
      success: true,
      message: "Notification deleted successfully",
      deleted: deletedCount.count > 0
    });
  } catch (error) {
    console.error("DeleteNotification error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error deleting notification",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var markAllNotificationsAsRead = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required" }
      });
    }
    const updatedCount = await prisma.notification.updateMany({
      where: {
        userId,
        readAt: null
      },
      data: {
        readAt: /* @__PURE__ */ new Date()
      }
    });
    res.json({
      success: true,
      message: "All notifications marked as read",
      updated: updatedCount.count
    });
  } catch (error) {
    console.error("MarkAllNotificationsAsRead error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error marking all notifications as read",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var handleChatAttachmentUpload = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: { code: "NO_FILE", message: "No file uploaded" }
      });
    }
    const { messageId } = req.body;
    const attachment = await prisma.messageAttachment.create({
      data: {
        messageId,
        fileName: req.file.originalname,
        filePath: req.file.path,
        fileSize: req.file.size,
        mimeType: req.file.mimetype
      }
    });
    res.status(201).json({
      success: true,
      attachment,
      message: "File uploaded successfully"
    });
  } catch (error) {
    console.error("HandleChatAttachmentUpload error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error uploading file",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};

// src/middleware/auth.ts
import jwt from "jsonwebtoken";
var JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-key-that-is-long";
var isAuthenticated = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication required: No token provided"
      }
    });
  }
  const token = authHeader.split(" ")[1];
  try {
    const user = jwt.verify(token, JWT_SECRET);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          code: "FORBIDDEN",
          message: "Authentication failed: Invalid or expired token"
        },
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication failed: Invalid or expired token"
      }
    });
  }
};
var optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    try {
      const user = jwt.verify(token, JWT_SECRET);
      req.user = user;
    } catch (error) {
    }
  }
  next();
};

// src/middleware/fileUpload.ts
import multer from "multer";
import path from "path";
var storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath;
    if (req.path.includes("chat-attachments")) {
      uploadPath = "uploads/chat-attachments";
    } else if (req.path.includes("profile-images")) {
      uploadPath = "uploads/profile-images";
    } else {
      uploadPath = "uploads/misc";
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const fileExtension = path.extname(file.originalname);
    const fileName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${fileExtension}`;
    cb(null, fileName);
  }
});
var fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    // Images
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "image/svg+xml",
    // Documents
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    // Text
    "text/plain",
    "text/csv",
    // Archives
    "application/zip",
    "application/x-rar-compressed",
    "application/x-7z-compressed",
    // Audio
    "audio/mpeg",
    "audio/wav",
    "audio/ogg",
    // Video
    "video/mp4",
    "video/webm",
    "video/quicktime"
  ];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${file.mimetype} is not allowed`));
  }
};
var upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024,
    // 50MB limit
    files: 10,
    // Max 10 files per request
    fieldSize: 1024 * 1024 * 10,
    // 10MB field size limit
    fieldNameSize: 100
  }
});
var errorHandler = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    switch (error.code) {
      case "LIMIT_FILE_SIZE":
        return res.status(400).json({
          success: false,
          error: {
            code: "FILE_TOO_LARGE",
            message: "File size exceeds 50MB limit"
          }
        });
      case "LIMIT_FILE_COUNT":
        return res.status(400).json({
          success: false,
          error: {
            code: "TOO_MANY_FILES",
            message: "Too many files uploaded. Maximum 10 files allowed"
          }
        });
      case "LIMIT_UNEXPECTED_FILE":
        return res.status(400).json({
          success: false,
          error: {
            code: "UNEXPECTED_FILE",
            message: "Unexpected file field"
          }
        });
      default:
        return res.status(400).json({
          success: false,
          error: {
            code: "UPLOAD_ERROR",
            message: error.message
          }
        });
    }
  }
  if (error.message.includes("File type") && error.message.includes("not allowed")) {
    return res.status(400).json({
      success: false,
      error: {
        code: "INVALID_FILE_TYPE",
        message: error.message
      }
    });
  }
  next(error);
};
var setupFileUploadMiddleware = () => {
  return [
    // Handle single file uploads
    upload.single("file"),
    // Handle multiple file uploads
    upload.array("files", 10),
    // Handle specific fields
    upload.fields([
      { name: "attachment", maxCount: 1 },
      { name: "image", maxCount: 1 },
      { name: "document", maxCount: 5 }
    ]),
    // Error handler
    errorHandler
  ];
};
var singleFileUpload = upload.single("file");
var multipleFileUpload = upload.array("files", 10);
var chatAttachmentUpload = upload.single("attachment");

// src/routes/communications.routes.ts
var router = Router();
router.get("/chat/conversations", isAuthenticated, getConversations);
router.post("/chat/conversations", isAuthenticated, createConversation);
router.get("/chat/conversations/:id/messages", isAuthenticated, getConversationMessages);
router.post("/chat/conversations/:id/messages", isAuthenticated, sendMessage);
router.post("/chat/messages/:id/read", isAuthenticated, markMessageAsRead);
router.get("/chat/online-users", optionalAuth, getOnlineUsers);
router.get("/emails", isAuthenticated, getAllEmails);
router.post("/emails", isAuthenticated, sendEmail);
router.get("/emails/:id", isAuthenticated, getEmail);
router.put("/emails/:id/read", isAuthenticated, markEmailAsRead);
router.put("/emails/:id/star", isAuthenticated, starEmail);
router.post("/emails/:id/reply", isAuthenticated, replyToEmail);
router.get("/notifications", isAuthenticated, getNotifications);
router.post("/notifications", isAuthenticated, createNotification);
router.put("/notifications/:id/read", isAuthenticated, markNotificationAsRead);
router.delete("/notifications/:id", isAuthenticated, deleteNotification);
router.post("/notifications/mark-all", isAuthenticated, markAllNotificationsAsRead);
router.post(
  "/upload/chat-attachments",
  isAuthenticated,
  chatAttachmentUpload,
  handleChatAttachmentUpload
);
var communications_routes_default = router;

// src/socketio/socketHandlers.ts
import { PrismaClient as PrismaClient2 } from "@prisma/client";
import jwt2 from "jsonwebtoken";
var prisma2 = new PrismaClient2();
var JWT_SECRET2 = process.env.JWT_SECRET || "your-super-secret-key-that-is-long";
var authenticateSocket = async (socket) => {
  try {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(" ")[1];
    if (!token) {
      console.log("Socket authentication failed: No token");
      return null;
    }
    const decoded = jwt2.verify(token, JWT_SECRET2);
    if (!decoded.id) {
      console.log("Socket authentication failed: Invalid token payload");
      return null;
    }
    const authenticatedSocket = socket;
    authenticatedSocket.userId = decoded.id;
    authenticatedSocket.userName = decoded.name;
    authenticatedSocket.userRole = decoded.role;
    return authenticatedSocket;
  } catch (error) {
    console.log("Socket authentication failed:", error);
    return null;
  }
};
var updateUserPresence = async (userId, userName, status, clientId) => {
  try {
    const existingPresence = await prisma2.userPresence.findUnique({
      where: { userId }
    });
    if (existingPresence) {
      if (status === "ONLINE") {
        const connectedClients = [...existingPresence.connectedClientIds];
        if (clientId && !connectedClients.includes(clientId)) {
          connectedClients.push(clientId);
        }
        await prisma2.userPresence.update({
          where: { userId },
          data: {
            status: "ONLINE",
            lastSeenAt: /* @__PURE__ */ new Date(),
            connectedClientIds: connectedClients
          }
        });
      } else {
        const connectedClients = existingPresence.connectedClientIds.filter((id) => id !== clientId);
        await prisma2.userPresence.upsert({
          where: { userId },
          update: {
            status: connectedClients.length === 0 ? "OFFLINE" : existingPresence.status,
            lastSeenAt: /* @__PURE__ */ new Date(),
            connectedClientIds: connectedClients
          },
          create: {
            userId,
            userName,
            status: "OFFLINE",
            lastSeenAt: /* @__PURE__ */ new Date(),
            connectedClientIds: []
          }
        });
      }
    } else if (status === "ONLINE") {
      await prisma2.userPresence.create({
        data: {
          userId,
          userName,
          status: "ONLINE",
          lastSeenAt: /* @__PURE__ */ new Date(),
          connectedClientIds: clientId ? [clientId] : []
        }
      });
    }
  } catch (error) {
    console.error("Error updating user presence:", error);
  }
};
var setupSocketHandlers = (io2) => {
  io2.use(async (socket, next) => {
    const authenticatedSocket = await authenticateSocket(socket);
    if (!authenticatedSocket) {
      next(new Error("Authentication failed"));
    } else {
      next();
    }
  });
  io2.on("connection", async (socket) => {
    const { userId, userName, userRole } = socket;
    console.log(`\u{1F464} User ${userName} (${userId}) connected on socket ${socket.id}`);
    socket.join(`user:${userId}`);
    await updateUserPresence(userId, userName, "ONLINE", socket.id);
    socket.broadcast.emit("USER_STATUS_CHANGE", {
      userId,
      userName,
      userRole,
      status: "ONLINE",
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
    socket.on("USER_OFFLINE", async () => {
      await updateUserPresence(userId, userName, "OFFLINE", socket.id);
      socket.broadcast.emit("USER_STATUS_CHANGE", {
        userId,
        userName,
        userRole,
        status: "OFFLINE",
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
    });
    socket.on("JOIN_CONVERSATION", async (data) => {
      const { conversationId } = data;
      try {
        const conversation = await prisma2.conversation.findFirst({
          where: {
            id: conversationId,
            participants: {
              some: { userId }
            }
          }
        });
        if (conversation) {
          socket.join(`conversation:${conversationId}`);
          socket.to(`conversation:${conversationId}`).emit("USER_JOINED_CONVERSATION", {
            userId,
            userName,
            conversationId,
            timestamp: (/* @__PURE__ */ new Date()).toISOString()
          });
        }
      } catch (error) {
        console.error("Error joining conversation:", error);
      }
    });
    socket.on("LEAVE_CONVERSATION", (data) => {
      const { conversationId } = data;
      socket.leave(`conversation:${conversationId}`);
      socket.to(`conversation:${conversationId}`).emit("USER_LEFT_CONVERSATION", {
        userId,
        userName,
        conversationId,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
    });
    socket.on("TYPING_START", async (data) => {
      const { conversationId } = data;
      try {
        const conversation = await prisma2.conversation.findFirst({
          where: {
            id: conversationId,
            participants: { some: { userId } }
          }
        });
        if (conversation) {
          await prisma2.typingIndicator.upsert({
            where: {
              conversationId_userId: {
                conversationId,
                userId
              }
            },
            update: {
              isTyping: true,
              expiresAt: new Date(Date.now() + 1e4)
              // 10 seconds
            },
            create: {
              conversationId,
              userId,
              userName,
              isTyping: true,
              expiresAt: new Date(Date.now() + 1e4)
            }
          });
          socket.to(`conversation:${conversationId}`).emit("TYPING_START", {
            userId,
            userName,
            conversationId,
            timestamp: (/* @__PURE__ */ new Date()).toISOString()
          });
        }
      } catch (error) {
        console.error("Error handling typing start:", error);
      }
    });
    socket.on("TYPING_STOP", async (data) => {
      const { conversationId } = data;
      try {
        await prisma2.typingIndicator.updateMany({
          where: {
            conversationId,
            userId
          },
          data: {
            isTyping: false
          }
        });
        socket.to(`conversation:${conversationId}`).emit("TYPING_STOP", {
          userId,
          userName,
          conversationId,
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        });
      } catch (error) {
        console.error("Error handling typing stop:", error);
      }
    });
    socket.on("NEW_MESSAGE", async (data) => {
      const { conversationId, content, messageType, replyToMessageId } = data;
      try {
        const conversation = await prisma2.conversation.findFirst({
          where: {
            id: conversationId,
            participants: { some: { userId } }
          },
          include: { participants: true }
        });
        if (!conversation) {
          socket.emit("MESSAGE_ERROR", {
            conversationId,
            error: "Conversation not found or access denied"
          });
          return;
        }
        const message = await prisma2.message.create({
          data: {
            conversationId,
            senderId: userId,
            senderName: userName,
            senderRole: userRole,
            content,
            messageType: messageType || "TEXT",
            replyToMessageId,
            status: "SENT"
          },
          include: {
            attachments: true
          }
        });
        await prisma2.conversation.update({
          where: { id: conversationId },
          data: {
            lastMessageId: message.id,
            lastActivityAt: /* @__PURE__ */ new Date()
          }
        });
        await prisma2.conversationParticipant.updateMany({
          where: {
            conversationId,
            userId
          },
          data: {
            lastReadAt: /* @__PURE__ */ new Date()
          }
        });
        io2.to(`conversation:${conversationId}`).emit("NEW_MESSAGE", {
          message,
          conversationId,
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        });
        conversation.participants.forEach((participant) => {
          if (participant.userId !== userId) {
            io2.to(`user:${participant.userId}`).emit("NEW_MESSAGE_NOTIFICATION", {
              conversationId,
              senderId: userId,
              senderName: userName,
              messagePreview: content.substring(0, 100),
              timestamp: (/* @__PURE__ */ new Date()).toISOString()
            });
          }
        });
      } catch (error) {
        console.error("Error handling new message:", error);
        socket.emit("MESSAGE_ERROR", {
          conversationId,
          error: "Failed to send message"
        });
      }
    });
    socket.on("MESSAGE_READ", async (data) => {
      const { messageId } = data;
      try {
        const message = await prisma2.message.update({
          where: { id: messageId },
          data: {
            status: "READ"
          }
        });
        socket.to(`conversation:${message.conversationId}`).emit("MESSAGE_DELIVERED", {
          messageId,
          conversationId: message.conversationId,
          readerId: userId,
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        });
      } catch (error) {
        console.error("Error handling message read:", error);
      }
    });
    socket.on("disconnect", async () => {
      console.log(`\u{1F464} User ${userName} (${userId}) disconnected from socket ${socket.id}`);
      await prisma2.typingIndicator.updateMany({
        where: { userId },
        data: { isTyping: false }
      });
      await updateUserPresence(userId, userName, "OFFLINE", socket.id);
      socket.broadcast.emit("USER_STATUS_CHANGE", {
        userId,
        userName,
        userRole,
        status: "OFFLINE",
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
    });
    socket.on("error", (error) => {
      console.error("Socket error:", error);
    });
  });
  setInterval(async () => {
    try {
      await prisma2.typingIndicator.deleteMany({
        where: {
          expiresAt: { lt: /* @__PURE__ */ new Date() }
        }
      });
    } catch (error) {
      console.error("Error cleaning up typing indicators:", error);
    }
  }, 3e4);
};

// src/middleware/rateLimiter.ts
import rateLimit from "express-rate-limit";
import RedisStore from "rate-limit-redis";
import { createClient } from "redis";
var redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379"
});
redisClient.connect().catch((err) => {
  console.error("Redis connection error for rate limiting:", err);
  console.warn("\u26A0\uFE0F  Falling back to in-memory rate limiting (not suitable for production!)");
});
redisClient.on("error", (err) => {
  console.error("Redis client error:", err);
});
var createRateLimiter = (options) => {
  const baseConfig = {
    windowMs: options.windowMs,
    max: options.max,
    message: {
      success: false,
      error: {
        code: "RATE_LIMIT_EXCEEDED",
        message: options.message
      },
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    },
    standardHeaders: true,
    legacyHeaders: false
  };
  if (redisClient.isOpen) {
    return rateLimit({
      ...baseConfig,
      store: new RedisStore({
        // @ts-ignore
        sendCommand: (...args) => redisClient.sendCommand(args)
      })
    });
  } else {
    console.warn("\u26A0\uFE0F  Using in-memory rate limiting - not suitable for production with multiple instances!");
    return rateLimit(baseConfig);
  }
};
var apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  max: 100,
  message: "Too many requests from this IP, please try again after 15 minutes"
});
var messageLimiter = createRateLimiter({
  windowMs: 60 * 1e3,
  // 1 minute
  max: 60,
  message: "Too many messages sent, please slow down"
});
var emailLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1e3,
  // 1 hour
  max: 10,
  message: "Too many emails sent from this IP, please try again after 1 hour"
});
var uploadLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  max: 20,
  message: "Too many file uploads from this IP, please try again after 15 minutes"
});
var notificationLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  max: 50,
  message: "Too many notification requests from this IP, please try again after 15 minutes"
});

// src/index.ts
dotenv.config();
var requiredEnvVars = ["JWT_SECRET", "DATABASE_URL"];
var missingEnvVars = requiredEnvVars.filter(
  (varName) => !process.env[varName]
);
if (missingEnvVars.length > 0) {
  console.error("SECURITY ERROR: Missing required environment variables:");
  missingEnvVars.forEach((varName) => console.error(`  - ${varName}`));
  console.error(
    "Application cannot start. Please set these variables in your .env file."
  );
  process.exit(1);
}
var app = express();
var server = createServer(app);
var port = process.env.PORT || 3005;
app.set("trust proxy", 1);
var uploadDirs = [
  path2.join(process.cwd(), "uploads", "chat-attachments"),
  path2.join(process.cwd(), "uploads", "profile-images")
];
uploadDirs.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});
var io = new SocketIOServer(server, {
  cors: {
    origin: [
      "http://localhost:3000",
      // Frontend dev server
      "http://localhost:3001",
      // Admin service
      "http://localhost:3002",
      // Auth service
      "http://localhost:3003",
      // Inventory service
      "http://localhost:3004"
      // Sales service
    ],
    credentials: true,
    methods: ["GET", "POST"]
  },
  transports: ["websocket", "polling"]
});
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "blob:"]
      }
    },
    hsts: {
      maxAge: 31536e3,
      includeSubDomains: true,
      preload: true
    }
  })
);
app.use(hpp());
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      // Frontend dev server
      "http://localhost:3001",
      // Admin service
      "http://localhost:3002",
      // Auth service
      "http://localhost:3003",
      // Inventory service
      "http://localhost:3004"
      // Sales service
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(apiLimiter);
app.use(setupFileUploadMiddleware());
app.use("/uploads", express.static("uploads"));
app.use((req, res, next) => {
  console.log(`${(/* @__PURE__ */ new Date()).toISOString()} - ${req.method} ${req.path}`);
  next();
});
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "EisLagger Communications Service is running!",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    version: "1.0.0",
    features: {
      realtimeChat: true,
      emailSystem: true,
      notifications: true,
      fileUploads: true,
      websocket: true
    },
    endpoints: [
      "GET /api/v1/communications/chat/conversations",
      "POST /api/v1/communications/chat/conversations",
      "GET /api/v1/communications/chat/conversations/:id/messages",
      "POST /api/v1/communications/chat/conversations/:id/messages",
      "POST /api/v1/communications/chat/messages/:id/read",
      "GET /api/v1/communications/chat/online-users",
      "GET /api/v1/communications/emails",
      "POST /api/v1/communications/emails",
      "GET /api/v1/communications/emails/:id",
      "PUT /api/v1/communications/emails/:id/read",
      "PUT /api/v1/communications/emails/:id/star",
      "POST /api/v1/communications/emails/:id/reply",
      "GET /api/v1/communications/notifications",
      "POST /api/v1/communications/notifications",
      "PUT /api/v1/communications/notifications/:id/read",
      "DELETE /api/v1/communications/notifications/:id",
      "POST /api/v1/communications/notifications/mark-all",
      "POST /api/v1/communications/upload/chat-attachments"
    ],
    websocketEvents: [
      "USER_ONLINE",
      "USER_OFFLINE",
      "TYPING_START",
      "TYPING_STOP",
      "JOIN_CONVERSATION",
      "LEAVE_CONVERSATION",
      "NEW_MESSAGE",
      "MESSAGE_DELIVERED",
      "CONVERSATION_UPDATED",
      "USER_STATUS_CHANGE",
      "NOTIFICATION_RECEIVED",
      "SYSTEM_ANNOUNCEMENT"
    ]
  });
});
app.use("/api/v1/communications", communications_routes_default);
app.get("/socket", (req, res) => {
  res.json({
    message: "WebSocket connection available at /socket.io endpoint",
    instructions: "Connect to http://localhost:" + port + "/socket.io/"
  });
});
app.use(
  (err, req, res, next) => {
    console.error("Global error handler:", err);
    res.status(err.status || 500).json({
      success: false,
      error: {
        code: err.code || "INTERNAL_ERROR",
        message: err.message || "Internal server error",
        details: process.env.NODE_ENV === "development" ? err.stack : void 0
      },
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  }
);
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: "ROUTE_NOT_FOUND",
      message: "API endpoint not found",
      path: req.originalUrl
    },
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
var startServer = async () => {
  try {
    await Promise.all([connectProducer(), connectConsumer()]);
    console.log("\u2705 Kafka Producer and Consumer are ready.");
    setupSocketHandlers(io);
    console.log("\u2705 Socket.IO handlers configured.");
    server.listen(port, () => {
      console.log(
        `\u{1F680} EisLagger Communications Service listening at http://localhost:${port}`
      );
      console.log(`\u{1F50C} WebSocket server running at ws://localhost:${port}`);
      console.log(`\u{1F4CB} Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(
        `\u{1F4CA} Kafka Brokers: ${process.env.KAFKA_BROKERS ? "Configured" : "Not configured"}`
      );
      console.log(`\u{1F4AC} Chat System: Active`);
      console.log(`\u{1F4E7} Email System: Active`);
      console.log(`\u{1F514} Notification System: Active`);
      console.log(`\u{1F4C1} File Upload System: Active`);
    });
    const shutdown = async () => {
      console.log("\u{1F6D1} Shutting down Communications Service gracefully...");
      server.close(async () => {
        await Promise.all([disconnectProducer(), disconnectConsumer()]);
        console.log("\u2705 Kafka Kafka Producer and Consumer disconnected.");
        process.exit(0);
      });
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("\u274C Failed to start Communications Service:", error);
    process.exit(1);
  }
};
startServer();
//# sourceMappingURL=index.js.map