const jwt = require("jsonwebtoken");

const SECRET = process.env.JWT_SECRET || "supersecretadminjwtkey";

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const session = jwt.verify(token, SECRET);

    if (session.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }

    req.admin = session;
    next();
  } catch (error) {
    res.status(403).json({ message: "Unauthorized" });
  }
}

module.exports = requireAdmin;
