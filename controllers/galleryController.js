const Gallery = require("../models/Gallery");
const { uploadFile } = require("../utils/upload");

exports.getGalleryItems = async (req, res) => {
  try {
    const { page = 1, limit = 24 } = req.query;
    const items = await Gallery.find()
      .populate("eventRef", "title")
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });
    const total = await Gallery.countDocuments();

    res.json({ items, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.createGalleryItem = async (req, res) => {
  try {
    const { title, eventId } = req.body;
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "At least one file is required" });
    }

    const uploads = await Promise.all(req.files.map(uploadFile));
    const galleryItems = uploads.map((upload) => ({
      title: title ? sanitizeHtml(title) : undefined,
      url: upload.url,
      type: upload.type,
      eventRef: eventId || null,
    }));

    const savedItems = await Gallery.insertMany(galleryItems);
    res.status(201).json(savedItems);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to upload gallery item", error: err.message });
  }
};

exports.deleteGalleryItem = async (req, res) => {
  try {
    const item = await Gallery.findById(req.params.id);
    if (!item)
      return res.status(404).json({ message: "Gallery item not found" });
    await Gallery.deleteOne({ _id: req.params.id });
    res.json({ message: "Gallery item deleted" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to delete gallery item", error: err.message });
  }
};
