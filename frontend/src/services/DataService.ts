// Domain-specific DataService with typed methods for all entities
import HttpClient from './httpClient';
import type { ApiResponse, PaginatedResponse } from '@/types/common';
import type {
  // Auth API types
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  AuthResponse,
  GetProfileResponse,
  
  // User API types
  GetUsersRequest,
  GetUsersResponse,
  UpdateUserRequest,
  UpdateUserResponse,
  
  // Message API types
  GetMessagesRequest,
  GetMessagesResponse,
  SendMessageRequest,
  SendMessageResponse,
  
  // Email API types
  GetEmailsRequest,
  GetEmailsResponse,
  SendEmailRequest,
  SendEmailResponse,
  UpdateEmailRequest,
  UpdateEmailResponse,
  
  // Notification API types
  GetNotificationsRequest,
  GetNotificationsResponse,
  MarkNotificationReadRequest,
  MarkNotificationReadResponse,
  
  // Flavor API types
  GetFlavorsRequest, 
  GetFlavorsResponse, 
  GetFlavorResponse,
  CreateFlavorRequest, 
  CreateFlavorResponse, 
  UpdateFlavorRequest, 
  UpdateFlavorResponse,
  
  // Order API types
  GetOrdersRequest,
  GetOrdersResponse,
  CreateOrderRequest,
  CreateOrderResponse,
  UpdateOrderStatusRequest,
  UpdateOrderStatusResponse,
  
  // Store API types
  GetStoresRequest, 
  GetStoresResponse, 
  GetStoreResponse,
  CreateStoreRequest, 
  CreateStoreResponse,
  
  // Analytics API types
  GetAnalyticsRequest,
  GetAnalyticsResponse,
  GetKPIsRequest,
  GetKPIsResponse,
  GetChartDataRequest,
  GetChartDataResponse,
  GetDashboardDataRequest,
  GetDashboardDataResponse,
  
  // Search API types
  GlobalSearchRequest,
  GlobalSearchResponse,
  
  // File upload API types
  UploadFileRequest,
  UploadFileResponse,
} from '@/types/api/index';

import type {
  User,
  Message,
  Email,
  Notification,
  Flavor,
  Order,
  Store,
  KPIData,
  ChartData,
} from '@/types/models';
import type { DashboardData, SearchResult } from '@/types/api/index';

// API Configuration
const API_BASE_URLS = {
  auth: process.env.NEXT_PUBLIC_AUTH_SERVICE_URL || "http://localhost:3002/api/v1",
  sales: process.env.NEXT_PUBLIC_SALES_SERVICE_URL || "http://localhost:3004/api/v1",
  inventory: process.env.NEXT_PUBLIC_INVENTORY_SERVICE_URL || "http://localhost:3003/api/v1",
  admin: process.env.NEXT_PUBLIC_ADMIN_SERVICE_URL || "http://localhost:3001/api/v1",
  communications: process.env.NEXT_PUBLIC_COMMUNICATIONS_SERVICE_URL || "http://localhost:3005/api/v1",
  analytics: process.env.NEXT_PUBLIC_ANALYTICS_SERVICE_URL || "http://localhost:3006/api/v1",
};

// Initialize HTTP clients for each service
const authClient = new HttpClient({ baseUrl: API_BASE_URLS.auth });
const salesClient = new HttpClient({ baseUrl: API_BASE_URLS.sales });
const inventoryClient = new HttpClient({ baseUrl: API_BASE_URLS.inventory });
const adminClient = new HttpClient({ baseUrl: API_BASE_URLS.admin });
const communicationsClient = new HttpClient({ baseUrl: API_BASE_URLS.communications });
const analyticsClient = new HttpClient({ baseUrl: API_BASE_URLS.analytics });

// Group all clients for token management
const allClients = [
  authClient,
  salesClient,
  inventoryClient,
  adminClient,
  communicationsClient,
  analyticsClient,
];

// Function to set token on all clients
export const setAuthTokenOnAllClients = (token: string | null) => {
  for (const client of allClients) {
    client.setAuthToken(token);
  }
};

