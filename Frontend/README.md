# 🧸 ToyTreasure — Premium Kids Toys Ecommerce

A premium, playful, fully responsive ecommerce frontend for a kids' toys
store, with a **complete Admin Control System** wired up against a typed
service layer that is ready to plug into a real **Node.js + Express +
MongoDB** backend (Multer + Cloudinary for image uploads, JWT for auth).

> **Stack note**: This project uses **TanStack Start** (file-based routing,
> SSR-ready, type-safe links) instead of `react-router-dom`. The architecture
> below (services, contexts, mocks, JWT-ready axios, role guards) is
> identical to a Vite + React Router setup — only the routing primitives differ.
>
> **Today**: every admin action (CRUD on products, image upload, user role
> changes, order status updates) works against an in-memory mock that mirrors
> the real REST contract.
> **Tomorrow**: replace the `services.ts` bodies with `api.get/post/...`
> calls — no component change anywhere in the app.

---

## 🔐 Default admin

| Role  | Email             | Password (mock) |
|-------|-------------------|-----------------|
| Admin | `admin@toy.dev`   | anything        |
| User  | `user@toy.dev`    | anything        |

On real backend, seed this account once on first boot (see **Seeding the
first admin** below). After that, any existing admin can promote any user
to admin from **Admin → Users**, and the dashboard automatically becomes
visible to that user on their next login (role check is centralized in
`AuthContext` + the `/admin` route guard).

---

## ✨ Admin Control System

### Login & role-based access
- JWT-ready login flow (`AuthContext` + `axios` interceptor attaches
  `Authorization: Bearer <token>` automatically).
- `/admin/*` is protected by a guard in `src/routes/admin.tsx`:
  - Not logged in → redirect to `/login`.
  - Logged in but `role !== "admin"` → redirect to `/` with a toast.
- Supports **multiple admins**.

### Dashboard (`/admin`)
- KPI cards: **Total users · Total products · Total orders · Total sales (revenue)**.
- Sales-this-week line chart + top-categories bar chart (recharts).
- Recent orders table.

### Product management
- `/admin/products` — searchable list, edit, delete.
- `/admin/products/add` & `/admin/products/edit/:id` — full form:
  - Name, brand, description / specifications
  - Category, price, MRP (auto-computes discount %), stock, rating, age range
  - **Multiple product images** (front / side / back / top / gallery) with:
    - Multi-select upload
    - Per-image **Replace** & **Delete**
    - Live preview tiles with angle labels

### User management (`/admin/users`)
- List all users.
- **Promote to admin** / **Demote to user** (role toggle).
- **Delete user** (cannot delete yourself).
- Promoted users get dashboard access automatically on next login.

### Order management (`/admin/orders`)
- Filter by status pill: `all / pending / processing / shipped / delivered / cancelled`.
- Inline **status dropdown** + quick-action buttons (mark shipped, mark
  delivered, cancel).
- Inline **payment status** dropdown (`pending / paid / failed`).
- Click 👁 to open a modal with line items, shipping address, and payment summary.

### Categories & Analytics
- `/admin/categories` — CRUD-ready list.
- `/admin/analytics` — revenue trends, category split.

---

## 🗂 Project structure

```
src/
├── assets/             # Generated hero image + static assets
├── components/         # Navbar, Footer, ProductCard, EmptyState, layouts
│   └── ui/             # shadcn primitives
├── context/            # AuthContext, CartContext, WishlistContext
├── routes/             # File-based pages (TanStack Start)
│   ├── __root.tsx
│   ├── index.tsx, shop.tsx, product.$id.tsx, cart.tsx, checkout.tsx, ...
│   └── admin.*         # Admin layout + protected admin pages
├── utils/
│   ├── axios.ts        # JWT-ready axios instance
│   ├── types.ts        # Shared domain types (Product, User, Order, ...)
│   ├── mockData.ts     # Seed data
│   ├── mockApi.ts      # In-memory mock backend (mirrors real REST contract)
│   ├── services.ts     # ⭐ Single integration seam — swap mocks for axios here
│   └── format.ts       # Currency / date helpers
├── styles.css          # Tailwind v4 + design tokens (oklch)
└── router.tsx
```

---

## 🚀 Local setup

```bash
bun install        # or npm / pnpm install
bun dev            # starts the dev server
```

Copy `.env.example` → `.env` and fill in:

```
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## 🔌 Backend integration guide

**Goal:** make every admin action persist to MongoDB and every product image
land in Cloudinary, without changing a single component.

### 1. Replace the service layer

`src/utils/services.ts` is the single integration seam. Today each function
calls `mockApi.*`. To go live, replace each body with an axios call against
your Express server — signatures stay identical.

```ts
// BEFORE (mock)
export const ProductService = {
  list: mockApi.listProducts,
  // ...
};

