const express = require("express");
const router = express.Router();
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { upload } = require("../utils/upload");
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  addDonation,
} = require("../controllers/eventController");

router.get("/", getEvents);
router.get("/:id", getEventById);
router.post(
  "/",
  requireAuth,
  requireAdmin,
  upload.array("media", 10),
  createEvent
);
router.put(
  "/:id",
  requireAuth,
  requireAdmin,
  upload.array("media", 10),
  updateEvent
);
router.delete("/:id", requireAuth, requireAdmin, deleteEvent);
router.post("/:eventId/donations", requireAuth, requireAdmin, addDonation);

module.exports = router;