// ============================================================================
// AUTHENTICATION SERVICE
// ============================================================================
export const authService = {
  // Login
  login: (data: LoginRequest): Promise<AuthResponse> =>
    authClient.post<LoginRequest, LoginResponse>('/auth/login', data),
    
  // Register
  register: (data: RegisterRequest): Promise<AuthResponse> =>
    authClient.post<RegisterRequest, LoginResponse>('/auth/register', data),
    
  // Logout
  logout: (): Promise<AuthResponse> =>
    authClient.post('/auth/logout'),
    
  // Get current user profile
  getProfile: (): Promise<GetProfileResponse> =>
    authClient.get<User>('/auth/me'),
    
  // Verify email
  verifyEmail: (): Promise<AuthResponse> =>
    authClient.post('/auth/verify'),
    
  // Update profile
  updateProfile: (data: UpdateUserRequest): Promise<UpdateUserResponse> =>
    authClient.put<UpdateUserRequest, User>('/auth/profile', data),
    
  // Change password
  changePassword: (currentPassword: string, newPassword: string): Promise<AuthResponse> =>
    authClient.put('/auth/change-password', { currentPassword, newPassword }),
};

// ============================================================================
// USER SERVICE
// ============================================================================
export const userService = {
  // Get all users (admin only)
  getUsers: async (params?: GetUsersRequest): Promise<ApiResponse<PaginatedResponse<User>>> => {
    const queryParams = new URLSearchParams();
    if (params?.role) queryParams.append('role', params.role);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    const queryString = queryParams.toString();
    const endpoint = queryString ? `/users?${queryString}` : '/users';
    const res: any = await adminClient.get<any>(endpoint);
    return {
      success: res?.success !== false,
      data: res?.data ?? res?.users ?? res,
      message: res?.message,
      pagination: res?.pagination,
    } as ApiResponse<PaginatedResponse<User>>;
  },
    
  // Get user by ID
  getUser: async (id: string): Promise<ApiResponse<User>> => {
    const res: any = await adminClient.get<any>(`/users/${id}`);
    return {
      success: res?.success !== false,
      data: res?.data ?? res?.user ?? res,
      message: res?.message,
    } as ApiResponse<User>;
  },
    
  // Create user (admin only)
  createUser: async (data: RegisterRequest): Promise<ApiResponse<User>> => {
    const res: any = await adminClient.post<RegisterRequest, any>('/users', data);
    return {
      success: res?.success !== false,
      data: res?.data ?? res?.user ?? res,
      message: res?.message,
    } as ApiResponse<User>;
  },
    
  // Update user
  updateUser: async (id: string, data: UpdateUserRequest): Promise<UpdateUserResponse> => {
    const res: any = await adminClient.put<UpdateUserRequest, any>(`/users/${id}`, data);
    return {
      success: res?.success !== false,
      data: res?.data ?? res?.user ?? res,
      message: res?.message,
    } as UpdateUserResponse;
  },
    
  // Delete user (admin only)
  deleteUser: async (id: string): Promise<AuthResponse> => {
    const res: any = await adminClient.delete(`/users/${id}`);
    return {
      success: res?.success !== false,
      data: res?.data ?? null,
      message: res?.message,
    } as AuthResponse;
  },
};

