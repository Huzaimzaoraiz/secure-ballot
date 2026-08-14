const { body, validationResult } = require("express-validator");

function stopOnError(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array(),
    });
  }

  next();
}

const register = [
  body("displayName").trim().isLength({ min: 2, max: 80 }).withMessage("Name must be 2 to 80 characters"),
  body("email").trim().isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password").isLength({ min: 8, max: 72 }).withMessage("Password must be 8 to 72 characters"),
  stopOnError,
];

const login = [
  body("email").trim().isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password").isLength({ min: 1, max: 72 }).withMessage("Password is required"),
  stopOnError,
];

const key = [
  body("publicKey").trim().isLength({ min: 60, max: 200 }).withMessage("Public key is invalid"),
  stopOnError,
];

module.exports = { key, login, register };
