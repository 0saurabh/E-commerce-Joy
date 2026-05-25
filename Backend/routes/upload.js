const express = require("express");
const { localUpload } = require("../config/localUpload");
const { upload, uploadToCloudinary } = require("../config/cloudinary");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();
const useCloudinary = process.env.USE_CLOUDINARY === "true";

// @desc    Upload multiple product images (local disk by default, Cloudinary optional)
// @route   POST /api/upload
// @access  Private/Admin
router.post(
  "/",
  requireAuth,
  requireAdmin,
  (req, res, next) => {
    const handler = useCloudinary ? upload.array("images", 10) : localUpload.array("images", 10);
    handler(req, res, (err) => (err ? next(err) : next()));
  },
  async (req, res, next) => {
    try {
      if (!req.files || req.files.length === 0) {
        res.status(400);
        throw new Error("Please upload at least one image file");
      }

      let urls;

      if (useCloudinary) {
        const results = await Promise.all(
          req.files.map((file) => uploadToCloudinary(file.buffer, "toytreasure")),
        );
        urls = results.map((r) => r.secure_url);
      } else {
        urls = req.files.map((file) => `/uploads/${file.filename}`);
      }

      res.json({ urls });
    } catch (error) {
      next(error);
    }
  },
);

module.exports = router;
