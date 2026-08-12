export type Role = "USER" | "ADMIN";

export type ProductStatus = "AVAILABLE" | "OUT_OF_STOCK" | "DISCONTINUED";

export type OrderStatus = "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  title: string;
  description: string | null;
  price: number;
  stock: number;
  status: ProductStatus;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  categoryId: string;
  category?: Category;
}

export interface Review {
  id: string;
  rating: number;
  comment: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
  productId: string;
  user?: { id: string; name: string };
  product?: { id: string; title: string };
}

export interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  orderId: string;
  productId: string;
  product?: Product;
}

export interface Order {
  id: string;
  totalPrice: number;
  status: OrderStatus;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
  user?: { id: string; name: string };
  items: OrderItem[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
