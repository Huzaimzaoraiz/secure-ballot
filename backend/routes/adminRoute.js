const express = require("express");
const requireAdmin = require("../middlewares/requireAdmin.js");
const loginRules = require("../middlewares/loginRules.js");
const admin = require("../controllers/admin.js");
const roll = require("../controllers/roll.js");

const adminRouter = express.Router();

adminRouter.post("/login", loginRules, admin.login);
adminRouter.get("/status", admin.status);
adminRouter.get("/gate", admin.status);

adminRouter.post("/toggle-registration", requireAdmin, (req, res, next) => {
  req.body.open = typeof req.body.open === "boolean" ? req.body.open : !Boolean(req.body.status);
  return admin.registration(req, res, next);
});

adminRouter.post("/toggle-voting", requireAdmin, (req, res, next) => {
  req.body.open = typeof req.body.open === "boolean" ? req.body.open : !Boolean(req.body.status);
  return admin.voting(req, res, next);
});

adminRouter.post("/gate/registration", requireAdmin, admin.registration);
adminRouter.post("/gate/voting", requireAdmin, admin.voting);
adminRouter.get("/results", requireAdmin, admin.results);
adminRouter.get("/electors", requireAdmin, roll.list);
adminRouter.post("/electors", requireAdmin, roll.add);

module.exports = adminRouter;
