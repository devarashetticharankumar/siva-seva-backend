const express = require("express");
const router = express.Router();
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { upload } = require("../utils/upload");
const {
  getGalleryItems,
  createGalleryItem,
  deleteGalleryItem,
} = require("../controllers/galleryController");

router.get("/", getGalleryItems);
router.post(
  "/",
  requireAuth,
  requireAdmin,
  upload.array("media", 10),
  createGalleryItem
);
router.delete("/:id", requireAuth, requireAdmin, deleteGalleryItem);

module.exports = router;
