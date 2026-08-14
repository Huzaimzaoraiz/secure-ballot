const Contest = require("../models/contest.js");

function cleanCandidates(list) {
  const names = list.map((name) => String(name || "").trim()).filter(Boolean);
  return [...new Set(names)];
}

async function list(req, res) {
  try {
    const contests = await Contest.find({ active: true }).sort({ createdAt: 1 });
    res.json({ contests });
  } catch (error) {
    console.error("contest list:", error);
    res.status(500).json({ message: "Could not load ballot" });
  }
}

async function add(req, res) {
  const title = String(req.body.title || "").trim();
  const candidates = cleanCandidates(req.body.candidates || []);

  if (!title || candidates.length < 2) {
    return res.status(400).json({ message: "Title and at least two candidates are required" });
  }

  try {
    const contest = await Contest.create({ title, candidates });
    res.status(201).json({ contest });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This contest already exists" });
    }

    console.error("contest add:", error);
    res.status(500).json({ message: "Could not add contest" });
  }
}

async function remove(req, res) {
  try {
    const contest = await Contest.findById(req.params.id);

    if (!contest) {
      return res.status(404).json({ message: "Contest not found" });
    }

    contest.active = false;
    await contest.save();
    res.json({ success: true });
  } catch (error) {
    console.error("contest remove:", error);
    res.status(500).json({ message: "Could not remove contest" });
  }
}

module.exports = { add, list, remove };
