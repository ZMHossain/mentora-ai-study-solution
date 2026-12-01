import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "mentora_secret_key_123";

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: "Invalid or expired token" });
    }
    req.user = decoded;
    next();
  });
};

export const requireAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId).select("isAdmin");
    if (!user || !user.isAdmin) {
      return res.status(403).json({ error: "Admin access required." });
    }
    next();
  } catch (error) {
    console.error("Admin authorization error:", error);
    res.status(500).json({ error: "Unable to verify admin access." });
  }
};
