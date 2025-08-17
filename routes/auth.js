// const express = require("express");
// const router = express.Router();
// const bcrypt = require("bcryptjs");
// const jwt = require("jsonwebtoken");
// const User = require("../models/User");

// // Register admin (one-time setup)
// router.post("/register", async (req, res) => {
//   try {
//     const { email, password } = req.body;
//     const hashedPassword = await bcrypt.hash(password, 10);
//     const user = new User({ email, password: hashedPassword, role: "admin" });
//     await user.save();
//     res.status(201).json({ message: "Admin registered successfully" });
//   } catch (error) {
//     console.error("Register error:", error);
//     res.status(500).json({ error: "Failed to register admin" });
//   }
// });

// // Login admin
// router.post("/login", async (req, res) => {
//   try {
//     const { email, password } = req.body;
//     const user = await User.findOne({ email });
//     if (!user || user.role !== "admin") {
//       return res.status(401).json({ error: "Invalid credentials" });
//     }
//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) {
//       return res.status(401).json({ error: "Invalid credentials" });
//     }
//     const token = jwt.sign(
//       { id: user._id, role: user.role },
//       process.env.JWT_SECRET,
//       { expiresIn: "1h" }
//     );
//     res.json({ token });
//   } catch (error) {
//     console.error("Login error:", error);
//     res.status(500).json({ error: "Failed to login" });
//   }
// });

// module.exports = router;

const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authController");

router.post("/register", register);
router.post("/login", login);

module.exports = router;
