const mongoose = require("mongoose");

const mediaSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  s3Url: { type: String, required: true },
  type: { type: String, enum: ["image", "video"], required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event",
    required: true,
  },
  uploadedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Media", mediaSchema);
