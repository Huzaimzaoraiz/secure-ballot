const express = require("express");
const roll = require("../controllers/roll.js");
const requireUser = require("../middlewares/requireUser.js");
const userRules = require("../middlewares/userRules.js");

const registryRouter = express.Router();

registryRouter.get("/electors", roll.list);
registryRouter.post("/register", userRules.register, roll.register);
registryRouter.post("/login", userRules.login, roll.login);
registryRouter.post("/key", requireUser, userRules.key, roll.bindKey);
registryRouter.post("/ring", roll.ring);

module.exports = registryRouter;
