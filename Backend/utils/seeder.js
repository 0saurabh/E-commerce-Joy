const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Category = require("../models/Category");
const Product = require("../models/Product");
const Order = require("../models/Order");

// Load env variables
dotenv.config();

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

const categoriesData = [
  { name: "Plush & Soft Toys", slug: "plush", description: "Cuddly companions for every age.", color: "blush", image: "https://images.unsplash.com/photo-1599623560574-39d485900c95?w=600&q=80" },
  { name: "Building Blocks", slug: "blocks", description: "Build, create, imagine.", color: "sky", image: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&q=80" },
  { name: "Educational", slug: "educational", description: "Learn while playing.", color: "mint", image: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=600&q=80" },
  { name: "Outdoor & Sports", slug: "outdoor", description: "Run, jump, explore.", color: "sunny", image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&q=80" },
  { name: "Dolls & Figures", slug: "dolls", description: "Imaginary worlds await.", color: "blush", image: "https://images.unsplash.com/photo-1558877385-81a1c7e67d72?w=600&q=80" },
  { name: "Vehicles & RC", slug: "vehicles", description: "Cars, trucks and remote control.", color: "sky", image: "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=600&q=80" },
  { name: "Puzzles & Games", slug: "puzzles", description: "Brain-boosting fun.", color: "mint", image: "https://images.unsplash.com/photo-1611996575749-79a3a250f948?w=600&q=80" },
  { name: "Arts & Crafts", slug: "arts", description: "Create something beautiful.", color: "sunny", image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&q=80" },
];

const getProductsData = () => [
  { name: "Cuddly Bunny Plush", category: "plush", price: 599, mrp: 999, image: IMG.bear, rating: 4.7, stock: 24, ageRange: "0-3 yrs", brand: "SoftPaws", isFeatured: true, isTrending: true },
  { name: "Rainbow Stacker", category: "educational", price: 449, mrp: 699, image: IMG.abacus, rating: 4.8, stock: 18, ageRange: "1-3 yrs", brand: "PlayWise", isFeatured: true },
  { name: "Galactic Rocket", category: "vehicles", price: 1299, mrp: 1799, image: IMG.rocket, rating: 4.6, stock: 12, ageRange: "4-8 yrs", brand: "Skybound", isTrending: true },
  { name: "100-Pc Building Blocks", category: "blocks", price: 899, mrp: 1499, image: IMG.blocks, rating: 4.9, stock: 30, ageRange: "3-8 yrs", brand: "BrickJoy", isFeatured: true, isTrending: true },
  { name: "Unicorn Princess Doll", category: "dolls", price: 749, mrp: 1099, image: IMG.unicorn, rating: 4.5, stock: 22, ageRange: "3-7 yrs", brand: "DreamLand" },
  { name: "Wooden Puzzle Set", category: "puzzles", price: 349, mrp: 599, image: IMG.puzzle, rating: 4.4, stock: 40, ageRange: "2-5 yrs", brand: "WoodWise" },
  { name: "Art & Craft Studio", category: "arts", price: 1099, mrp: 1499, image: IMG.craft, rating: 4.7, stock: 15, ageRange: "5+ yrs", brand: "CraftyKids", isFeatured: true },
  { name: "Bouncy Football", category: "outdoor", price: 299, mrp: 499, image: IMG.ball, rating: 4.3, stock: 50, ageRange: "5+ yrs", brand: "PlayPro" },
  { name: "Friendly Teddy XL", category: "plush", price: 1199, mrp: 1799, image: IMG.bear, rating: 4.8, stock: 10, ageRange: "0+ yrs", brand: "SoftPaws", isTrending: true },
  { name: "Speedster RC Car", category: "vehicles", price: 1899, mrp: 2499, image: IMG.car, rating: 4.6, stock: 9, ageRange: "6+ yrs", brand: "Skybound", isFeatured: true },
  { name: "Friendly Dino Figure", category: "dolls", price: 499, mrp: 799, image: IMG.dino, rating: 4.2, stock: 33, ageRange: "3+ yrs", brand: "DreamLand" },
  { name: "Mini Quadcopter Drone", category: "vehicles", price: 2499, mrp: 3299, image: IMG.drone, rating: 4.5, stock: 7, ageRange: "8+ yrs", brand: "Skybound", isTrending: true },
  { name: "ABC Learning Cubes", category: "educational", price: 399, mrp: 599, image: IMG.blocks, rating: 4.6, stock: 28, ageRange: "2-5 yrs", brand: "PlayWise" },
  { name: "Jumbo Coloring Kit", category: "arts", price: 549, mrp: 899, image: IMG.craft, rating: 4.4, stock: 21, ageRange: "4+ yrs", brand: "CraftyKids" },
  { name: "Magnetic Maze Puzzle", category: "puzzles", price: 699, mrp: 999, image: IMG.puzzle, rating: 4.7, stock: 14, ageRange: "4+ yrs", brand: "WoodWise", isFeatured: true },
  { name: "Skipping Rope Pack", category: "outdoor", price: 199, mrp: 349, image: IMG.ball, rating: 4.1, stock: 60, ageRange: "6+ yrs", brand: "PlayPro" },
];

const seedDB = async (autoClose = true) => {
  try {
    console.log("Seeding database...");
    
    // Connect to database if not already connected
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/toytreasure");
    }

    // Clear existing data
    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();
    await Order.deleteMany();

    console.log("Database cleared.");

    // 1. Seed Categories
    const seededCategories = await Category.insertMany(categoriesData);
    console.log(`Seeded ${seededCategories.length} categories.`);

    // 2. Seed Users
    const salt = await bcrypt.genSalt(10);
    const standardPassword = "ChangeMe123!";
    const hashedPassword = await bcrypt.hash(standardPassword, salt);

    const usersData = [
      { name: "Demo User", email: "user@toy.dev", password: hashedPassword, role: "user" },
      { name: "Admin Aria", email: "admin@toy.dev", password: hashedPassword, role: "admin" },
      { name: "Riya Sharma", email: "riya@toy.dev", password: hashedPassword, role: "user" },
      { name: "Aarav Mehta", email: "aarav@toy.dev", password: hashedPassword, role: "user" },
    ];

    const seededUsers = await User.insertMany(usersData);
    console.log(`Seeded ${seededUsers.length} users. Standard password for all: ChangeMe123!`);

    // 3. Seed Products
    const productsData = getProductsData().map((p) => {
      const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      return {
        ...p,
        slug,
        description: "Lovingly crafted, premium quality and built to spark joy. Safe materials, vibrant colours and endless playtime adventures await.",
        images: [p.image, p.image, p.image], // Order angle images [front, side, back]
        numReviews: Math.round(20 + (Math.random() * 200)),
      };
    });

    const seededProducts = await Product.insertMany(productsData);
    console.log(`Seeded ${seededProducts.length} products.`);

    // 4. Seed Orders (with verified relations)
    const demoUser = seededUsers.find((u) => u.email === "user@toy.dev");
    const riyaUser = seededUsers.find((u) => u.email === "riya@toy.dev");
    const aaravUser = seededUsers.find((u) => u.email === "aarav@toy.dev");

    const bunnyProduct = seededProducts.find((p) => p.name === "Cuddly Bunny Plush");
    const blocksProduct = seededProducts.find((p) => p.name === "100-Pc Building Blocks");
    const carProduct = seededProducts.find((p) => p.name === "Speedster RC Car");
    const droneProduct = seededProducts.find((p) => p.name === "Mini Quadcopter Drone");

    const ordersData = [
      {
        userId: demoUser._id,
        userName: demoUser.name,
        items: [
          { productId: bunnyProduct._id.toString(), name: bunnyProduct.name, price: bunnyProduct.price, image: bunnyProduct.images[0], quantity: 1 },
          { productId: blocksProduct._id.toString(), name: blocksProduct.name, price: blocksProduct.price, image: blocksProduct.images[0], quantity: 2 },
        ],
        address: { fullName: "Demo User", phone: "9999999999", line1: "12 Sunshine Lane", city: "Mumbai", state: "MH", pincode: "400001", country: "India" },
        paymentMethod: "razorpay",
        paymentStatus: "paid",
        status: "delivered",
        subtotal: 2397, shipping: 0, discount: 0, total: 2397,
        razorpayOrderId: "order_mock101",
        razorpayPaymentId: "pay_mock101",
      },
      {
        userId: riyaUser._id,
        userName: riyaUser.name,
        items: [
          { productId: carProduct._id.toString(), name: carProduct.name, price: carProduct.price, image: carProduct.images[0], quantity: 1 },
        ],
        address: { fullName: "Riya Sharma", phone: "9876543210", line1: "5 Park Road", city: "Pune", state: "MH", pincode: "411001", country: "India" },
        paymentMethod: "cod",
        paymentStatus: "pending",
        status: "processing",
        subtotal: 1899, shipping: 49, discount: 0, total: 1948,
      },
      {
        userId: aaravUser._id,
        userName: aaravUser.name,
        items: [
          { productId: droneProduct._id.toString(), name: droneProduct.name, price: droneProduct.price, image: droneProduct.images[0], quantity: 1 },
        ],
        address: { fullName: "Aarav Mehta", phone: "9123456780", line1: "21 Lake View", city: "Bengaluru", state: "KA", pincode: "560001", country: "India" },
        paymentMethod: "razorpay",
        paymentStatus: "paid",
        status: "shipped",
        subtotal: 2499, shipping: 0, discount: 200, total: 2299,
        razorpayOrderId: "order_mock102",
        razorpayPaymentId: "pay_mock102",
      },
    ];

    const seededOrders = await Order.insertMany(ordersData);
    console.log(`Seeded ${seededOrders.length} orders successfully.`);

    console.log("Database seeded successfully! 🎉");
    
    if (autoClose) {
      mongoose.connection.close();
      console.log("Database connection closed.");
    }
  } catch (error) {
    console.error("Error seeding database:", error);
    if (autoClose) {
      process.exit(1);
    }
  }
};

// Check if run directly from CLI
if (require.main === module) {
  seedDB();
}

module.exports = seedDB;
