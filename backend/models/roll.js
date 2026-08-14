const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    displayName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    approved: { type: Boolean, default: false },
    publicKey: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Elector", schema);
