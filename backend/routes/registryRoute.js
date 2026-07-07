const express = require("express");
const roll = require("../controllers/roll.js");

const registryRouter = express.Router();

registryRouter.get("/electors", roll.list);
registryRouter.post("/claim", roll.claim);
registryRouter.post("/key", roll.bindKey);
registryRouter.post("/ring", roll.ring);

module.exports = registryRouter;
