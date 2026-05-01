export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "FULFILLING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELED";

export type DeliveryType = "HOME" | "BUREAU";

export type OrderItem = {
  id: string;
  productName: string;
  unitPrice: number;
  quantity: number;
};

export type Order = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  deliveryType: DeliveryType;
  customerName: string;
  phone: string;
  address?: string | null;
  bureauName?: string | null;
  wilaya: string;
  city?: string | null;
  note?: string | null;
  currency: string;
  subtotalCents: number;
  shippingFeeCents: number;
  totalCents: number;
  adminNotes?: string | null;
  zrTrackingRef?: string | null;
  isSuspicious: boolean;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
};

export type DashboardStats = {
  ordersToday: number;
  ordersWeek: number;
  ordersByStatus: Record<string, number>;
  requestsToday: number;
  requestsWeek: number;
  lowStock: Array<{
    id: string;
    name: { en?: string; fr?: string; ar?: string };
    slug: string;
    stock: number;
  }>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    status: OrderStatus;
    totalCents: number;
    currency: string;
    createdAt: string;
  }>;
};

export type CustomRequestStatus =
  | "NEW"
  | "REVIEWING"
  | "QUOTED"
  | "ACCEPTED"
  | "DECLINED"
  | "CONVERTED";

export type CustomRequestImage = {
  id: string;
  key: string;
};

export type CustomRequest = {
  id: string;
  status: CustomRequestStatus;
  customerName: string;
  phone: string;
  deliveryType: DeliveryType;
  bureauName?: string | null;
  occasion?: string | null;
  colors?: string | null;
  budgetMin?: number | null;
  budgetMax?: number | null;
  neededByDate?: string | null;
  description?: string | null;
  address?: string | null;
  wilaya?: string | null;
  city?: string | null;
  adminNotes?: string | null;
  createdAt: string;
  updatedAt: string;
  images: CustomRequestImage[];
};

export type AdminProfile = {
  id: string;
  name: string;
  email: string;
  role: string;
  twoFactorEnabled: boolean;
  createdAt: string;
};

export type AuditLog = {
  id: string;
  action: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: string;
};

export type CustomerSummary = {
  phone: string;
  name: string;
  totalOrders: number;
  totalSpentCents: number;
  lastOrderAt: string;
  lastOrderNumber: string;
  lastOrderStatus: OrderStatus;
  wilaya?: string | null;
  city?: string | null;
};

export type PageStatus = "DRAFT" | "PUBLISHED";

export type AdminPage = {
  id: string;
  slug: string;
  title: { en?: string; fr?: string; ar?: string };
  content: { en?: string; fr?: string; ar?: string };
  status: PageStatus;
  createdAt: string;
  updatedAt: string;
};
