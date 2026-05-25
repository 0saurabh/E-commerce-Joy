// Mock API layer. Mirrors what the real Node/Express backend will expose so
// we can swap `mockApi.*` for `api.get(...)` calls without component changes.
import type { Order, Product, User } from "./types";
import { categories, orders as seedOrders, products as seedProducts, users as seedUsers } from "./mockData";

const wait = (ms = 300) => new Promise((r) => setTimeout(r, ms));

let _products = [...seedProducts];
let _orders = [...seedOrders];
let _users = [...seedUsers];

export const mockApi = {
  // ----- Products -----
  async listProducts(params?: {
    q?: string; category?: string; minPrice?: number; maxPrice?: number;
    minRating?: number; sort?: "newest" | "price-asc" | "price-desc" | "rating";
    page?: number; pageSize?: number;
  }) {
    await wait(250);
    let items = [..._products];
    const { q, category, minPrice, maxPrice, minRating, sort, page = 1, pageSize = 12 } = params ?? {};
    if (q) {
      const needle = q.toLowerCase();
      items = items.filter((p) =>
        p.name.toLowerCase().includes(needle) ||
        p.brand.toLowerCase().includes(needle) ||
        p.category.toLowerCase().includes(needle),
      );
    }
    if (category && category !== "all") items = items.filter((p) => p.category === category);
    if (typeof minPrice === "number") items = items.filter((p) => p.price >= minPrice);
    if (typeof maxPrice === "number") items = items.filter((p) => p.price <= maxPrice);
    if (typeof minRating === "number") items = items.filter((p) => p.rating >= minRating);
    switch (sort) {
      case "price-asc": items.sort((a, b) => a.price - b.price); break;
      case "price-desc": items.sort((a, b) => b.price - a.price); break;
      case "rating": items.sort((a, b) => b.rating - a.rating); break;
      case "newest":
      default: items.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    }
    const total = items.length;
    const start = (page - 1) * pageSize;
    return { items: items.slice(start, start + pageSize), total, page, pageSize };
  },

  async getProduct(id: string) {
    await wait(200);
    return _products.find((p) => p._id === id || p.slug === id) ?? null;
  },

  async createProduct(p: Omit<Product, "_id" | "createdAt">) {
    await wait();
    const created: Product = { ...p, _id: `p${Date.now()}`, createdAt: new Date().toISOString() };
    _products = [created, ..._products];
    return created;
  },
  async updateProduct(id: string, patch: Partial<Product>) {
    await wait();
    _products = _products.map((p) => (p._id === id ? { ...p, ...patch } : p));
    return _products.find((p) => p._id === id)!;
  },
  async deleteProduct(id: string) {
    await wait();
    _products = _products.filter((p) => p._id !== id);
    return { ok: true };
  },

  // ----- Categories -----
  async listCategories() {
    await wait(150);
    return categories.map((c) => ({ ...c, productCount: _products.filter((p) => p.category === c.slug).length }));
  },

  // ----- Auth (mock) -----
  async login(email: string, _password: string): Promise<{ user: User; token: string }> {
    await wait();
    const user = _users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? _users[0];
    return { user, token: `mock.${user._id}.${Date.now()}` };
  },
  async register(name: string, email: string, _password: string) {
    await wait();
    const u: User = { _id: `u${Date.now()}`, name, email, role: "user", createdAt: new Date().toISOString() };
    _users = [..._users, u];
    return { user: u, token: `mock.${u._id}.${Date.now()}` };
  },

  // ----- Orders -----
  async listOrders(userId?: string) {
    await wait();
    return userId ? _orders.filter((o) => o.userId === userId) : _orders;
  },
  async createOrder(o: Omit<Order, "_id" | "createdAt">) {
    await wait();
    const order: Order = { ...o, _id: `o${Date.now()}`, createdAt: new Date().toISOString() };
    _orders = [order, ..._orders];
    return order;
  },
  async updateOrderStatus(id: string, status: Order["status"]) {
    await wait();
    _orders = _orders.map((o) => (o._id === id ? { ...o, status } : o));
    return _orders.find((o) => o._id === id)!;
  },

  // ----- Users -----
  async listUsers() {
    await wait();
    return _users;
  },
  async updateUser(id: string, patch: Partial<User>) {
    await wait();
    _users = _users.map((u) => (u._id === id ? { ...u, ...patch } : u));
    return _users.find((u) => u._id === id)!;
  },
  async deleteUser(id: string) {
    await wait();
    _users = _users.filter((u) => u._id !== id);
    return { ok: true };
  },
  async updateUserRole(id: string, role: User["role"]) {
    return mockApi.updateUser(id, { role });
  },
};

export type MockApi = typeof mockApi;