// ============================================================================
// MESSAGE SERVICE
// ============================================================================
export const messageService = {
  // Get messages
  getMessages: async (params?: GetMessagesRequest): Promise<ApiResponse<PaginatedResponse<Message>>> => {
    const res: any = await communicationsClient.get<any>('/chat/conversations');
    return { success: res?.success !== false, data: res?.data ?? res?.messages ?? res, message: res?.message } as ApiResponse<PaginatedResponse<Message>>;
  },
    
  // Get conversation messages
  getConversationMessages: async (conversationId: string): Promise<ApiResponse<PaginatedResponse<Message>>> => {
    const res: any = await communicationsClient.get<any>(`/chat/conversations/${conversationId}/messages`);
    return { success: res?.success !== false, data: res?.data ?? res?.messages ?? res, message: res?.message } as ApiResponse<PaginatedResponse<Message>>;
  },
    
  // Send message
  sendMessage: async (conversationId: string, data: SendMessageRequest): Promise<SendMessageResponse> => {
    const res: any = await communicationsClient.post<SendMessageRequest, any>(`/chat/conversations/${conversationId}/messages`, data);
    return { success: res?.success !== false, data: res?.data ?? res?.message ?? res, message: res?.message } as SendMessageResponse;
  },
    
  // Mark message as read
  markMessageAsRead: async (messageId: string): Promise<AuthResponse> => {
    const res: any = await communicationsClient.post(`/chat/messages/${messageId}/read`);
    return { success: res?.success !== false, data: res?.data ?? null, message: res?.message } as AuthResponse;
  },
    
  // Get online users
  getOnlineUsers: async (): Promise<ApiResponse<User[]>> => {
    const res: any = await communicationsClient.get<any>('/chat/online-users');
    return { success: res?.success !== false, data: res?.data ?? res?.users ?? res, message: res?.message } as ApiResponse<User[]>;
  },
};

// ============================================================================
// EMAIL SERVICE
// ============================================================================
export const emailService = {
  // Get emails
  getEmails: async (params?: GetEmailsRequest): Promise<ApiResponse<PaginatedResponse<Email>>> => {
    const res: any = await communicationsClient.get<any>('/emails');
    return { success: res?.success !== false, data: res?.data ?? res?.emails ?? res, message: res?.message } as ApiResponse<PaginatedResponse<Email>>;
  },
    
  // Get email by ID
  getEmail: async (id: string): Promise<ApiResponse<Email>> => {
    const res: any = await communicationsClient.get<any>(`/emails/${id}`);
    return { success: res?.success !== false, data: res?.data ?? res?.email ?? res, message: res?.message } as ApiResponse<Email>;
  },
    
  // Send email
  sendEmail: async (data: SendEmailRequest): Promise<SendEmailResponse> => {
    const res: any = await communicationsClient.post<SendEmailRequest, any>('/emails', data);
    return { success: res?.success !== false, data: res?.data ?? res?.email ?? res, message: res?.message } as SendEmailResponse;
  },
    
  // Update email (mark as read, star, etc.)
  updateEmail: async (id: string, data: UpdateEmailRequest): Promise<UpdateEmailResponse> => {
    const res: any = await communicationsClient.put<UpdateEmailRequest, any>(`/emails/${id}`, data);
    return { success: res?.success !== false, data: res?.data ?? res?.email ?? res, message: res?.message } as UpdateEmailResponse;
  },
    
  // Mark email as read
  markEmailAsRead: async (id: string): Promise<AuthResponse> => {
    const res: any = await communicationsClient.put(`/emails/${id}/read`);
    return { success: res?.success !== false, data: res?.data ?? null, message: res?.message } as AuthResponse;
  },
    
  // Star/unstar email
  starEmail: async (id: string): Promise<AuthResponse> => {
    const res: any = await communicationsClient.put(`/emails/${id}/star`);
    return { success: res?.success !== false, data: res?.data ?? null, message: res?.message } as AuthResponse;
  },
    
  // Reply to email
  replyToEmail: async (id: string, content: string): Promise<SendEmailResponse> => {
    const res: any = await communicationsClient.post(`/emails/${id}/reply`, { content });
    return { success: res?.success !== false, data: res?.data ?? res?.email ?? res, message: res?.message } as SendEmailResponse;
  },
};

