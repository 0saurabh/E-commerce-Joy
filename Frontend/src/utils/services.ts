// Centralized service layer. Components call these — never axios directly —
// so the mock-to-real switch is a one-line change per service.
import api from "./axios";
import type { Category, Order, Product, User } from "./types";

export const ProductService = {
  async list(params?: {
    q?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    sort?: "newest" | "price-asc" | "price-desc" | "rating";
    page?: number;
    pageSize?: number;
  }) {
    const { data } = await api.get<{
      items: Product[];
      total: number;
      page: number;
      pageSize: number;
    }>("/products", { params });
    return data;
  },

  async get(id: string) {
    const { data } = await api.get<Product>(`/products/${id}`);
    return data;
  },

  async create(payload: Omit<Product, "_id" | "createdAt">) {
    const { data } = await api.post<Product>("/products", payload);
    return data;
  },

  async update(id: string, patch: Partial<Product>) {
    const { data } = await api.put<Product>(`/products/${id}`, patch);
    return data;
  },

  async remove(id: string) {
    const { data } = await api.delete<{ ok: boolean }>(`/products/${id}`);
    return data;
  },
};

export const CategoryService = {
  async list() {
    const { data } = await api.get<Category[]>("/categories");
    return data;
  },
  async create(payload: Omit<Category, "_id" | "productCount">) {
    const { data } = await api.post<Category>("/categories", payload);
    return data;
  },
  async update(id: string, patch: Partial<Category>) {
    const { data } = await api.put<Category>(`/categories/${id}`, patch);
    return data;
  },
  async remove(id: string) {
    const { data } = await api.delete<{ ok: boolean }>(`/categories/${id}`);
    return data;
  },
};

export const AuthService = {
  async login(email: string, password: string) {
    const { data } = await api.post<{ user: User; token: string }>("/auth/login", {
      email,
      password,
    });
    return data;
  },

  async register(name: string, email: string, password: string) {
    const { data } = await api.post<{ user: User; token: string }>("/auth/register", {
      name,
      email,
      password,
    });
    return data;
  },

  async getMe() {
    const { data } = await api.get<{ user: User }>("/auth/me");
    return data;
  },
};

export const OrderService = {
  async list(userId?: string) {
    // If listing user's own orders, fetch secure /orders/me. Else (Admin), fetch /orders
    const path = userId ? "/orders/me" : "/orders";
    const { data } = await api.get<Order[]>(path);
    return data;
  },

  async create(payload: Omit<Order, "_id" | "createdAt">) {
    const { data } = await api.post<Order>("/orders", payload);
    return data;
  },

  async updateStatus(
    id: string,
    status: Order["status"],
    paymentStatus?: Order["paymentStatus"]
  ) {
    const { data } = await api.patch<Order>(`/orders/${id}`, {
      status,
      paymentStatus,
    });
    return data;
  },
};

export const UserService = {
  async list() {
    const { data } = await api.get<User[]>("/users");
    return data;
  },

  async update(id: string, patch: Partial<User>) {
    const { data } = await api.put<User>(`/users/${id}`, patch);
    return data;
  },

  async remove(id: string) {
    const { data } = await api.delete<{ ok: boolean }>(`/users/${id}`);
    return data;
  },

  async updateRole(id: string, role: User["role"]) {
    return this.update(id, { role });
  },
};

// ===== Image upload =====
// Exposes live file uploads hitting POST /api/upload
// (multer.array("images") → Cloudinary) and returns the hosted URL(s).
export const UploadService = {
  async uploadImages(files: File[]): Promise<string[]> {
    if (files.length === 0) return [];
    const fd = new FormData();
    for (const file of files) fd.append("images", file);
    const { data } = await api.post<{ urls: string[] }>("/upload", fd);
    return data.urls;
  },

  async uploadImage(file: File): Promise<string> {
    const urls = await this.uploadImages([file]);
    return urls[0];
  },
};
