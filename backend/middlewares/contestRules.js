const { body, validationResult } = require("express-validator");

module.exports = [
  body("title").trim().isLength({ min: 2, max: 120 }).withMessage("Contest title is required"),
  body("candidates").isArray({ min: 2, max: 20 }).withMessage("Add at least two candidates"),
  body("candidates.*").trim().isLength({ min: 1, max: 80 }).withMessage("Candidate name is required"),
  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    next();
  },
];