// ============================================================================
// NOTIFICATION SERVICE
// ============================================================================
export const notificationService = {
  // Get notifications
  getNotifications: async (params?: GetNotificationsRequest): Promise<ApiResponse<PaginatedResponse<Notification>>> => {
    const res: any = await communicationsClient.get<any>('/notifications');
    return { success: res?.success !== false, data: res?.data ?? res?.notifications ?? res, message: res?.message } as ApiResponse<PaginatedResponse<Notification>>;
  },
    
  // Create notification
  createNotification: async (data: Partial<Notification>): Promise<ApiResponse<Notification>> => {
    const res: any = await communicationsClient.post<Partial<Notification>, any>('/notifications', data);
    return { success: res?.success !== false, data: res?.data ?? res?.notification ?? res, message: res?.message } as ApiResponse<Notification>;
  },
    
  // Mark notification as read
  markNotificationAsRead: async (id: string): Promise<MarkNotificationReadResponse> => {
    const res: any = await communicationsClient.put<MarkNotificationReadRequest, any>(`/notifications/${id}/read`, { notificationId: id });
    return { success: res?.success !== false, data: res?.data ?? { success: true }, message: res?.message } as MarkNotificationReadResponse;
  },
    
  // Delete notification
  deleteNotification: async (id: string): Promise<AuthResponse> => {
    const res: any = await communicationsClient.delete(`/notifications/${id}`);
    return { success: res?.success !== false, data: res?.data ?? null, message: res?.message } as AuthResponse;
  },
    
  // Mark all notifications as read
  markAllNotificationsAsRead: async (): Promise<AuthResponse> => {
    const res: any = await communicationsClient.post('/notifications/mark-all');
    return { success: res?.success !== false, data: res?.data ?? null, message: res?.message } as AuthResponse;
  },
};

// ============================================================================
// FLAVOR SERVICE
// ============================================================================
export const flavorService = {
  // Get all flavors
  getFlavors: async (params?: GetFlavorsRequest): Promise<ApiResponse<PaginatedResponse<Flavor>>> => {
    const res: any = await inventoryClient.get<any>('/flavors');
    return { success: res?.success !== false, data: res?.data ?? res?.flavors ?? res, message: res?.message } as ApiResponse<PaginatedResponse<Flavor>>;
  },
    
  // Get flavor by ID
  getFlavor: async (id: string): Promise<ApiResponse<Flavor>> => {
    const res: any = await inventoryClient.get<any>(`/flavors/${id}`);
    return { success: res?.success !== false, data: res?.data ?? res?.flavor ?? res, message: res?.message } as ApiResponse<Flavor>;
  },
    
  // Create flavor (manufacturer/admin only)
  createFlavor: async (data: CreateFlavorRequest): Promise<CreateFlavorResponse> => {
    const res: any = await inventoryClient.post<CreateFlavorRequest, any>('/flavors', data);
    return { success: res?.success !== false, data: res?.data ?? res?.flavor ?? res, message: res?.message } as CreateFlavorResponse;
  },
    
  // Update flavor
  updateFlavor: async (id: string, data: UpdateFlavorRequest): Promise<UpdateFlavorResponse> => {
    const res: any = await inventoryClient.put<UpdateFlavorRequest, any>(`/flavors/${id}`, data);
    return { success: res?.success !== false, data: res?.data ?? res?.flavor ?? res, message: res?.message } as UpdateFlavorResponse;
  },
    
  // Delete flavor (manufacturer/admin only)
  deleteFlavor: async (id: string): Promise<AuthResponse> => {
    const res: any = await inventoryClient.delete(`/flavors/${id}`);
    return { success: res?.success !== false, data: res?.data ?? null, message: res?.message } as AuthResponse;
  },
};

// =========================================================================
// INVENTORY AUX SERVICE (Suppliers, Invoices)
// =========================================================================
export const inventoryService = {
  // Suppliers
  getSuppliers: async (): Promise<ApiResponse<any[]>> => {
    const res: any = await inventoryClient.get('/suppliers');
    return { success: res?.success !== false, data: res?.data ?? res?.suppliers ?? res, message: res?.message };
  },
  // Invoices
  getInvoices: async (): Promise<ApiResponse<any>> => {
    const res: any = await inventoryClient.get('/invoices');
    return { success: res?.success !== false, data: res?.data ?? res?.invoices ?? res, message: res?.message };
  },
};

