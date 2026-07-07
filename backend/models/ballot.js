const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  linkTag: { type: String, required: true, unique: true },
  choices: { type: Object, required: true },
  submittedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("BallotRecord", schema);
