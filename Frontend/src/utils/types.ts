// Shared domain types. Mirror these to your Mongoose schemas on the backend.
export type ID = string;

export interface Category {
  _id: ID;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  color: "sunny" | "sky" | "blush" | "mint";
  productCount?: number;
}

export interface Product {
  _id: ID;
  name: string;
  slug: string;
  description: string;
  specifications?: string;
  price: number;
  mrp: number;
  discount: number; // percentage
  rating: number;
  numReviews: number;
  stock: number;
  images: string[];
  category: string; // slug
  ageRange: string;
  brand: string;
  isFeatured?: boolean;
  isTrending?: boolean;
  tags?: string[];
  createdAt: string;
}

export interface User {
  _id: ID;
  name: string;
  email: string;
  role: "user" | "admin";
  avatar?: string;
  phone?: string;
  createdAt: string;
}

export interface Address {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface CartItem {
  productId: ID;
  name: string;
  price: number;
  image: string;
  quantity: number;
  stock: number;
}

export interface OrderItem extends CartItem {}

export interface Order {
  _id: ID;
  userId: ID;
  userName: string;
  items: OrderItem[];
  address: Address;
  paymentMethod: "razorpay" | "cod";
  paymentStatus: "pending" | "paid" | "failed";
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  createdAt: string;
}
