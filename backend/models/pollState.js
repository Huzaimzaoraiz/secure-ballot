const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  registrationOpen: { type: Boolean, default: false },
  votingOpen: { type: Boolean, default: false },
});

module.exports = mongoose.model("ElectionGate", schema);
