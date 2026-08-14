function hasBadKey(value) {
  if (!value || typeof value !== "object") return false;

  if (Array.isArray(value)) {
    return value.some(hasBadKey);
  }

  return Object.keys(value).some((key) => {
    if (key.startsWith("$") || key.includes(".")) return true;
    return hasBadKey(value[key]);
  });
}

function cleanReq(req, res, next) {
  if (hasBadKey(req.body) || hasBadKey(req.query) || hasBadKey(req.params)) {
    return res.status(400).json({ message: "Bad request" });
  }

  next();
}

module.exports = cleanReq;
