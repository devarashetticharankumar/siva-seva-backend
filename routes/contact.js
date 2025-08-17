const express = require("express");
const router = express.Router();
const { requireAuth, requireAdmin } = require("../middleware/auth");
const {
  createContact,
  getContacts,
} = require("../controllers/contactController");

router.post("/", createContact);
router.get("/", requireAuth, requireAdmin, getContacts);

module.exports = router;
