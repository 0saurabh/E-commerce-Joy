const express = require("express");
const Category = require("../models/Category");
const Product = require("../models/Product");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// @desc    Get all categories with product counts
// @route   GET /api/categories
// @access  Public
router.get("/", async (req, res, next) => {
  try {
    const categories = await Category.find({});
    
    // Calculate productCount for each category dynamically
    const categoriesWithCount = await Promise.all(
      categories.map(async (category) => {
        const productCount = await Product.countDocuments({
          category: category.slug,
        });
        return {
          ...category.toObject(),
          productCount,
        };
      })
    );

    res.json(categoriesWithCount);
  } catch (error) {
    next(error);
  }
});

// @desc    Create a category
// @route   POST /api/categories
// @access  Private/Admin
router.post("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { name, description, image, color } = req.body;

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    const categoryExists = await Category.findOne({ slug });
    if (categoryExists) {
      res.status(400);
      throw new Error("Category already exists");
    }

    const category = await Category.create({
      name,
      slug,
      description,
      image,
      color,
    });

    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
});

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private/Admin
router.put("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const category = await Category.findById(id);

    if (!category) {
      res.status(404);
      throw new Error("Category not found");
    }

    if (req.body.name) {
      req.body.slug = req.body.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
    }

    Object.assign(category, req.body);
    const updatedCategory = await category.save();

    res.json(updatedCategory);
  } catch (error) {
    next(error);
  }
});

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
router.delete("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const category = await Category.findById(id);

    if (!category) {
      res.status(404);
      throw new Error("Category not found");
    }

    await Category.findByIdAndDelete(id);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
