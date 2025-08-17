// const jwt = require("jsonwebtoken");

// const authMiddleware = (roles = []) => {
//   return (req, res, next) => {
//     const token = req.header("Authorization")?.replace("Bearer ", "");
//     if (!token) {
//       return res.status(401).json({ error: "No token provided" });
//     }
//     try {
//       const decoded = jwt.verify(token, process.env.JWT_SECRET);
//       if (roles.length && !roles.includes(decoded.role)) {
//         return res.status(403).json({ error: "Access denied" });
//       }
//       req.user = decoded;
//       next();
//     } catch (error) {
//       res.status(401).json({ error: "Invalid token" });
//     }
//   };
// };

// module.exports = authMiddleware;

const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = {
  requireAuth: async (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Unauthorized" });
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(payload.id).select("-password");
      next();
    } catch (err) {
      res.status(401).json({ message: "Invalid token" });
    }
  },
  requireAdmin: (req, res, next) => {
    if (req.user?.role !== "admin")
      return res.status(403).json({ message: "Forbidden" });
    next();
  },
};
