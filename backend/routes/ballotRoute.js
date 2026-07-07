const express = require("express");
const box = require("../controllers/ballotBox.js");

const ballotRouter = express.Router();

ballotRouter.post("/cast", box.cast);

module.exports = ballotRouter;