// ============================================================================
// ORDER SERVICE
// ============================================================================
export const orderService = {
  // Get orders
  getOrders: async (params?: GetOrdersRequest): Promise<ApiResponse<PaginatedResponse<Order>>> => {
    const res: any = await salesClient.get<any>('/orders');
    return {
      success: res?.success !== false,
      data: res?.data ?? res?.orders ?? res,
      message: res?.message,
      pagination: res?.pagination,
    } as ApiResponse<PaginatedResponse<Order>>;
  },
    
  // Get order by ID
  getOrder: async (id: string): Promise<ApiResponse<Order>> => {
    const res: any = await salesClient.get<any>(`/orders/${id}`);
    return {
      success: res?.success !== false,
      data: res?.data ?? res?.order ?? res,
      message: res?.message,
    } as ApiResponse<Order>;
  },
    
  // Create order
  createOrder: async (data: CreateOrderRequest): Promise<CreateOrderResponse> => {
    const res: any = await salesClient.post<CreateOrderRequest, any>('/orders', data);
    return {
      success: res?.success !== false,
      data: res?.data ?? res?.order ?? res,
      message: res?.message,
    } as CreateOrderResponse;
  },
    
  // Update order status
  updateOrderStatus: async (id: string, data: UpdateOrderStatusRequest): Promise<UpdateOrderStatusResponse> => {
    const res: any = await salesClient.put<UpdateOrderStatusRequest, any>(`/orders/${id}/status`, data);
    return {
      success: res?.success !== false,
      data: res?.data ?? res?.order ?? res,
      message: res?.message,
    } as UpdateOrderStatusResponse;
  },
    
  // Cancel order
  cancelOrder: async (id: string): Promise<AuthResponse> => {
    const res: any = await salesClient.delete(`/orders/${id}`);
    return {
      success: res?.success !== false,
      message: res?.message,
      data: res?.data ?? res?.order ?? null,
    } as AuthResponse;
  },
};

// ============================================================================
// STORE SERVICE
// ============================================================================
export const storeService = {
  // Get all stores
  getStores: async (params?: GetStoresRequest): Promise<ApiResponse<PaginatedResponse<Store>>> => {
    const res: any = await salesClient.get<any>('/shops');
    return {
      success: res?.success !== false,
      data: res?.data ?? res?.shops ?? res,
      message: res?.message,
      pagination: res?.pagination,
    } as ApiResponse<PaginatedResponse<Store>>;
  },
    
  // Get store by ID
  getStore: async (id: string): Promise<ApiResponse<Store>> => {
    const res: any = await salesClient.get<any>(`/shops/${id}`);
    return {
      success: res?.success !== false,
      data: res?.data ?? res?.shop ?? res,
      message: res?.message,
    } as ApiResponse<Store>;
  },
    
  // Create store (executive only)
  createStore: (data: CreateStoreRequest): Promise<CreateStoreResponse> =>
    salesClient.post<CreateStoreRequest, Store>('/shops', data),
    
  // Update store (executive only)
  updateStore: (id: string, data: Partial<CreateStoreRequest>): Promise<CreateStoreResponse> =>
    salesClient.put<Partial<CreateStoreRequest>, Store>(`/shops/${id}`, data),
    
  // Delete store (executive only)
  deleteStore: (id: string): Promise<AuthResponse> =>
    salesClient.delete(`/shops/${id}`),
    
  // Get store menu
  getStoreMenu: async (id: string): Promise<ApiResponse<any>> => {
    const res: any = await salesClient.get(`/shops/${id}/menu`);
    return { success: res?.success !== false, data: res?.data ?? res?.menu ?? res, message: res?.message };
  },
    
  // Get store inventory
  getStoreInventory: async (id: string): Promise<ApiResponse<any>> => {
    const res: any = await salesClient.get(`/shops/${id}/inventory`);
    return { success: res?.success !== false, data: res?.data ?? res?.inventory ?? res, message: res?.message };
  },
    
  // Get store analytics
  getStoreAnalytics: async (id: string): Promise<ApiResponse<any>> => {
    const res: any = await salesClient.get(`/shops/${id}/analytics`);
    return { success: res?.success !== false, data: res?.data ?? res, message: res?.message };
  },
  // Get store reviews
  getStoreReviews: async (id: string): Promise<ApiResponse<any[]>> => {
    const res: any = await salesClient.get(`/shops/${id}/reviews`);
    return { success: res?.success !== false, data: res?.data ?? res?.reviews ?? res, message: res?.message };
  },
  // Create POS transaction (Clerk)
  createPosTransaction: async (
    shopId: string,
    payload: {
      items: Array<{ flavorId: string; flavorName?: string; quantity: number; customizations?: string[] }>;
      clerkId?: string;
      patronId?: string;
      customerInfo?: { name?: string; email?: string; phone?: string };
      paymentMethod?: string;
      discountAmount?: number;
      taxRate?: number;
    },
  ): Promise<ApiResponse<any>> => {
    const res: any = await salesClient.post(`/shops/${shopId}/pos-transactions`, payload as any);
    return { success: res?.success !== false, data: res?.data ?? res?.transaction ?? res, message: res?.message };
  },
};

