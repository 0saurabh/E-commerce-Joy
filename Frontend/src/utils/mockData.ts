import type { Category, Order, Product, User } from "./types";

export const categories: Category[] = [
  { _id: "c1", name: "Plush & Soft Toys", slug: "plush", description: "Cuddly companions for every age.", color: "blush", image: "https://images.unsplash.com/photo-1599623560574-39d485900c95?w=600&q=80" },
  { _id: "c2", name: "Building Blocks", slug: "blocks", description: "Build, create, imagine.", color: "sky", image: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&q=80" },
  { _id: "c3", name: "Educational", slug: "educational", description: "Learn while playing.", color: "mint", image: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=600&q=80" },
  { _id: "c4", name: "Outdoor & Sports", slug: "outdoor", description: "Run, jump, explore.", color: "sunny", image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&q=80" },
  { _id: "c5", name: "Dolls & Figures", slug: "dolls", description: "Imaginary worlds await.", color: "blush", image: "https://images.unsplash.com/photo-1558877385-81a1c7e67d72?w=600&q=80" },
  { _id: "c6", name: "Vehicles & RC", slug: "vehicles", description: "Cars, trucks and remote control.", color: "sky", image: "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=600&q=80" },
  { _id: "c7", name: "Puzzles & Games", slug: "puzzles", description: "Brain-boosting fun.", color: "mint", image: "https://images.unsplash.com/photo-1611996575749-79a3a250f948?w=600&q=80" },
  { _id: "c8", name: "Arts & Crafts", slug: "arts", description: "Create something beautiful.", color: "sunny", image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&q=80" },
];

const IMG = {
  bear: "https://images.unsplash.com/photo-1559454403-b8fb88521f99?w=800&q=80",
  blocks: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=800&q=80",
  rocket: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=800&q=80",
  doll: "https://images.unsplash.com/photo-1558877385-81a1c7e67d72?w=800&q=80",
  car: "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=800&q=80",
  puzzle: "https://images.unsplash.com/photo-1611996575749-79a3a250f948?w=800&q=80",
  craft: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&q=80",
  ball: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800&q=80",
  abacus: "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=800&q=80",
  unicorn: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&q=80",
  dino: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&q=80",
  drone: "https://images.unsplash.com/photo-1473445361085-b9a07f55608b?w=800&q=80",
};

function p(
  id: number,
  name: string,
  category: string,
  price: number,
  mrp: number,
  image: string,
  rating: number,
  stock: number,
  age: string,
  brand: string,
  extras: Partial<Product> = {},
): Product {
  return {
    _id: `p${id}`,
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    description:
      "Lovingly crafted, premium quality and built to spark joy. Safe materials, vibrant colours and endless playtime adventures await.",
    price,
    mrp,
    discount: Math.round(((mrp - price) / mrp) * 100),
    rating,
    numReviews: 20 + ((id * 7) % 200),
    stock,
    images: [image, image, image],
    category,
    ageRange: age,
    brand,
    createdAt: new Date(Date.now() - id * 86400000).toISOString(),
    ...extras,
  };
}

export const products: Product[] = [
  p(1, "Cuddly Bunny Plush", "plush", 599, 999, IMG.bear, 4.7, 24, "0-3 yrs", "SoftPaws", { isFeatured: true, isTrending: true }),
  p(2, "Rainbow Stacker", "educational", 449, 699, IMG.abacus, 4.8, 18, "1-3 yrs", "PlayWise", { isFeatured: true }),
  p(3, "Galactic Rocket", "vehicles", 1299, 1799, IMG.rocket, 4.6, 12, "4-8 yrs", "Skybound", { isTrending: true }),
  p(4, "100-Pc Building Blocks", "blocks", 899, 1499, IMG.blocks, 4.9, 30, "3-8 yrs", "BrickJoy", { isFeatured: true, isTrending: true }),
  p(5, "Unicorn Princess Doll", "dolls", 749, 1099, IMG.unicorn, 4.5, 22, "3-7 yrs", "DreamLand" ),
  p(6, "Wooden Puzzle Set", "puzzles", 349, 599, IMG.puzzle, 4.4, 40, "2-5 yrs", "WoodWise" ),
  p(7, "Art & Craft Studio", "arts", 1099, 1499, IMG.craft, 4.7, 15, "5+ yrs", "CraftyKids", { isFeatured: true }),
  p(8, "Bouncy Football", "outdoor", 299, 499, IMG.ball, 4.3, 50, "5+ yrs", "PlayPro"),
  p(9, "Friendly Teddy XL", "plush", 1199, 1799, IMG.bear, 4.8, 10, "0+ yrs", "SoftPaws", { isTrending: true }),
  p(10, "Speedster RC Car", "vehicles", 1899, 2499, IMG.car, 4.6, 9, "6+ yrs", "Skybound", { isFeatured: true }),
  p(11, "Friendly Dino Figure", "dolls", 499, 799, IMG.dino, 4.2, 33, "3+ yrs", "DreamLand"),
  p(12, "Mini Quadcopter Drone", "vehicles", 2499, 3299, IMG.drone, 4.5, 7, "8+ yrs", "Skybound", { isTrending: true }),
  p(13, "ABC Learning Cubes", "educational", 399, 599, IMG.blocks, 4.6, 28, "2-5 yrs", "PlayWise"),
  p(14, "Jumbo Coloring Kit", "arts", 549, 899, IMG.craft, 4.4, 21, "4+ yrs", "CraftyKids"),
  p(15, "Magnetic Maze Puzzle", "puzzles", 699, 999, IMG.puzzle, 4.7, 14, "4+ yrs", "WoodWise", { isFeatured: true }),
  p(16, "Skipping Rope Pack", "outdoor", 199, 349, IMG.ball, 4.1, 60, "6+ yrs", "PlayPro"),
];

export const users: User[] = [
  { _id: "u1", name: "Demo User", email: "user@toy.dev", role: "user", createdAt: new Date().toISOString() },
  { _id: "u2", name: "Admin Aria", email: "admin@toy.dev", role: "admin", createdAt: new Date().toISOString() },
  { _id: "u3", name: "Riya Sharma", email: "riya@toy.dev", role: "user", createdAt: new Date().toISOString() },
  { _id: "u4", name: "Aarav Mehta", email: "aarav@toy.dev", role: "user", createdAt: new Date().toISOString() },
];

export const orders: Order[] = [
  {
    _id: "o1001",
    userId: "u1",
    userName: "Demo User",
    items: [
      { productId: "p1", name: "Cuddly Bunny Plush", price: 599, image: IMG.bear, quantity: 1, stock: 24 },
      { productId: "p4", name: "100-Pc Building Blocks", price: 899, image: IMG.blocks, quantity: 2, stock: 30 },
    ],
    address: { fullName: "Demo User", phone: "9999999999", line1: "12 Sunshine Lane", city: "Mumbai", state: "MH", pincode: "400001", country: "India" },
    paymentMethod: "razorpay",
    paymentStatus: "paid",
    status: "delivered",
    subtotal: 2397, shipping: 0, discount: 0, total: 2397,
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    _id: "o1002",
    userId: "u3",
    userName: "Riya Sharma",
    items: [{ productId: "p10", name: "Speedster RC Car", price: 1899, image: IMG.car, quantity: 1, stock: 9 }],
    address: { fullName: "Riya Sharma", phone: "9876543210", line1: "5 Park Road", city: "Pune", state: "MH", pincode: "411001", country: "India" },
    paymentMethod: "cod",
    paymentStatus: "pending",
    status: "processing",
    subtotal: 1899, shipping: 49, discount: 0, total: 1948,
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    _id: "o1003",
    userId: "u4",
    userName: "Aarav Mehta",
    items: [{ productId: "p12", name: "Mini Quadcopter Drone", price: 2499, image: IMG.drone, quantity: 1, stock: 7 }],
    address: { fullName: "Aarav Mehta", phone: "9123456780", line1: "21 Lake View", city: "Bengaluru", state: "KA", pincode: "560001", country: "India" },
    paymentMethod: "razorpay",
    paymentStatus: "paid",
    status: "shipped",
    subtotal: 2499, shipping: 0, discount: 200, total: 2299,
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
];
