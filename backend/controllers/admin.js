const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const Admin = require("../models/admin.js");
const Ballot = require("../models/ballot.js");
const PollState = require("../models/pollState.js");

const SECRET = process.env.JWT_SECRET || "supersecretadminjwtkey";

async function getState() {
  let state = await PollState.findOne();
  if (!state) state = await PollState.create({});
  return state;
}

async function login(req, res) {
  const { email, password } = req.body;

  try {
    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(401).json({ success: false, message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, admin.passwordHash);
    if (!ok) return res.status(401).json({ success: false, message: "Invalid credentials" });

    const token = jwt.sign({ email, role: "admin" }, SECRET, { expiresIn: "6h" });
    res.json({ success: true, token, message: "Admin session opened" });
  } catch (error) {
    console.error("admin login:", error);
    res.status(500).json({ success: false, message: "Could not login" });
  }
}

async function status(req, res) {
  try {
    const state = await getState();
    res.json({
      registrationOpen: state.registrationOpen,
      votingOpen: state.votingOpen,
      isRegistrationOpen: state.registrationOpen,
      isVotingOpen: state.votingOpen,
    });
  } catch (error) {
    console.error("poll status:", error);
    res.status(500).json({ message: "Could not load status" });
  }
}

async function registration(req, res) {
  try {
    const state = await getState();
    state.registrationOpen = Boolean(req.body.open);
    await state.save();
    res.json({ success: true, registrationOpen: state.registrationOpen });
  } catch (error) {
    console.error("registration switch:", error);
    res.status(500).json({ message: "Could not update registration" });
  }
}

async function voting(req, res) {
  try {
    const state = await getState();
    state.votingOpen = Boolean(req.body.open);
    await state.save();
    res.json({ success: true, votingOpen: state.votingOpen });
  } catch (error) {
    console.error("voting switch:", error);
    res.status(500).json({ message: "Could not update voting" });
  }
}

async function results(req, res) {
  try {
    const ballots = await Ballot.find({});
    const results = {};

    for (const ballot of ballots) {
      for (const post in ballot.choices) {
        const name = ballot.choices[post];
        results[post] = results[post] || {};
        results[post][name] = (results[post][name] || 0) + 1;
      }
    }

    res.json({ results });
  } catch (error) {
    console.error("count:", error);
    res.status(500).json({ message: "Could not count ballots" });
  }
}

module.exports = { login, registration, results, status, voting };
