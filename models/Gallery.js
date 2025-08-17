const mongoose = require("mongoose");

const GallerySchema = new mongoose.Schema({
  title: { type: String },
  url: { type: String, required: true },
  type: { type: String, enum: ["image", "video"], default: "image" },
  eventRef: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event",
    default: null,
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Gallery", GallerySchema);
