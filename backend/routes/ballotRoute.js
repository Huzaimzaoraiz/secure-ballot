const express = require("express");
const box = require("../controllers/ballotBox.js");
const contest = require("../controllers/contest.js");

const ballotRouter = express.Router();

ballotRouter.get("/schema", contest.list);
ballotRouter.post("/cast", box.cast);

module.exports = ballotRouter;