// AFTER (real)
import api from "./axios";
export const ProductService = {
  list: async (params) => (await api.get("/products", { params })).data,
  get: async (id) => (await api.get(`/products/${id}`)).data,
  create: async (payload) => (await api.post("/products", payload)).data,
  update: async (id, patch) => (await api.put(`/products/${id}`, patch)).data,
  remove: async (id) => (await api.delete(`/products/${id}`)).data,
};
```

Do the same for `AuthService`, `OrderService`, `UserService`,
`CategoryService`, and `UploadService`.

### 2. Image uploads (Multer → Cloudinary)

`UploadService.uploadImage(file)` currently returns a `data:` URL preview.
On the backend, expose:

```
POST /api/upload          (multer.array("images", 10) → Cloudinary)
→ returns { urls: ["https://res.cloudinary.com/.../image1.jpg", ...] }
```

Frontend replacement:

```ts
export const UploadService = {
  async uploadImage(file: File): Promise<string> {
    const fd = new FormData();
    fd.append("images", file);
    const { data } = await api.post("/upload", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.urls[0];
  },
};
```

The product form already calls this per file and stores the returned URLs in
`product.images: string[]`. Render order **= angle order**: `[front, side,
back, top, ...gallery]`.

### 3. Required REST endpoints

| Method | Path                          | Purpose                                       | Auth      |
|--------|-------------------------------|-----------------------------------------------|-----------|
| POST   | `/auth/register`              | Create user                                    | public    |
| POST   | `/auth/login`                 | Returns `{ user, token }` (JWT)                | public    |
| GET    | `/auth/me`                    | Current user (used to refresh role)            | user      |
| GET    | `/products`                   | List with `q, category, minPrice, maxPrice, minRating, sort, page, pageSize` | public |
| GET    | `/products/:id`               | Product detail (id or slug)                    | public    |
| POST   | `/products`                   | Create                                         | **admin** |
| PUT    | `/products/:id`               | Update (price, stock, images, ...)             | **admin** |
| DELETE | `/products/:id`               | Delete                                         | **admin** |
| POST   | `/upload`                     | Multer + Cloudinary, returns image URLs        | **admin** |
| GET    | `/categories`                 | List with `productCount`                       | public    |
| POST/PUT/DELETE `/categories/:id` | CRUD                                       | **admin** |
| GET    | `/orders`                     | All orders                                     | **admin** |
| GET    | `/orders/me`                  | Current user's orders                          | user      |
| POST   | `/orders`                     | Create order (checkout)                        | user      |
| PATCH  | `/orders/:id`                 | Update `status` and/or `paymentStatus`         | **admin** |
| GET    | `/users`                      | List users                                     | **admin** |
| PUT    | `/users/:id`                  | Update user (incl. `role`)                     | **admin** |
| DELETE | `/users/:id`                  | Delete user                                    | **admin** |

### 4. Mongoose schemas (suggested)

```js
// User
{ name, email: { unique: true }, passwordHash, role: { enum: ["user","admin"], default: "user" },
  avatar, phone, addresses: [Address], createdAt }

// Product
{ name, slug: { unique: true }, description, brand, category: { ref: "Category" },
  price, mrp, discount, stock, rating, numReviews,
  images: [String],            // Cloudinary URLs, order = angle
  ageRange, tags: [String], isFeatured, isTrending, createdAt }

// Category
{ name, slug, description, image, color }

// Order
{ user: { ref: "User" }, userName, items: [OrderItem],
  address: Address, paymentMethod: { enum: ["razorpay","cod"] },
  paymentStatus: { enum: ["pending","paid","failed"] },
  status: { enum: ["pending","processing","shipped","delivered","cancelled"] },
  subtotal, shipping, discount, total, razorpayOrderId, razorpayPaymentId, createdAt }
```

### 5. JWT + role-based middleware

```js
// middleware/auth.js
export const requireAuth = (req, res, next) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ message: "No token" });
  try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); }
  catch { res.status(401).json({ message: "Invalid token" }); }
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") return res.status(403).json({ message: "Admin only" });
  next();
};
```

Apply: `router.post("/products", requireAuth, requireAdmin, ctrl.create)`.

The frontend already sends the JWT — see `src/utils/axios.ts`:
```ts
api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem("toytreasure.token");
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});
```

### 6. Seeding the first admin

On backend boot, if no admin exists, create one:

```js
const exists = await User.findOne({ role: "admin" });
if (!exists) {
  await User.create({
    name: "Admin",
    email: process.env.ADMIN_EMAIL,
    passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10),
    role: "admin",
  });
}
```

`.env` on backend:
```
MONGO_URI=mongodb+srv://...
JWT_SECRET=change-me
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
ADMIN_EMAIL=admin@toy.dev
ADMIN_PASSWORD=ChangeMe123!
```

---

## 🧪 Smoke-test the admin (mock mode)

1. Visit `/login`, sign in as `admin@toy.dev`.
2. Open `/admin` — dashboard appears (KPIs + charts).
3. Go to **Products → Add product**, upload 4 images, save.
4. Edit the same product → replace front image, remove a gallery image, save.
5. **Users** → promote `user@toy.dev` to admin → log out → log in as that
   user → dashboard is now visible.
6. **Orders** → change status to `shipped`, then `delivered` via quick
   actions; toggle payment to `paid`.
7. Open an order row 👁 to view full details modal.

Everything you see is the exact contract the backend needs to fulfil.

---

## 📦 Deployment

- Frontend: any static host (Vercel / Netlify / Cloudflare).
- Backend: any Node host (Render / Railway / Fly / VPS).
- Set `VITE_API_BASE_URL` to the deployed API origin before building.

---

## 📝 License

MIT — build something delightful for kids. 🧸
