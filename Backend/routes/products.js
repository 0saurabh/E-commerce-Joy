const express = require("express");
const Product = require("../models/Product");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// @desc    List products with filters & pagination
// @route   GET /api/products
// @access  Public
router.get("/", async (req, res, next) => {
  try {
    const { q, category, minPrice, maxPrice, minRating, sort, page, pageSize } = req.query;

    const queryObj = {};

    // Search query
    if (q) {
      queryObj.$or = [
        { name: { $regex: q, $options: "i" } },
        { brand: { $regex: q, $options: "i" } },
        { category: { $regex: q, $options: "i" } },
      ];
    }

    // Category filter
    if (category && category !== "all") {
      queryObj.category = category;
    }

    // Price filters
    if (minPrice !== undefined || maxPrice !== undefined) {
      queryObj.price = {};
      if (minPrice !== undefined && minPrice !== "") {
        queryObj.price.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && maxPrice !== "") {
        queryObj.price.$lte = Number(maxPrice);
      }
    }

    // Rating filter
    if (minRating !== undefined && minRating !== "") {
      queryObj.rating = { $gte: Number(minRating) };
    }

    // Sorting
    let sortOption = { createdAt: -1 };
    if (sort === "price-asc") {
      sortOption = { price: 1 };
    } else if (sort === "price-desc") {
      sortOption = { price: -1 };
    } else if (sort === "rating") {
      sortOption = { rating: -1 };
    }

    // Pagination
    const pageNum = Number(page) || 1;
    const limitNum = Number(pageSize) || 12;
    const skipNum = (pageNum - 1) * limitNum;

    // Execute queries
    const total = await Product.countDocuments(queryObj);
    const items = await Product.find(queryObj)
      .sort(sortOption)
      .skip(skipNum)
      .limit(limitNum);

    res.json({
      items,
      total,
      page: pageNum,
      pageSize: limitNum,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get a single product by ID or slug
// @route   GET /api/products/:id
// @access  Public
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    let product;
    // Check if ID is a valid MongoDB ObjectId
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(id);
    }

    // If not found by ID or not an ObjectId, query by slug
    if (!product) {
      product = await Product.findOne({ slug: id });
    }

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
router.post("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const {
      name,
      slug,
      description,
      specifications,
      price,
      mrp,
      discount,
      rating,
      numReviews,
      stock,
      images,
      category,
      ageRange,
      brand,
      isFeatured,
      isTrending,
      tags,
    } = req.body;

    const product = new Product({
      name,
      slug,
      description,
      specifications,
      price,
      mrp,
      discount,
      rating,
      numReviews,
      stock,
      images,
      category,
      ageRange,
      brand,
      isFeatured,
      isTrending,
      tags,
    });
    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    next(error);
  }
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
router.put("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    let product = await Product.findById(id);

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    // Update fields
    Object.assign(product, req.body);
    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error) {
    next(error);
  }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
router.delete("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    await Product.findByIdAndDelete(id);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