// ============================================================================
// ANALYTICS SERVICE
// ============================================================================
export const analyticsService = {
  // Get analytics data
  getAnalytics: async (params: GetAnalyticsRequest): Promise<GetAnalyticsResponse> => {
    const res: any = await analyticsClient.get('/analytics', {});
    return { success: res?.success !== false, data: res?.data ?? res?.analytics ?? res, message: res?.message } as GetAnalyticsResponse;
  },
    
  // Get KPIs
  getKPIs: async (params?: GetKPIsRequest): Promise<GetKPIsResponse> => {
    const res: any = await analyticsClient.get('/kpis', {});
    return { success: res?.success !== false, data: res?.data ?? res?.kpis ?? res, message: res?.message } as GetKPIsResponse;
  },
    
  // Get chart data
  getChartData: async (params: GetChartDataRequest): Promise<GetChartDataResponse> => {
    const res: any = await analyticsClient.get('/charts', {});
    return { success: res?.success !== false, data: res?.data ?? res?.trends ?? res, message: res?.message } as GetChartDataResponse;
  },
    
  // Get dashboard data
  getDashboardData: async (params: GetDashboardDataRequest): Promise<GetDashboardDataResponse> => {
    const res: any = await analyticsClient.get('/dashboard', {});
    return { success: res?.success !== false, data: res?.data ?? res, message: res?.message } as GetDashboardDataResponse;
  },
};

// ============================================================================
// SEARCH SERVICE
// ============================================================================
export const searchService = {
  // Global search
  globalSearch: async (params: GlobalSearchRequest): Promise<GlobalSearchResponse> => {
    const res: any = await adminClient.get('/search', {});
    return { success: res?.success !== false, data: res?.data ?? res?.results ?? res, message: res?.message } as GlobalSearchResponse;
  },
};

// ============================================================================
// FILE UPLOAD SERVICE
// ============================================================================
export const fileService = {
  // Upload file
  uploadFile: async (data: UploadFileRequest): Promise<UploadFileResponse> => {
    const res: any = await adminClient.upload<{ id: string; url: string; filename: string; size: number; type: string }>(
      '/upload',
      data.file,
      data.metadata
    );
    return { success: res?.success !== false, data: res?.data ?? res?.file ?? res, message: res?.message } as UploadFileResponse;
  },
    
  // Upload chat attachment
  uploadChatAttachment: (file: File, conversationId: string): Promise<UploadFileResponse> =>
    communicationsClient.upload<{ id: string; url: string; filename: string; size: number; type: string }>('/upload/chat-attachments', file, { conversationId }),
};

// Export all services
export const dataService = {
  auth: authService,
  user: userService,
  message: messageService,
  email: emailService,
  notification: notificationService,
  flavor: flavorService,
  inventory: inventoryService,
  order: orderService,
  store: storeService,
  analytics: analyticsService,
  search: searchService,
  file: fileService,
};

export default dataService;
