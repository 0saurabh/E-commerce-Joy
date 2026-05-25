const express = require("express");
const path = require("path");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const { errorHandler } = require("./middleware/error");
const Product = require("./models/Product");
const seedDB = require("./utils/seeder");

// Load Environment Variables
dotenv.config();

// Connect to Database
connectDB().then(async () => {
  // Self-seeding check on database startup
  try {
    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      console.log("No products found in database. Running self-seeder...");
      await seedDB(false); // seed without closing active mongoose connection
    }
  } catch (error) {
    console.error("Self-seeding check failed:", error);
  }
});

const app = express();

// Standard Middlewares
app.use(
  cors({
    origin: ["http://localhost:8080", "http://localhost:5173", "http://127.0.0.1:8080"],
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Welcome / Health check route
app.get("/", (req, res) => {
  res.json({ message: "Welcome to ToyTreasure E-Commerce API!" });
});

app.get("/api", (req, res) => {
  res.json({ message: "ToyTreasure API is active and running." });
});

// Mount Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/products", require("./routes/products"));
app.use("/api/categories", require("./routes/categories"));
app.use("/api/upload", require("./routes/upload"));
app.use("/api/payments", require("./routes/payments"));
app.use("/api/orders", require("./routes/orders"));
app.use("/api/users", require("./routes/users"));

// Global Error Handler Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Stop the other process or change PORT in .env`);
    process.exit(1);
  }
  throw err;
});
