// const Event = require("../models/Event");
// const Gallery = require("../models/Gallery");
// const sanitizeHtml = require("sanitize-html");
// const { uploadFile } = require("../utils/upload");

// exports.getEvents = async (req, res) => {
//   try {
//     const { upcoming, page = 1, limit = 12, search } = req.query;
//     const query = {};
//     if (upcoming === "true") query.date = { $gte: new Date() };
//     if (upcoming === "false") query.date = { $lt: new Date() };
//     if (search) query.title = { $regex: search, $options: "i" };
//     if (req.user?.role !== "admin") query.visibility = "public";

//     const events = await Event.find(query)
//       .populate("createdBy", "name")
//       .skip((page - 1) * limit)
//       .limit(parseInt(limit))
//       .sort({ date: -1 });
//     const total = await Event.countDocuments(query);

//     res.json({ events, total, page: parseInt(page), limit: parseInt(limit) });
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// };

// exports.getEventById = async (req, res) => {
//   try {
//     const event = await Event.findById(req.params.id).populate(
//       "createdBy",
//       "name"
//     );
//     if (
//       !event ||
//       (event.visibility === "private" && req.user?.role !== "admin")
//     ) {
//       return res
//         .status(404)
//         .json({ message: "Event not found or access denied" });
//     }
//     res.json(event);
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// };

// exports.createEvent = async (req, res) => {
//   try {
//     const { title, description, date, location, visibility } = req.body;
//     if (!title || !date)
//       return res.status(400).json({ message: "Title and date are required" });

//     const sanitizedDescription = sanitizeHtml(description);
//     const event = new Event({
//       title: sanitizeHtml(title),
//       description: sanitizedDescription,
//       date,
//       location: sanitizeHtml(location),
//       visibility,
//       createdBy: req.user._id,
//       media: [],
//     });

//     if (req.files) {
//       const uploads = await Promise.all(req.files.map(uploadFile));
//       event.media = uploads;
//       for (const upload of uploads) {
//         await new Gallery({
//           title: title,
//           url: upload.url,
//           type: upload.type,
//           eventRef: event._id,
//         }).save();
//       }
//     }

//     await event.save();
//     res.status(201).json(event);
//   } catch (err) {
//     res
//       .status(500)
//       .json({ message: "Failed to create event", error: err.message });
//   }
// };

// exports.updateEvent = async (req, res) => {
//   try {
//     const { title, description, date, location, visibility } = req.body;
//     const event = await Event.findById(req.params.id);
//     if (!event || event.createdBy.toString() !== req.user._id.toString()) {
//       return res.status(403).json({ message: "Unauthorized" });
//     }

//     event.title = title ? sanitizeHtml(title) : event.title;
//     event.description = description
//       ? sanitizeHtml(description)
//       : event.description;
//     event.date = date || event.date;
//     event.location = location ? sanitizeHtml(location) : event.location;
//     event.visibility = visibility || event.visibility;

//     if (req.files) {
//       const uploads = await Promise.all(req.files.map(uploadFile));
//       event.media.push(...uploads);
//       for (const upload of uploads) {
//         await new Gallery({
//           title: event.title,
//           url: upload.url,
//           type: upload.type,
//           eventRef: event._id,
//         }).save();
//       }
//     }

//     await event.save();
//     res.json(event);
//   } catch (err) {
//     res
//       .status(500)
//       .json({ message: "Failed to update event", error: err.message });
//   }
// };

// exports.deleteEvent = async (req, res) => {
//   try {
//     const event = await Event.findById(req.params.id);
//     if (!event || event.createdBy.toString() !== req.user._id.toString()) {
//       return res.status(403).json({ message: "Unauthorized" });
//     }
//     await Event.deleteOne({ _id: req.params.id });
//     await Gallery.deleteMany({ eventRef: req.params.id });
//     res.json({ message: "Event deleted" });
//   } catch (err) {
//     res
//       .status(500)
//       .json({ message: "Failed to delete event", error: err.message });
//   }
// };

const Event = require("../models/Event");
const Gallery = require("../models/Gallery");
const sanitizeHtml = require("sanitize-html");
const { uploadFile } = require("../utils/upload");

// Get paginated events with search and filter
exports.getEvents = async (req, res) => {
  try {
    const { upcoming, page = 1, limit = 12, search } = req.query;
    const query = {};
    if (upcoming === "true") query.date = { $gte: new Date() };
    if (upcoming === "false") query.date = { $lt: new Date() };
    if (search) query.title = { $regex: search, $options: "i" };
    if (req.user?.role !== "admin") query.visibility = "public";

    const events = await Event.find(query)
      .populate("createdBy", "name")
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ date: -1 });
    const total = await Event.countDocuments(query);

    res.json({ events, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get single event by ID (includes donations)
exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate(
      "createdBy",
      "name"
    );
    if (
      !event ||
      (event.visibility === "private" && req.user?.role !== "admin")
    ) {
      return res
        .status(404)
        .json({ message: "Event not found or access denied" });
    }
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Create new event
exports.createEvent = async (req, res) => {
  try {
    const { title, description, date, location, visibility } = req.body;
    if (!title || !date)
      return res.status(400).json({ message: "Title and date are required" });

    const sanitizedDescription = sanitizeHtml(description);
    const event = new Event({
      title: sanitizeHtml(title),
      description: sanitizedDescription,
      date,
      location: sanitizeHtml(location),
      visibility,
      createdBy: req.user._id,
      media: [],
    });

    if (req.files) {
      const uploads = await Promise.all(req.files.map(uploadFile));
      event.media = uploads;
      for (const upload of uploads) {
        await new Gallery({
          title: title,
          url: upload.url,
          type: upload.type,
          eventRef: event._id,
        }).save();
      }
    }

    await event.save();
    res.status(201).json(event);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to create event", error: err.message });
  }
};

// Update existing event
exports.updateEvent = async (req, res) => {
  try {
    const { title, description, date, location, visibility } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event || event.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    event.title = title ? sanitizeHtml(title) : event.title;
    event.description = description
      ? sanitizeHtml(description)
      : event.description;
    event.date = date || event.date;
    event.location = location ? sanitizeHtml(location) : event.location;
    event.visibility = visibility || event.visibility;

    if (req.files) {
      const uploads = await Promise.all(req.files.map(uploadFile));
      event.media.push(...uploads);
      for (const upload of uploads) {
        await new Gallery({
          title: event.title,
          url: upload.url,
          type: upload.type,
          eventRef: event._id,
        }).save();
      }
    }

    await event.save();
    res.json(event);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to update event", error: err.message });
  }
};

// Delete event
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event || event.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    await Event.deleteOne({ _id: req.params.id });
    await Gallery.deleteMany({ eventRef: req.params.id });
    res.json({ message: "Event deleted" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to delete event", error: err.message });
  }
};

// Add a donation to an event
exports.addDonation = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { donorName, donationType, amount, description } = req.body;

    if (!donorName || !donationType) {
      return res
        .status(400)
        .json({ message: "Donor name and donation type are required." });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found." });
    }

    event.donations.push({
      donorName,
      donationType,
      amount,
      description,
      donatedAt: new Date(),
    });

    await event.save();

    res.status(201).json({
      message: "Donation added successfully.",
      donations: event.donations,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
