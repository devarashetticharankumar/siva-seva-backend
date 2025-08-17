const express = require("express");
const router = express.Router();
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { getUser, getUsers, getMe } = require("../controllers/userController");

router.get("/me", requireAuth, getMe);
router.get("/:id", requireAuth, getUser);
router.get("/", requireAuth, requireAdmin, getUsers);

module.exports = router;
