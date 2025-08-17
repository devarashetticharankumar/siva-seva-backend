// const mongoose = require("mongoose");

// const MediaSchema = new mongoose.Schema(
//   {
//     url: { type: String, required: true },
//     type: { type: String, enum: ["image", "video"], default: "image" },
//   },
//   { _id: false }
// );

// const EventSchema = new mongoose.Schema({
//   title: { type: String, required: true, trim: true },
//   description: { type: String, required: true },
//   date: { type: Date, required: true },
//   location: { type: String },
//   media: { type: [MediaSchema], default: [] },
//   visibility: { type: String, enum: ["public", "private"], default: "public" },
//   createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
//   createdAt: { type: Date, default: Date.now },
//   updatedAt: { type: Date, default: Date.now },
// });

// EventSchema.pre("save", function (next) {
//   this.updatedAt = Date.now();
//   next();
// });

// module.exports = mongoose.model("Event", EventSchema);

const mongoose = require("mongoose");

const MediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    type: { type: String, enum: ["image", "video"], default: "image" },
  },
  { _id: false }
);

const DonationSchema = new mongoose.Schema(
  {
    donorName: { type: String, required: true },
    donationType: { type: String, required: true }, // money, annadhanam, etc.
    amount: { type: Number },
    description: { type: String },
    donatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const EventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  date: { type: Date, required: true },
  location: { type: String },
  media: { type: [MediaSchema], default: [] },
  visibility: { type: String, enum: ["public", "private"], default: "public" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  donations: { type: [DonationSchema], default: [] },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

EventSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("Event", EventSchema);
