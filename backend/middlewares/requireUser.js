const jwt = require("jsonwebtoken");

const SECRET = process.env.JWT_SECRET || "supersecretadminjwtkey";

function requireUser(req, res, next) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";

  if (!token) {
    return res.status(401).json({ message: "Login required" });
  }

  try {
    const user = jwt.verify(token, SECRET);

    if (user.role !== "voter") {
      return res.status(403).json({ message: "Voter access only" });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(403).json({ message: "Invalid session" });
  }
}

module.exports = requireUser;
